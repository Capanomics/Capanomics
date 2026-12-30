r"""Square image (1080x1080, saved at 2x) for a Reddit post about one player's bonus.

Pulls the player's numbers from data/nfl/incentives.json, so the picture can't disagree with the site:
  python3 scripts/post_image.py BAL "Calais Campbell" "5.5 sacks" /tmp/campbell.png
  python3 scripts/post_image.py NYG "Isaiah Likely" "80 receptions" /tmp/likely.png --big '$750K' --line 'in bonuses in one night'
Not a bonus? Use any headline number from the site, with one or two bars (label|value|percent):
  python3 scripts/post_image.py ARI "The next Cardinals GM" fact /tmp/gm.png --big '$80.3M' --line 'to spend in 2027, 2nd most in the NFL' \
      --row 'Dead cap 2026|$110M|100' --row 'Dead cap 2027|$22.6M|20.5'
Open bonuses show how much is left; earned ones show a full bar. No photos, logos or team marks: we don't own those.
"""
import argparse, html as H, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from og import FONT, INK, _lum, team_colors  # noqa: E402

UNIT = {"receptions": ("catch", "catches"), "sacks": ("sack", "sacks"), "interceptions": ("pick", "picks"), "points": ("point", "points")}


def num(v):
    return f"{v:,.1f}".rstrip("0").rstrip(".")


def unit(req, n):
    for k, (one, many) in UNIT.items():
        if k in req:
            return one if n == 1 else many
    base = "yard" if "yards" in req else "touchdown" if "touchdown" in req else ""
    return base + ("" if n == 1 or not base else "s")


def money(a):
    return f"${a:.2f}".rstrip("0").rstrip(".") + "M" if a >= 1 else f"${round(a * 1000)}K"


def contrast(a, b):
    x, y = sorted((_lum(a), _lum(b)), reverse=True)
    return (x + .05) / (y + .05)


def card(a):
    if a.req == 'fact' and not (a.big and a.line and a.row):
        sys.exit('A fact picture needs --big, --line and at least one --row')
    d = json.load(open(os.path.join(ROOT, "data/nfl/incentives.json")))
    it = next((x for x in d["items"] if x["tid"] == a.team and x["n"] == a.name and x["req"] == a.req and x["status"] == "open"), None)
    er = None if it else next((x for x in d["earned"] if x["tid"] == a.team and x["n"] == a.name and x["req"].split(":")[0] == a.req), None)
    if a.req != "fact" and not (it or er):
        sys.exit(f"No bonus found for {a.name} ({a.team}), {a.req!r}. Use the exact text from data/nfl/incentives.json.")
    it = it or ({"amt": 0, "cur": 1, "thr": 2} if a.req == "fact" else None)
    esc = (it or er).get("esc")
    app = open(os.path.join(ROOT, "src/app.html")).read()
    p, s = team_colors(app)["nfl"][a.team]
    if _lum(p) > .45:
        p, s = s, p
    ink = "#ffffff"
    fill = s if contrast(p, s) >= 3 else "#ffffff"
    big = a.big or money((it or er)["amt"])
    line = a.line or (("raise" if esc else "bonus") + " for " + a.req.replace("receptions", "catches"))
    if it:
        left = it["thr"] - it["cur"]
        pct = min(100 * it["cur"] / it["thr"], 97.5)
        l, r = f"{num(it['cur'])} {unit(a.req, it['cur'])} so far", ("half a " + unit(a.req, 1) if left == .5 else f"{num(left)} {unit(a.req, left)}") + " to go"
    else:
        pct, l, r = 100, "Earned", a.req.replace("receptions", "catches")
    size = 118 if len(a.name) <= 15 else 100 if len(a.name) <= 18 else 84
    body = f"<div class=bar><i></i></div><div class=lab><span>{H.escape(l)}</span><b>{H.escape(r)}</b></div>"
    if a.req == "fact":
        body = ""
        for k, x in enumerate(a.row[:2]):
            lb, v, w = x.split("|")
            y = 706 + 118 * k
            body += (f"<div class=lab style='top:{y}px;font-size:40px'><span>{H.escape(lb)}</span><b>{H.escape(v)}</b></div>"
                     f"<div style='position:absolute;left:72px;top:{y + 54}px;height:30px;width:{936 * float(w) / 100:.0f}px;background:{fill}'></div>")
    return f"""<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:H;src:url(data:font/woff2;base64,{FONT}) format('woff2');font-weight:100 900}}
*{{box-sizing:border-box}}body{{margin:0;width:1080px;height:1080px;background:{p};color:{ink};font-family:H,sans-serif;font-variant-numeric:tabular-nums;position:relative;overflow:hidden}}
.n{{position:absolute;left:72px;top:76px;font-size:{size}px;font-weight:800;letter-spacing:-.04em;line-height:1;white-space:nowrap}}
.big{{position:absolute;left:58px;top:236px;font-size:340px;font-weight:900;letter-spacing:-.035em;line-height:1;white-space:nowrap}}
.line{{position:absolute;left:72px;top:592px;font-size:60px;font-weight:600;letter-spacing:-.025em;line-height:1.1}}
.bar{{position:absolute;left:72px;right:72px;top:730px;height:58px;border:4px solid {ink}}}.bar i{{display:block;height:100%;width:{pct:.1f}%;background:{fill}}}
.lab{{position:absolute;left:72px;right:72px;top:810px;display:flex;justify-content:space-between;font-size:44px;font-weight:600;letter-spacing:-.02em}}.lab b{{font-weight:800}}
.foot{{position:absolute;left:0;right:0;bottom:0;height:128px;background:#fff;color:{INK};display:flex;align-items:center;justify-content:space-between;padding:0 72px;font-size:40px}}
.br{{display:flex;align-items:center;gap:20px;font-weight:700;letter-spacing:-.03em}}
.mk{{width:65px;height:40px;background:linear-gradient({INK},{INK}) 42px 0/5px 40px no-repeat,linear-gradient(#df4f06,#df4f06) 0 12px/35px 15px no-repeat,linear-gradient(#1d7a45,#1d7a45) 35px 12px/30px 15px no-repeat}}
</style><div class=n>{H.escape(a.name)}</div><div class=big>{H.escape(big)}</div><div class=line>{H.escape(line)}</div>
{body}
<div class=foot><span class=br><span class=mk></span>Cap Mechanics</span><span>capmechanics.com</span></div>
<script>const b=document.querySelector('.big');for(let f=340;b.scrollWidth>945&&f>150;f-=6)b.style.fontSize=f+'px';const l=document.querySelector('.line');l.style.whiteSpace='nowrap';for(let f=60;l.scrollWidth>936&&f>36;f-=2)l.style.fontSize=f+'px'</script>"""


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    for x in ("team", "name", "req", "out"):
        ap.add_argument(x)
    ap.add_argument("--big"), ap.add_argument("--line"), ap.add_argument("--row", action="append")
    a = ap.parse_args()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1080}, device_scale_factor=2)
        pg.set_content(card(a)); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(200)
        pg.screenshot(path=a.out); b.close()
    print(a.out)
