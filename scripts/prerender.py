"""Render every page in a headless browser and save the finished HTML.

The site's app draws tables, charts and explanations with JavaScript. Search engines
and AI crawlers that don't run JavaScript would otherwise see only a short summary.
This loads each built page from a local server (with clean URLs, as on Vercel), waits
for the app to finish, and writes the rendered #app contents back into the static file.
In the browser the app still takes over on load exactly as before.

Returns {path: text_fingerprint} for the sitemap's lastmod tracking, or None if the
headless browser isn't available (the build then keeps the plain summaries).
"""
import asyncio, functools, hashlib, http.server, os, re, socketserver, threading

DATE_RE = re.compile(r"\b20\d\d-\d\d-\d\d\b|\b(January|February|March|April|May|June|July|August|September|"
                     r"October|November|December) \d{1,2}, 20\d\d\b")


class _Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def translate_path(self, path):
        p = super().translate_path(path)
        if (not os.path.exists(p) or (os.path.isdir(p) and not os.path.exists(os.path.join(p, "index.html")))) and os.path.exists(p + ".html"):
            return p + ".html"
        if os.path.isdir(p) and os.path.exists(os.path.join(p, "index.html")):
            return os.path.join(p, "index.html")
        return p


def _serve(pub):
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(_Handler, directory=pub))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


GRAB = """() => {
  const app = document.querySelector('#app');
  const c = app.cloneNode(true);
  c.querySelectorAll('#count').forEach(e => e.remove());
  const on = document.querySelector('nav.tabs a.on');
  const foot = document.querySelector('#foot');
  return {html: app.innerHTML, text: c.innerText, foot: foot ? foot.innerHTML : '', body: document.body.className, nav: on ? on.dataset.v : ''};
}"""


async def _render_all(base, jobs, conc=4):
    from playwright.async_api import async_playwright
    out, errs = {}, []
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        ctx = await browser.new_context(viewport={"width": 1280, "height": 900})
        await ctx.route(re.compile(r"https://(fonts\.googleapis\.com|fonts\.gstatic\.com|www\.googletagmanager\.com)/.*"),
                        lambda r: r.abort())
        q = asyncio.Queue()
        for j in jobs:
            q.put_nowait(j)

        async def worker():
            pg = await ctx.new_page()
            perr = []
            pg.on("pageerror", lambda e: perr.append(str(e)))
            while not q.empty():
                path = q.get_nowait()
                perr.clear()
                try:
                    await pg.goto(base + path, wait_until="load", timeout=30000)
                    if path.startswith("/nfl/player/"):
                        await pg.wait_for_function("!document.body.innerText.includes('Loading contract')", timeout=15000)
                    elif path.startswith("/nba/player/"):
                        await pg.wait_for_function("(document.querySelector('#plSum')||{innerText:'x'}).innerText.trim().length>0", timeout=15000)
                    r = await pg.evaluate(GRAB)
                    if perr:
                        errs.append(f"{path}: {perr[0][:200]}")
                    elif len(r["text"]) < 200:
                        errs.append(f"{path}: rendered almost nothing")
                    else:
                        out[path] = r
                except Exception as e:  # keep the summary for this page
                    errs.append(f"{path}: {str(e).splitlines()[0][:200]}")
            await pg.close()

        await asyncio.gather(*[worker() for _ in range(conc)])
        await browser.close()
    return out, errs


def prerender(pub, pages):
    """pages: list of (path, file relative to pub). Rewrites files in place."""
    try:
        import playwright  # noqa: F401
    except ImportError:
        print("prerender: skipped (playwright not installed); pages keep their plain summaries")
        return None
    srv = _serve(pub)
    try:
        base = f"http://127.0.0.1:{srv.server_address[1]}"
        try:
            # A fresh browser every few hundred pages keeps memory flat; anything missed (e.g. a crashed tab) gets two more tries.
            res, todo = {}, [p for p, _ in pages]
            for attempt in range(3):
                errs = []
                for i in range(0, len(todo), 300):
                    try:
                        got, er = asyncio.run(_render_all(base, todo[i:i + 300], 4 if attempt == 0 else 2))
                    except Exception as e:
                        if not res:
                            raise
                        got, er = {}, [f"batch {i}: {str(e).splitlines()[0][:160]}"]
                    res.update(got)
                    errs += er
                todo = [p for p in todo if p not in res]
                if not todo:
                    break
        except Exception as e:
            print(f"prerender: skipped (browser unavailable: {str(e).splitlines()[0][:160]})")
            return None
    finally:
        srv.shutdown()
    fps = {}
    for path, rel in pages:
        r = res.get(path)
        if not r:
            continue
        f = os.path.join(pub, rel)
        s = open(f).read()
        s = re.sub(r'(<main class="wrap" id="app">).*?(</main>)', lambda m: m.group(1) + r["html"] + m.group(2), s, count=1, flags=re.S)
        if r.get("foot"):
            s = s.replace('<div class="wrap" id="foot"></div>', '<div class="wrap" id="foot">' + r["foot"] + '</div>', 1)
        if r["body"]:
            s = s.replace("<body>", f'<body class="{r["body"]}">', 1)
        if r["nav"]:
            s = s.replace(f'data-v="{r["nav"]}">', f'data-v="{r["nav"]}" class="on">', 1)
        open(f, "w").write(s)
        fps[path] = hashlib.sha256(DATE_RE.sub("", r["text"]).encode()).hexdigest()[:16]
    print(f"prerender: {len(fps)} of {len(pages)} pages rendered" + (f"; {len(pages) - len(fps)} kept their summaries" if len(fps) < len(pages) else ""))
    for e in errs[:10]:
        print("  prerender:", e)
    return fps
