"""Share images (1200x630) for social cards: one per team, player and section page.

Each card is a small HTML page drawn in headless Chromium and saved as a JPEG under
public/og/. A card is only redrawn when its content changes (hashes kept in
data/_og.json), so the repository doesn't grow with every daily refresh.
Cards carry no date, so they stay valid until the numbers move.
"""
import asyncio, base64, hashlib, html as H, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = base64.b64encode(open(os.path.join(HERE, "og", "HankenGrotesk-latin.woff2"), "rb").read()).decode()
INK, INK2, INK3, RULE, GOOD, BAD = "#16213e", "#4f5a70", "#848ea1", "#dde1e7", "#11795a", "#c6362b"


def og_rel(path):
    """Site path -> image file relative to public/."""
    return "og/" + ("home" if path == "/" else path.strip("/")) + ".jpg"


def _lum(h):
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def team_colors(app_html):
    raw = re.search(r"const TEAM_COL=(\{.*?\}\});", app_html, re.S).group(1)
    raw = re.sub(r"([{,])\s*([A-Za-z]+):", r'\1"\2":', raw).replace("'", '"')
    return json.loads(raw)


def _col(cols, lg, tid):
    p, s2 = cols[lg].get(tid, ["#64748b", "#94a3b8"])
    return (s2 if _lum(p) > 0.8 else p), s2


def _m(v, d=1, sign=False):
    if v is None:
        return "—"
    s = ("+" if sign and v > 0 else "")
    return s + ("−$" if v < 0 else "$") + f"{abs(v):.{d}f}M"


CSS = f"""@font-face{{font-family:H;src:url(data:font/woff2;base64,{FONT}) format('woff2');font-weight:100 900}}
*{{box-sizing:border-box}}html,body{{margin:0}}
body{{width:1200px;height:630px;background:#fff;color:{INK};font-family:H,sans-serif;font-variant-numeric:tabular-nums;position:relative;overflow:hidden}}
.stripe{{height:22px;background:var(--c1);box-shadow:0 8px 0 var(--c2)}}
.in{{padding:46px 64px 0}}
.k{{font-size:28px;color:{INK2};font-weight:500}}
.n{{font-size:92px;font-weight:800;letter-spacing:-.035em;line-height:1;margin:10px 0 0;white-space:nowrap}}
.figs{{display:flex;margin-top:34px;border-top:2px solid {RULE};border-bottom:2px solid {RULE}}}
.figs>div{{padding:16px 40px 16px 0;flex:none}}.figs>div+div{{padding-left:40px;border-left:2px solid {RULE}}}
.l{{font-size:24px;color:{INK2};font-weight:500}}.v{{font-size:62px;font-weight:800;letter-spacing:-.03em;line-height:1.05;white-space:nowrap}}.v.s{{font-size:40px;line-height:65px}}
.pos{{color:{GOOD}}}.neg{{color:{BAD}}}
.bar{{position:absolute;left:64px;right:64px;bottom:128px;height:30px;display:flex}}
.bar i{{display:block;height:100%}}
.tick{{position:absolute;top:-12px;bottom:-12px;width:3px;background:{INK}}}
.tl{{position:absolute;top:40px;font-size:20px;color:{INK2};transform:translateX(-50%);white-space:nowrap}}
.foot{{position:absolute;left:64px;right:64px;bottom:32px;display:flex;justify-content:space-between;align-items:center;font-size:26px;color:{INK2}}}
.brand{{display:flex;align-items:center;gap:14px;font-weight:800;color:{INK};font-size:30px;letter-spacing:-.03em}}
.mark{{width:44px;height:28px;position:relative}}
.mark:before{{content:'';position:absolute;left:0;top:9px;width:24px;height:10px;background:#df4f06}}
.mark:after{{content:'';position:absolute;left:24px;top:9px;width:20px;height:10px;background:#1d7a45}}
.mark b{{position:absolute;left:29px;top:0;width:4px;height:28px;background:{INK};z-index:1}}
.big{{font-size:120px;font-weight:800;letter-spacing:-.04em;line-height:.95;margin-top:24px}}
.sub{{font-size:36px;color:{INK2};margin-top:24px;max-width:960px;line-height:1.3}}"""

FIT = """<script>const n=document.querySelector('.n');if(n){let s=92;while(n.scrollWidth>1072&&s>40){s-=2;n.style.fontSize=s+'px'}}</script>"""


