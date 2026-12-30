r"""Square image (1080x1080, saved at 2x) for a Reddit post, drawn to look like the site's own pages.

A player's bonus (numbers come from data/nfl, so the picture can't disagree with the site):
  python3 scripts/post_image.py ARI "Tyler Allgeier" "750 rushing yards" /tmp/allgeier.png
Several bonuses at once:
  python3 scripts/post_image.py NYG "Isaiah Likely" "80 receptions" /tmp/likely.png --big '$750K' --line 'in bonuses in one night'
Anything else (firings, cuts, signings): a title, up to 3 figures and up to 6 table rows, all copied from the site:
  python3 scripts/post_image.py ARI '$110M in dead cap' table /tmp/dead.png --fig '2026|$110.0M|5th most in the NFL' --fig '2027|$22.6M|on the books' \
      --head 'Biggest charges this year' --row 'Kyler Murray|$46.57M' --row 'Jacoby Brissett|$10.97M'
No photos, logos or team marks: we don't own those.
"""
import argparse, html as H, json, os, sys
from decimal import Decimal, ROUND_HALF_UP

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from og import FONT, INK, INK2, INK3, RULE, _col, team_colors  # noqa: E402

FULL = dict(ARI="Arizona Cardinals", ATL="Atlanta Falcons", BAL="Baltimore Ravens", BUF="Buffalo Bills", CAR="Carolina Panthers", CHI="Chicago Bears", CIN="Cincinnati Bengals", CLE="Cleveland Browns",
            DAL="Dallas Cowboys", DEN="Denver Broncos", DET="Detroit Lions", GB="Green Bay Packers", HOU="Houston Texans", IND="Indianapolis Colts", JAX="Jacksonville Jaguars", KC="Kansas City Chiefs",
            LAC="Los Angeles Chargers", LAR="Los Angeles Rams", LV="Las Vegas Raiders", MIA="Miami Dolphins", MIN="Minnesota Vikings", NE="New England Patriots", NO="New Orleans Saints", NYG="New York Giants",
            NYJ="New York Jets", PHI="Philadelphia Eagles", PIT="Pittsburgh Steelers", SEA="Seattle Seahawks", SF="San Francisco 49ers", TB="Tampa Bay Buccaneers", TEN="Tennessee Titans", WAS="Washington Commanders")
NBA = {l.split("|")[0]: l.split("|")[1] for l in """ATL|Atlanta Hawks
BOS|Boston Celtics
BKN|Brooklyn Nets
CHA|Charlotte Hornets
CHI|Chicago Bulls
CLE|Cleveland Cavaliers
DAL|Dallas Mavericks
DEN|Denver Nuggets
DET|Detroit Pistons
GSW|Golden State Warriors
HOU|Houston Rockets
IND|Indiana Pacers
LAC|LA Clippers
LAL|Los Angeles Lakers
MEM|Memphis Grizzlies
MIA|Miami Heat
MIL|Milwaukee Bucks
MIN|Minnesota Timberwolves
NOP|New Orleans Pelicans
NYK|New York Knicks
OKC|Oklahoma City Thunder
ORL|Orlando Magic
PHI|Philadelphia 76ers
PHX|Phoenix Suns
POR|Portland Trail Blazers
SAC|Sacramento Kings
SAS|San Antonio Spurs
TOR|Toronto Raptors
UTA|Utah Jazz
WAS|Washington Wizards""".split("\n")}
E = H.escape


def num(v):
    return f"{v:,.1f}".rstrip("0").rstrip(".")


def money(a):
    return f"${a:.2f}".rstrip("0").rstrip(".") + "M" if a >= 1 else f"${round(a * 1000)}K"


def mil(v):
    """$4.35M shows as $4.4M, like the site (plain rounding would give $4.3M)."""
    return f"${Decimal(str(v)).quantize(Decimal('0.1'), ROUND_HALF_UP)}M"


def roster_row(team, name):
    """The player's row in data/nfl/<TEAM>.json: [name, 2026 cap hit, ..., 2027 cap hit or null, status]."""
    def walk(o):
        if isinstance(o, list):
            if o and o[0] == name and len(o) > 4:
                return o
            o = list(o)
        elif isinstance(o, dict):
            o = list(o.values())
        else:
            return None
        return next((r for r in map(walk, o) if r), None)
    return walk(json.load(open(os.path.join(ROOT, f"data/nfl/{team}.json"))))


def figs(fs):
    return "<div class=figs>" + "".join(f"<div><span>{E(a)}</span><b>{E(b)}</b><small>{E(c)}</small></div>" for a, b, c in fs) + "</div>"


def bonus(a):
    d = json.load(open(os.path.join(ROOT, "data/nfl/incentives.json")))
    mine = [x for x in d["earned"] if x["tid"] == a.team and x["n"] == a.name and not x.get("esc")]
    it = next((x for x in d["items"] if x["tid"] == a.team and x["n"] == a.name and x["req"] == a.req and x["status"] == "open"), None)
    er = None if it else next((x for x in d["earned"] if x["tid"] == a.team and x["n"] == a.name and x["req"].split(":")[0] == a.req), None)
    if not (it or er):
        sys.exit(f"No bonus found for {a.name} ({a.team}), {a.req!r}. Use the exact text from data/nfl/incentives.json.")
    x = it or er
    line = a.line or (("future salary raise" if x.get("esc") else "bonus") + " for " + a.req)
    if it:
        pct = min(100 * it["cur"] / it["thr"], 98)
        need = f"<span>{num(it['cur'])} of {num(it['thr'])}</span><b>{num(it['thr'] - it['cur'])} to go</b>"
    else:
        pct, need = 100, f"<span>{E(a.req)}</span><b>Earned</b>"
    r = roster_row(a.team, a.name)
    fs = [("Bonuses earned", money(sum(e["amt"] for e in mine)) if mine else "$0", "this season")]
    if r:
        fs += [("2026 cap hit", mil(r[1]), "this season"),
               ("2027 cap hit", mil(r[4]), "next season") if r[4] else ("2027", "No deal", "contract is up")]
    return (f"<div class=card><div class=amt>{E(a.big or money(x['amt']))}</div><div class=req>{E(line)}</div>"
            f"<div class=bar><i style='width:{pct:.1f}%'></i></div><div class=meta>{need}</div></div>" + figs(fs))


def table(a):
    if not (a.fig or a.row):
        sys.exit("A table picture needs at least one --fig or --row")
    out = figs([f.split("|") for f in a.fig[:3]]) if a.fig else ""
    if a.row:
        out += f"<div class=th>{E(a.head or '')}</div>" + "".join("<div class=tr><b>{}</b><span>{}</span></div>".format(*map(E, r.split("|"))) for r in a.row[:6 if not a.fig else 5])
    return out


def page(a):
    team = _col(team_colors(open(os.path.join(ROOT, "src/app.html")).read()), "nba" if a.nba else "nfl", a.team)[0]
    is_t = a.req == "table"
    top = "" if a.plain else "<div class=top><span class=br><span class=mk></span>Cap Mechanics</span><span>capmechanics.com</span></div>"
    return f"""<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:H;src:url(data:font/woff2;base64,{FONT}) format('woff2');font-weight:100 900}}
*{{box-sizing:border-box}}body{{margin:0;width:1080px;height:1080px;background:#fff;color:{INK};font-family:H,sans-serif;font-variant-numeric:tabular-nums lining-nums;overflow:hidden;display:flex;flex-direction:column}}
.top{{height:112px;flex:none;border-bottom:2px solid {RULE};display:flex;align-items:center;justify-content:space-between;padding:0 64px;font-size:34px;color:{INK2}}}
.br{{display:flex;align-items:center;gap:18px;font-weight:700;font-size:40px;letter-spacing:-.03em;color:{INK}}}
.mk{{width:58px;height:36px;background:linear-gradient({INK},{INK}) 38px 0/4.5px 36px no-repeat,linear-gradient(#df4f06,#df4f06) 0 11px/31px 13.5px no-repeat,linear-gradient(#1d7a45,#1d7a45) 31px 11px/27px 13.5px no-repeat}}
.in{{flex:1;padding:0 64px;display:flex;flex-direction:column;justify-content:space-evenly}}
.k{{font-size:36px;font-weight:500;color:{INK2}}}h1{{margin:4px 0 0;font-size:112px;font-weight:700;letter-spacing:-.04em;line-height:1.05;white-space:nowrap}}
.card{{border:2px solid {RULE};border-left:12px solid {team};border-radius:18px;padding:30px 44px 36px}}
.amt{{font-size:176px;font-weight:700;letter-spacing:-.045em;line-height:1.05}}.req{{font-size:44px;font-weight:500;white-space:nowrap}}
.bar{{height:28px;border-radius:14px;background:{RULE};margin:30px 0 18px;overflow:hidden}}.bar i{{display:block;height:100%;background:{team}}}
.meta{{display:flex;justify-content:space-between;font-size:40px;color:{INK2}}}.meta b{{color:{INK}}}
.figs{{display:flex;border-top:2px solid {RULE};border-bottom:2px solid {RULE}}}.figs>div{{flex:1;padding:22px 0 24px 30px;border-left:2px solid {RULE}}}.figs>div:first-child{{padding-left:0;border:0}}
.figs span{{display:block;font-size:31px;font-weight:500;color:{INK2}}}.figs b{{display:block;font-size:62px;letter-spacing:-.035em;line-height:1.15}}.figs small{{font-size:27px;color:{INK3}}}
.th{{border-top:4px solid {INK};border-bottom:3px solid {INK};font-size:38px;font-weight:700;letter-spacing:-.02em;padding:14px 0}}
.tr{{display:flex;justify-content:space-between;font-size:40px;padding:14px 0;border-bottom:2px solid {RULE}}}.tr b{{font-weight:600}}.tr:last-child{{border:0}}
</style>{top}
<div class=in><div><div class=k>{E((NBA if a.nba else FULL)[a.team])}</div><h1>{E(a.name)}</h1></div>{'<div>' + table(a) + '</div>' if is_t and not a.fig else table(a).replace('<div class=th', '<div><div class=th', 1) + '</div>' if is_t and a.row else table(a) if is_t else bonus(a)}</div>
<script>for(const [s,f0,min] of [['h1',112,56],['.req',44,28]]){{const e=document.querySelector(s);if(e)for(let f=f0;e.scrollWidth>e.clientWidth&&f>min;f-=2)e.style.fontSize=f+'px'}}</script>"""


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    for x in ("team", "name", "req", "out"):
        ap.add_argument(x)
    for x in ("--big", "--line", "--head"):
        ap.add_argument(x)
    for x in ("--fig", "--row"):
        ap.add_argument(x, action="append")
    ap.add_argument("--nba", action="store_true", help="NBA team (table pictures only)")
    ap.add_argument("--plain", action="store_true", help="no logo or web address, for subreddits that don't allow self-promotion")
    a = ap.parse_args()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1080}, device_scale_factor=2)
        pg.set_content(page(a)); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(200)
        pg.screenshot(path=a.out); b.close()
    print(a.out)