def _page(c1, c2, body):
    return (f"<!doctype html><html><head><meta charset='utf-8'><style>{CSS}</style></head>"
            f"<body style='--c1:{c1};--c2:{c2}'><div class='stripe'></div>{body}"
            f"<div class='foot'><div class='brand'><span class='mark'><b></b></span>Cap Mechanics</div><div>capmechanics.com</div></div>{FIT}</body></html>")


def _figs(items):
    return "<div class='figs'>" + "".join(f"<div><div class='l'>{H.escape(l)}</div><div class='v {c}'>{v}</div></div>" for l, v, c in items) + "</div>"


def cards(DATA, T, NFLP, cols, slug, nba_tier):
    """Yields (site path, html) for every card."""
    out = []
    head = "<div class='in'><div class='big'>Follow the money.</div><div class='sub'>The salary cap for every NBA and NFL team: who has room, who pays the tax, and the rules behind it.</div></div>"
    out.append(("/", _page("#df4f06", "#1d7a45", head)))
    out.append(("/nba", _page("#df4f06", INK, "<div class='in'><div class='k'>2026-27 season</div><div class='big'>NBA salary cap</div>"
                f"<div class='sub'>All 30 payrolls against the ${T['cap']:.3f}M cap, the luxury tax and both aprons.</div></div>")))
    out.append(("/nfl", _page("#1d7a45", INK, "<div class='in'><div class='k'>2026 season</div><div class='big'>NFL salary cap</div>"
                "<div class='sub'>Cap space, dead money and 2027 projections for all 32 teams.</div></div>")))
    for p, title, sub in (("/trade", "NBA trade machine", "Check salary matching, apron limits and hard caps for any trade."),
                          ("/deadline", "NBA trade deadline", "Feb 11, 2027: who's near the tax line, who's hard-capped, what's expiring."),
                          ("/compare", "NBA vs NFL salary cap", "A soft cap with a tax against a hard cap that moves money through time."),
                          ("/glossary", "Salary cap glossary", "Every NBA and NFL cap term, in plain English."),
                          ("/about", "About Cap Mechanics", "Built and updated daily by Ian Méndez.")):
        out.append((p, _page(INK, "#df4f06", f"<div class='in'><div class='big'>{title}</div><div class='sub'>{sub}</div></div>")))
    lo, hi = 140, 235
    x = lambda v: (min(max(v, lo), hi) - lo) / (hi - lo) * 100
    for t in DATA["nba"]:
        c1, c2 = _col(cols, "nba", t["id"])
        p = t["tp"]
        ticks = "".join(f"<span class='tick' style='left:{x(v)}%'></span><span class='tl' style='left:{x(v)}%'>{n}</span>"
                        for n, v in (("Cap", T["cap"]), ("Tax", T["tax"]), ("1st apron", T["a1"]), ("2nd apron", T["a2"])))
        bar = (f"<div class='bar' style='background:#eceef2'><i style='width:{x(p)}%;background:{c1}'></i>{ticks}</div>")
        status = {"under the salary cap": "Under the cap", "over the cap but under the luxury tax": "Under the tax",
                  "a luxury-tax team": "In the tax", "above the first apron": "Above 1st apron",
                  "above the second apron": "Above 2nd apron"}[nba_tier(p)]
        body = (f"<div class='in'><div class='k'>NBA salary cap, 2026-27</div><div class='n'>{H.escape(t['name'])}</div>"
                + _figs([("Payroll", _m(p), ""), ("Room to the tax", _m(T["tax"] - p, sign=True), "pos" if T["tax"] >= p else "neg"),
                         ("Status", status, "s")]) + "</div>" + bar)
        out.append((f"/nba/{slug(t['name'])}", _page(c1, c2, body)))
    for t in DATA["nfl"]:
        c1, c2 = _col(cols, "nfl", t["id"])
        tot = max(t["active"] + t["dead"] + max(t["space"], 0), 301.2) * 1.02
        w = lambda v: max(v, 0) / tot * 100
        bar = (f"<div class='bar'><i style='width:{w(t['active'])}%;background:{c1}'></i>"
               f"<i style='width:{w(t['dead'])}%;background:repeating-linear-gradient(45deg,{c1} 0 7px,{c1}55 7px 14px)'></i>"
               f"<i style='width:{w(t['space'])}%;background:{c1};opacity:.22'></i>"
               f"<span class='tick' style='left:{w(301.2)}%'></span><span class='tl' style='left:{w(301.2)}%'>Cap $301.2M</span></div>")
        body = (f"<div class='in'><div class='k'>NFL salary cap, 2026</div><div class='n'>{H.escape(t['name'])}</div>"
                + _figs([("2026 cap space", _m(t["space"]), "pos" if t["space"] >= 0 else "neg"), ("Dead money", _m(t["dead"]), ""),
                         ("2027 effective space", _m(t["eff27"]), "pos" if t["eff27"] >= 0 else "neg")]) + "</div>" + bar)
        out.append((f"/nfl/{slug(t['name'])}", _page(c1, c2, body)))
    nba_by = {t["id"]: t for t in DATA["nba"]}
    YRS = ["2026-27", "2027-28", "2028-29", "2029-30", "2030-31"]
    for pl in DATA["nbaPlayers"]:
        t = nba_by[pl["tid"]]
        c1, c2 = _col(cols, "nba", t["id"])
        yrs = [(YRS[i], v) for i, v in enumerate(pl["s"]) if v is not None]
        body = (f"<div class='in'><div class='k'>{H.escape(pl['pos'])}, {H.escape(t['name'])}</div><div class='n'>{H.escape(pl['n'])}</div>"
                + _figs([("2026-27 salary", _m(pl["s"][0], 2), ""), ("Owed from here", _m(sum(v for _, v in yrs)), ""),
                         ("Through", yrs[-1][0], "s")]) + "</div>")
        out.append((f"/nba/player/{pl['slug']}", _page(c1, c2, body)))
    nfl_by = {t["id"]: t for t in DATA["nfl"]}
    for pl in NFLP:
        t = nfl_by[pl["tid"]]
        c1, c2 = _col(cols, "nfl", t["id"])
        body = (f"<div class='in'><div class='k'>{H.escape(pl.get('pos') or 'Player')}, {H.escape(t['name'])}</div><div class='n'>{H.escape(pl['n'])}</div>"
                + _figs([("2026 cap hit", _m(pl["yrs"][0][6], 2), ""), ("Contract", _m(pl.get("tv")), ""),
                         ("Guaranteed", _m(pl.get("fg")), "")]) + "</div>")
        out.append((f"/nfl/player/{pl['slug']}", _page(c1, c2, body)))
    return out


async def _render(jobs, pub, conc=6):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 1200, "height": 630})
        q = asyncio.Queue()
        for j in jobs:
            q.put_nowait(j)

        async def worker():
            pg = await ctx.new_page()
            while not q.empty():
                path, doc = q.get_nowait()
                await pg.set_content(doc, wait_until="load")
                await pg.evaluate("document.fonts.ready")
                f = os.path.join(pub, og_rel(path))
                os.makedirs(os.path.dirname(f), exist_ok=True)
                await pg.screenshot(path=f, type="jpeg", quality=84)
            await pg.close()
        await asyncio.gather(*[worker() for _ in range(conc)])
        await b.close()


def build_og(pub, root, DATA, T, NFLP, app_html, slug, nba_tier):
    """Draws changed cards. Returns the set of site paths that have a card on disk."""
    store_f = os.path.join(root, "data", "_og.json")
    store = json.load(open(store_f)) if os.path.exists(store_f) else {}
    all_cards = cards(DATA, T, NFLP, team_colors(app_html), slug, nba_tier)
    todo = []
    for path, doc in all_cards:
        h = hashlib.sha256(doc.encode()).hexdigest()[:16]
        if store.get(path) != h or not os.path.exists(os.path.join(pub, og_rel(path))):
            todo.append((path, doc, h))
    keep = {og_rel(p) for p, _ in all_cards}
    for dp, _, fs in os.walk(os.path.join(pub, "og")):
        for f in fs:
            rel = os.path.relpath(os.path.join(dp, f), pub)
            if rel not in keep:
                os.remove(os.path.join(dp, f))
    if todo:
        try:
            asyncio.run(_render([(p, d) for p, d, _ in todo], pub))
            for p, _, h in todo:
                store[p] = h
        except Exception as e:
            print(f"og: skipped ({str(e).splitlines()[0][:160]})")
    store = {k: v for k, v in store.items() if any(k == p for p, _ in all_cards)}
    open(store_f, "w").write(json.dumps(store, indent=0, sort_keys=True))
    have = {p for p, _ in all_cards if os.path.exists(os.path.join(pub, og_rel(p)))}
    print(f"og: {len(todo)} cards drawn, {len(have)} on disk")
    return have
