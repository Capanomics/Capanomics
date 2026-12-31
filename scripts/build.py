"""Build the static site.

Combines team data into data.json, inlines it into src/app.html, and writes one real
HTML file per page so every team has its own URL (e.g. /nfl/miami-dolphins) with its
own title, description and crawlable summary for search engines:

  public/index.html                  home
  public/nba/index.html, nfl/...     league pages
  public/trade.html, deadline.html, compare.html
  public/nba/<team-slug>.html        30 NBA team pages
  public/nfl/<team-slug>.html        32 NFL team pages
  public/404.html, sitemap.xml, robots.txt

The JavaScript app takes over on load and handles navigation without page reloads.
"""
import hashlib, html as H, json, os, re, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://www.capmechanics.com"
PUB = os.path.join(ROOT, "public")

subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "build_data.py"), ROOT], check=True)
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from explain import add_explainers, GLOSSARY, nick  # noqa: E402
from prerender import prerender  # noqa: E402
from og import build_og, og_rel  # noqa: E402
from writeups import attach as attach_writeups  # noqa: E402

app = open(os.path.join(ROOT, "src", "app.html")).read()
# Google Analytics: set "ga_measurement_id" (G-XXXXXXX) in site.json; blank = no analytics tag.
_cfg = json.load(open(os.path.join(ROOT, "site.json"))) if os.path.exists(os.path.join(ROOT, "site.json")) else {}
_ga = (_cfg.get("ga_measurement_id") or "").strip()
if _ga and not re.fullmatch(r"G-[A-Z0-9]{4,15}", _ga):
    raise SystemExit("site.json ga_measurement_id must look like G-XXXXXXX")
app = app.replace("<!--ANALYTICS-->", (
    f'<script async src="https://www.googletagmanager.com/gtag/js?id={_ga}"></script>\n'
    f"<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag('js',new Date());gtag('config','{_ga}');</script>"
) if _ga else "", 1)
T = dict(re.findall(r"(\w+):([\d.]+)", re.search(r"const NBA_T = \{([^}]*)\}", app).group(1)))
T = {k: float(v) for k, v in T.items()}
M = {k: float(v) for k, v in re.findall(r"(t\d):([\d.]+)", re.search(r"const MATCH = \{([^}]*)\}", app).group(1))}
DATA = add_explainers(json.load(open(os.path.join(ROOT, "data.json"))), T, M)
_incp = os.path.join(ROOT, "data", "nfl", "incentives.json")
if os.path.exists(_incp):
    DATA["nflInc"] = json.load(open(_incp))
_trp = os.path.join(ROOT, "data", "nba", "trades.json")
if os.path.exists(_trp):
    DATA["nbaTrades"] = json.load(open(_trp))
# Player summaries are big; keep them out of the inlined data and serve them as a separate file.
PSUM = {p["slug"]: p.pop("sum") for p in DATA["nbaPlayers"]}
# NFL player details are served per team (loaded on demand); the inlined data keeps only an index.
NFLP = DATA.pop("nflPlayers", [])
DATA["nflPIndex"] = [dict({"n": p["n"], "slug": p["slug"], "tid": p["tid"], "pos": p.get("pos")}, **({"same": p["same"]} if p.get("same") else {})) for p in NFLP]


def _nfl27():
    """2027 offseason levers per team, from the player contracts: cut savings, restructure room, pending free agents."""
    out = {}
    for p in NFLP:
        T27 = out.setdefault(p["tid"], {"cut": [], "rs": [], "fa": [], "big": []})
        y26 = next((y for y in p["yrs"] if y[0] == 2026), None)
        y27 = next((y for y in p["yrs"] if y[0] == 2027), None)
        fa = (p.get("fa") or "")
        if fa.startswith("2027"):
            kind = "RFA" if "RFA" in fa and "ERFA" not in fa else "ERFA" if "ERFA" in fa else "UFA"
            vd = round(y27[6], 2) if y27 and y27[2] is None and (y27[6] or 0) > 0.05 else 0
            T27["fa"].append([p["n"], p.get("pos"), round(y26[6], 2) if y26 else None, kind, vd])
            continue
        if not y27 or y27[2] is None or not y27[6]:
            continue
        T27["big"].append([p["n"], p.get("pos"), round(y27[6], 2), round(y26[6], 2) if y26 else None])
        if y27[8] and y27[8][0] >= 1.0:
            T27["cut"].append([p["n"], p.get("pos"), round(y27[6], 2), round(y27[7][0], 2), round(y27[8][0], 2),
                               round(y27[7][1], 2), round(y27[8][1], 2)])
        left = len([y for y in p["yrs"] if y[0] >= 2027 and y[6]])
        if y27[2] >= 5 and left >= 2:
            n = min(left, 5)
            T27["rs"].append([p["n"], p.get("pos"), round(y27[2], 2), round(y27[6], 2), left,
                              round((y27[2] - 1.3) * (1 - 1 / n), 1)])
    for T27 in out.values():
        T27["cut"].sort(key=lambda r: -r[4]); T27["cut"] = T27["cut"][:10]
        T27["rs"].sort(key=lambda r: -r[5]); T27["rs"] = T27["rs"][:8]
        T27["fa"].sort(key=lambda r: -(r[2] or 0)); T27["fa"] = T27["fa"][:15]
        T27["big"].sort(key=lambda r: -r[2]); T27["big"] = T27["big"][:10]
    return out


_pf = os.path.join(ROOT, "data", "nfl", "_pos_fix.json")
_POSFIX = json.load(open(_pf)) if os.path.exists(_pf) else {}
for _p in NFLP:  # a projection below what he's already earned is wrong, so don't show it
    if _p.get("pot") is not None and _p.get("car") is not None and _p["pot"] < _p["car"]:
        _p["pot"] = None
for _p in NFLP:  # {OTC id: position} where OTC's label doesn't match where he plays
    _p["pos"] = _POSFIX.get((_p.get("url") or "").split("/")[-1], _p.get("pos"))
_sf = os.path.join(ROOT, "data", "nfl", "_snaps.json")
_SNAPS = json.load(open(_sf)) if os.path.exists(_sf) else {"asof": "", "snaps": {}}
import bios as _bios


def _fix_cash():
    """Over The Cap's cash line can lag the salary it counts on the cap. A rookie deal's final-year raise (the proven performance
    escalator) is real cash, so use that salary; for any other year paying less than its own salary, drop the cash figure."""
    n = 0
    for p in NFLP:
        c = p.get("cash") or {}
        for y in p.get("yrs") or []:
            k, sal, hit = str(y[0]), y[2], y[6] or 0
            if c.get(k) is None or sal is None or c[k] >= sal - .05 or sal > hit - (y[3] or 0) + .03:
                continue
            n += 1
            if (p.get("hdr") or "").startswith("Drafted"):
                new = round(sal + (y[4] or 0), 3)
                if p.get("pot") is not None:
                    p["pot"] = round(p["pot"] + new - c[k], 3)
                c[k] = new
            else:
                c[k] = None
    print(f"cash: fixed {n} years listed below their own salary")


_fix_cash()
_bios.attach_nfl(NFLP, ROOT)
NBABIO = _bios.attach_nba(DATA["nbaPlayers"], ROOT)
DATA["nfl27"] = _nfl27()
# 2027 NFL free agents: [slug, plural, OTC position codes]
FA_POS = [["quarterbacks", "Quarterbacks", ["QB"]], ["running-backs", "Running backs", ["RB", "FB"]], ["wide-receivers", "Wide receivers", ["WR"]],
          ["tight-ends", "Tight ends", ["TE"]], ["offensive-linemen", "Offensive linemen", ["LT", "LG", "C", "RG", "RT", "T", "G", "OL"]],
          ["edge-rushers", "Edge rushers", ["EDGE", "ED"]], ["defensive-tackles", "Defensive tackles", ["IDL", "DT", "DL"]],
          ["linebackers", "Linebackers", ["LB"]], ["cornerbacks", "Cornerbacks", ["CB"]], ["safeties", "Safeties", ["S"]],
          ["specialists", "Kickers and punters", ["K", "P", "LS"]]]


def _nfl_fa():
    """Every tracked contract that ends after 2026: [name, team, pos, age in 2027, APY, 2026 cap hit, type, void dead cap, OTC id, % of snaps]."""
    out, seen = [], set()
    for p in NFLP:
        fa = p.get("fa") or ""
        if not fa.startswith("2027") or p.get("url") in seen:
            continue
        seen.add(p.get("url"))
        y26 = next((y for y in p["yrs"] if y[0] == 2026), None)
        y27 = next((y for y in p["yrs"] if y[0] == 2027), None)
        kind = "ERFA" if "ERFA" in fa else "RFA" if "RFA" in fa else "UFA"
        vd = round(y27[6], 2) if y27 and y27[2] is None and (y27[6] or 0) > 0.05 else 0
        out.append([p["n"], p["tid"], p.get("pos") or "", (y26[1] + 1) if y26 and y26[1] else None, p.get("apy") or 0,
                    round(y26[6], 2) if y26 else None, kind, vd, int(p["url"].split("/")[-1]), _SNAPS["snaps"].get(p["url"].split("/")[-1])])
    out.sort(key=lambda r: (-r[4], -(r[5] or 0)))
    return out


DATA["nflFA"], DATA["faPos"], DATA["snapsAsof"] = _nfl_fa(), FA_POS, _SNAPS["asof"]
assert all(any(r[2] in c for _, _, c in FA_POS) for r in DATA["nflFA"]), [r for r in DATA["nflFA"] if not any(r[2] in c for _, _, c in FA_POS)][:5]


def _how():
    """Real players for the cap explainer: biggest gap between cash and cap hit, and the cut that gains most from June 1."""
    cash, june = [], []
    for p in NFLP:
        y = {r[0]: r for r in p.get("yrs") or []}
        c = (p.get("cash") or {}).get("2026")
        if c and 2026 in y and p.get("st") == "A" and "signed 2026" in p.get("hdr", "") and p["hdr"].startswith(("Extension", "UFA")):
            cash.append((c - y[2026][6], [p["n"], p["tid"], round(c, 2), round(y[2026][6], 2)]))
        if 2027 in y and y[2027][2] and y[2027][8][0] > 1:
            june.append((y[2027][8][1] - y[2027][8][0], [p["n"], p["tid"], round(y[2027][8][0], 2), round(y[2027][8][1], 2)]))
    cash.sort(key=lambda r: -r[0]); june.sort(key=lambda r: -r[0])
    return {"cash": cash[0][1] if cash else None, "june": june[0][1] if june else None,
            "cashL": [r[1] for r in cash[:10]], "juneL": [r[1] for r in june[:10]]}


DATA["nflHow"] = _how()
DATA["picks"] = {lg: json.load(open(os.path.join(ROOT, "data", lg, "_picks.json"))) for lg in ("nba", "nfl") if os.path.exists(os.path.join(ROOT, "data", lg, "_picks.json"))}
attach_writeups(DATA, T, NFLP, ROOT)
data_txt = json.dumps(DATA, separators=(",", ":"), ensure_ascii=False)
# The league data and the app code are shared by every page, so they live in two files the
# browser caches once (hashed names, so a new build never serves stale copies), not in each page.
_ms = app.index("<script>\nconst DATA = __DATA__;")
_me = app.index("</script>", _ms) + len("</script>")
_app_js = app[_ms + len("<script>\n"):_me - len("</script>")].replace("const DATA = __DATA__;", "const DATA = window.CM_DATA;", 1)
_data_js = "window.CM_DATA=" + data_txt + ";\n"
_h = lambda t: hashlib.sha256(t.encode()).hexdigest()[:10]
ASSETS = {f"assets/data.{_h(_data_js)}.js": _data_js, f"assets/app.{_h(_app_js)}.js": _app_js}
app = app[:_ms] + "".join(f'<script src="/{a}" onerror="cmFix(this)"></script>' for a in ASSETS) + app[_me:]
DEFAULT_TITLE = "Cap Mechanics — NBA &amp; NFL Salary Cap Explorer"
assert f"<title>{DEFAULT_TITLE}</title>" in app


def fit(full, short):
    """Search results show about 60 characters; use the shorter title when the full one runs long."""
    return full if len(full) <= 60 else short


def clip(text, n=158):
    """Trim a description to n characters at a word boundary."""
    if len(text) <= n:
        return text
    cut = text[:n]
    end = max(cut.rfind(x) for x in (". ", "? ", "! "))
    if end >= 90:  # end on a full sentence when enough of the text fits
        return cut[:end + 1]
    return cut.rsplit(" ", 1)[0].rstrip(",;:.") + "."


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def m(v):
    if v is None:
        return "—"
    return ("−$" if v < 0 else "$") + f"{abs(v):.1f}M"


def nba_tier(p, x=0):
    if p < T["cap"]:
        return "under the salary cap"
    if p < T["tax"]:
        return "over the cap but under the luxury tax"
    if p + x < T["a1"]:
        return "a luxury-tax team"
    if p + x < T["a2"]:
        return "above the first apron"
    return "above the second apron"


CRUMBS = {}
LD = {}  # path -> extra schema.org objects for that page
OG = set()  # paths that have a share image
OG_ALIAS = {}  # player page -> its team page's card
ORG_ID, PERSON_ID = SITE + "/#org", SITE + "/about#ian-mendez"
ORG = {"@type": "Organization", "@id": ORG_ID, "name": "Cap Mechanics", "url": SITE + "/", "logo": SITE + "/icon-512.png",
       "founder": {"@id": PERSON_ID}}
PERSON = {"@type": "Person", "@id": PERSON_ID, "name": "Ian Méndez", "url": SITE + "/about", "worksFor": {"@id": ORG_ID}}


SUBPAGE = {}  # team sub-page path -> (team page path, label)


def page(path, title, desc, body_html):
    url = SITE + ("/" if path == "/" else path)
    t, d = H.escape(title), H.escape(desc)
    head = ("<meta name=\"robots\" content=\"noindex\">\n" if path in NOINDEX else "") + (f"<title>{t}</title>\n<meta name=\"description\" content=\"{d}\">\n"
            f"<link rel=\"canonical\" href=\"{url}\">\n"
            f"<meta property=\"og:title\" content=\"{t}\">\n<meta property=\"og:description\" content=\"{d}\">\n"
            f"<meta property=\"og:url\" content=\"{url}\">\n<meta property=\"og:type\" content=\"website\">\n"
            f"<meta property=\"og:site_name\" content=\"Cap Mechanics\">")
    card = OG_ALIAS.get(path, path)
    if card in OG:
        img = f"{SITE}/{og_rel(card)}"
        head += (f"\n<meta property=\"og:image\" content=\"{img}\">\n<meta property=\"og:image:width\" content=\"1200\">"
                 f"\n<meta property=\"og:image:height\" content=\"630\">\n<meta name=\"twitter:card\" content=\"summary_large_image\">"
                 f"\n<meta name=\"twitter:image\" content=\"{img}\">")
    else:
        head += "\n<meta name=\"twitter:card\" content=\"summary\">"
    graph = list(LD.get(path, []))
    crumbs = CRUMBS.get(path)
    if crumbs:
        graph.append({"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + p} for i, (n, p) in enumerate(crumbs)]})
    if graph:
        ld = {"@context": "https://schema.org", "@graph": graph}
        head += "\n<script type=\"application/ld+json\">" + json.dumps(ld, ensure_ascii=False).replace("<", "\\u003c") + "</script>"
    out = app.replace(f"<title>{DEFAULT_TITLE}</title>", head, 1)
    # Crawlable summary inside #app; the app replaces it on load.
    out = out.replace('<main class="wrap" id="app"></main>', f'<main class="wrap" id="app">{body_html}</main>', 1)
    return out


def write(rel, content):
    f = os.path.join(PUB, rel)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, "w").write(content)


def summary_html(rows):
    return "<h2>The short version</h2>" + "".join(f"<p><b>{lab}:</b> {txt}</p>" for lab, txt in rows)


def writeup_html(t):
    w = t.get("w")
    return f"<h2>{H.escape(w['h'])}</h2><p>{w['p']}</p>" if w else ""


def ul(rows):
    return "<ul>" + "".join(f"<li>{r}</li>" for r in rows) + "</ul>"


asof = DATA["asof"]
pages = []  # (path, title, desc, body, file)

# Home and section pages
pages.append(("/", "Cap Mechanics — NBA & NFL Salary Cap Explorer",
              "Every NBA and NFL team's salary cap situation, contracts, cap space, luxury tax and dead money, plus an NBA trade machine and deadline tracker.",
              f"<h1>NBA &amp; NFL salary cap explorer</h1><p>Cap sheets for all 30 NBA and 32 NFL teams, updated {asof}.</p>", "index.html"))
nba_links = ul(f'<a href="/nba/{slug(t["name"])}">{H.escape(t["name"])} salary cap</a> — {m(t["tp"])} payroll' for t in DATA["nba"])
nfl_links = ul(f'<a href="/nfl/{slug(t["name"])}">{H.escape(t["name"])} salary cap</a> — {m(t["space"])} 2026 cap space' for t in DATA["nfl"])
pages.append(("/nba", "NBA Salary Cap 2026-27: All 30 Team Payrolls — Cap Mechanics",
              f"2026-27 NBA payrolls for all 30 teams vs the ${T['cap']:.1f}M salary cap, ${T['tax']:.1f}M luxury tax and both aprons. Updated {asof}.",
              f"<h1>NBA salary cap 2026-27</h1>{nba_links}", "nba/index.html"))
pages.append(("/nfl", "NFL Salary Cap 2026: All 32 Teams' Cap Space — Cap Mechanics",
              f"2026 NFL cap space, active cap spending and dead cap for all 32 teams, plus 2027 projections. Updated {asof}.",
              f"<h1>NFL salary cap 2026</h1>{nfl_links}", "nfl/index.html"))
pages.append(("/trade", "NBA Trade Machine 2026-27 — Cap Mechanics",
              "Pick two NBA teams and the players each sends out. The trade machine checks 2026-27 salary matching, apron limits and hard caps, and shows the new tax bills.",
              "<h1>NBA trade machine</h1>", "trade.html"))
if DATA.get("nflInc"):
    _inc = DATA["nflInc"]
    _open = [x for x in _inc["items"] if x["status"] not in ("earned", "missed")]
    pages.append(("/nfl/incentives", "NFL Contract Incentives 2026: Who Can Cash In",
                  clip(f"NFL incentive watch: ${sum(x['amt'] for x in _open if not x.get('esc')):.1f}M in contract bonuses still in play this season, "
                       f"with how close each player is and what he needs. Updated {_inc['asof']}."),
                  "<h1>NFL incentive watch</h1>" + ul(f"{H.escape(x['n'])}: {m(x['amt'])} for {H.escape(x['req'])}" for x in _open),
                  "nfl/incentives.html"))
_nm = {t["id"]: t["name"] for t in DATA["nfl"]}
_fali = lambda rows: ul(f"{H.escape(r[0])}, {r[2]}, {H.escape(_nm[r[1]])} — {m(r[4])} a year on his current deal" for r in rows)
_FA = DATA["nflFA"]
pages.append(("/nfl/free-agents", "2027 NFL Free Agents: Full List by Position",
              clip(f"All {len(_FA)} NFL players we track with contracts ending after the 2026 season, by position and team, with age, snaps, average pay and "
                   f"free agent type. Updated {asof}."),
              "<h1>2027 NFL free agents</h1>" + ul(f'<a href="/nfl/free-agents/{sl}">{lab}</a>' for sl, lab, _ in FA_POS) + _fali(_FA[:50]),
              "nfl/free-agents.html"))
for _sl, _lab, _cs in FA_POS:
    _rows = [r for r in _FA if r[2] in _cs]
    pages.append((f"/nfl/free-agents/{_sl}", f"2027 NFL Free Agent {_lab if _sl != 'specialists' else 'Kickers & Punters'}: Full List",
                  clip(f"{len(_rows)} {_lab.lower()} set for 2027 NFL free agency, led by {', '.join(r[0] for r in _rows[:3])}. Age, average pay, "
                       f"cap hit and free agent type. Updated {asof}."),
                  f"<h1>2027 NFL free agent {_lab.lower()}</h1>" + _fali(_rows), f"nfl/free-agents/{_sl}.html"))
pages.append(("/nfl/cap-mechanic", "Be a Cap Mechanic: Fix Your NFL Team's 2027 Cap",
              clip("Free NFL salary cap simulator. Pick a team, cut, trade, restructure and re-sign players, see 2027 cap space change live, and share your plan."),
              "<h1>Be a Cap Mechanic</h1><p>Pick a team and fix its 2027 salary cap: cut, trade, restructure and re-sign players, then share your plan.</p>"
              + ul(f"{H.escape(t['name'])} — {m(t['eff27'])} effective 2027 cap space" for t in sorted(DATA["nfl"], key=lambda t: t["eff27"])),
              "nfl/cap-mechanic.html"))
# One address per team, for sharing and analytics. Kept out of search (noindex, no sitemap entry): /nfl/<team>/2027 is the page that should rank.
NOINDEX = set()
for _t in DATA["nfl"]:
    _nk, _e = _t["name"].split()[-1], _t["eff27"]
    _p = f"/nfl/cap-mechanic/{slug(_t['name'])}"
    NOINDEX.add(_p)
    pages.append((_p, f"Fix the {_nk}' 2027 Cap: Be a Cap Mechanic",
                  clip((f"The {_nk} are projected {m(-_e)} over the 2027 cap. Cut, trade and restructure until they're under, then share your plan." if _e < 0 else
                        f"The {_nk} are projected to have {m(_e)} in 2027 cap space. Decide how to use it, then share your plan.")),
                  f"<h1>Fix the {H.escape(_nk)}' 2027 cap</h1>", _p[1:] + ".html"))
_r27 = sorted(DATA["nfl"], key=lambda t: -t["eff27"])
_over27 = [t for t in _r27 if t["eff27"] < 0]
pages.append(("/nfl/how-the-cap-works", "How the NFL Salary Cap Works, in Plain English",
              clip("The NFL salary cap explained with one contract: signing bonuses, restructures, void years, dead cap and post-June 1 cuts, with real examples."),
              "<h1>How the NFL salary cap works</h1><p>Follow one contract from signing to release and see what each move does to the cap.</p>",
              "nfl/how-the-cap-works.html"))
CAPQ = [  # question pages; the page itself is CAPQ in src/app.html
    ("what-is-dead-cap", "What Is Dead Cap in the NFL? Meaning and Examples", "What is dead cap in the NFL?",
     "Dead cap is money that counts on an NFL team's cap for a player who's no longer there. Most of it is bonus money he was already paid that the team hadn't finished counting."),
    ("what-is-a-restructure", "What Is an NFL Contract Restructure? How It Works", "What does it mean to restructure an NFL contract?",
     "A restructure turns part of a player's salary into a bonus, so it can be spread over the years left on his deal. The team gets cap room now and pays for it later."),
    ("what-are-void-years", "What Are Void Years in the NFL? With Examples", "What are void years in an NFL contract?",
     "Void years are fake seasons added to the end of a contract. They let the team spread a bonus over more years and leave a bill for after the player is gone."),
    ("post-june-1-cut", "What Is a Post-June 1 Cut in the NFL?", "What is a post-June 1 cut?",
     "It's a release that splits a player's dead cap over two years instead of one. Teams can cut up to two players this way as early as March."),
    ("how-teams-over-the-cap-sign-players", "How Do NFL Teams Over the Cap Keep Signing Players?", "How do NFL teams over the cap keep signing players?",
     "They clear room first with cuts, restructures and extensions, then build new contracts with small first-year cap hits."),
]
for _k, _ti, _q, _a in CAPQ:
    pages.append((f"/nfl/{_k}", _ti, clip(_a), f"<h1>{H.escape(_q)}</h1><p>{H.escape(_a)}</p>", f"nfl/{_k}.html"))
    LD[f"/nfl/{_k}"] = [{"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": _q, "acceptedAnswer": {"@type": "Answer", "text": _a}}]}, ORG]
pages.append(("/nfl/2027-cap-space", "NFL Cap Space 2027: All 32 Teams Ranked — Cap Mechanics",
              clip(f"2027 NFL cap space for all 32 teams against the projected $327M cap: {_r27[0]['name']} lead with "
                   f"{m(_r27[0]['eff27'])} effective, {len(_over27)} teams projected over. Cut candidates, restructures and free agents."),
              "<h1>NFL cap space 2027</h1>" + ul(f"<a href=\"/nfl/{slug(t['name'])}/2027\">{H.escape(t['name'])} 2027 cap space</a> — "
                                                 f"{m(t['space27'])} cap space, {m(t['eff27'])} effective" for t in _r27),
              "nfl/2027-cap-space.html"))
LD["/nfl/2027-cap-space"] = [{"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in [
    ("What is the NFL salary cap for 2027?", "It's projected at $327M per team, up from $301.2M in 2026. The league sets the official number shortly before the league year starts in March."),
    ("Which NFL team has the most cap space in 2027?", f"The {_r27[0]['name']}, with {m(_r27[0]['eff27'])} of effective space projected, followed by the {_r27[1]['name']} ({m(_r27[1]['eff27'])}) and {_r27[2]['name']} ({m(_r27[2]['eff27'])})."),
    ("What is effective cap space?", "Cap space minus the cost of filling out a 51-man offseason roster and signing the draft class. It's what a team can actually spend in free agency.")]]}, ORG]
if DATA.get("nbaTrades"):
    _tr = DATA["nbaTrades"]
    pages.append(("/nba/trades", "NBA Trade Tracker 2026-27: Every Trade's Cap Impact",
                  clip(f"Every official 2026-27 NBA trade ({len(_tr['trades'])} so far) and what it did to each team's payroll, "
                       f"luxury tax and apron status before the Feb 11, 2027 deadline. Updated {_tr['asof']}."),
                  "<h1>NBA trade tracker 2026-27</h1>" + ul(f"{H.escape(x['title'])} (agreed {x['date']}, not official yet)" for x in _tr.get("pending", [])) + ul(f"{H.escape(x['title'])} ({x['date']})" for x in _tr["trades"]),
                  "nba/trades.html"))
pages.append(("/deadline", "NBA Trade Deadline Tracker 2027 — Cap Mechanics",
              "Countdown to the Feb 11, 2027 NBA trade deadline, with every team near the luxury tax line, hard-capped teams and the biggest expiring contracts.",
              "<h1>NBA trade deadline tracker</h1>", "deadline.html"))
gl_body = "<h1>Salary cap glossary</h1><p>Plain-English definitions of NBA and NFL salary cap terms.</p>" + "".join(
    f"<h2>{H.escape(term)}</h2><p>{H.escape(d)}</p>" for term, lg, d in GLOSSARY.values())
pages.append(("/glossary", "Salary Cap Glossary: NBA & NFL Terms | Cap Mechanics",
              "Plain-English definitions of salary cap terms: luxury tax, aprons, hard cap, mid-level exception, "
              "Bird rights, dead money, rollover, restructures and more.", gl_body, "glossary.html"))
pages.append(("/about", "About Cap Mechanics: Who Runs It and Our Sources",
              "Cap Mechanics tracks the NBA and NFL salary cap for every team, updated daily by Ian Méndez: what it covers, where the numbers come from and what's estimated.",
              "<h1>About Cap Mechanics</h1><p>Cap Mechanics tracks the salary cap for every NBA and NFL team and explains it in plain English. "
              "It is built and updated daily by Ian Méndez, from JJNBA and Over The Cap team cap sheets.</p>", "about.html"))
pages.append(("/compare", "NBA vs NFL Salary Cap Compared — Cap Mechanics",
              "How the NBA's soft cap and luxury tax compare with the NFL's hard cap: spending limits, signing bonuses, dead money, trades and what happens when teams go over.",
              "<h1>NBA vs NFL salary cap</h1>", "compare.html"))

pslug_of = {(p["tid"], p["n"]): p["slug"] for p in DATA["nbaPlayers"]}
nfl_by_id = {t["id"]: t for t in DATA["nfl"]}
nflp_slug = {(p["tid"], p["n"]): p["slug"] for p in NFLP}
for pl in NFLP:
    t = nfl_by_id[pl["tid"]]
    n = pl["n"]
    real = [y for y in pl["yrs"] if y[2] is not None]
    desc = clip(f"{n} contract: {pl.get('hdr', '')}, {m(pl['tv'])} total, {m(pl['fg'])} guaranteed. "
                f"{m(pl['yrs'][0][6])} 2026 cap hit for the {nick(t['name'])}, plus dead cap if cut or traded.")
    rows = "".join(f"<li>{y[0]}: cap hit ${y[6]:.2f}M" + (f", base salary ${y[2]:.2f}M" if y[2] is not None else " (void year)") +
                   f"; dead cap if cut before June 1 ${y[7][0]:.2f}M</li>" for y in pl["yrs"])
    body = (f"<h1>{H.escape(n)} contract &amp; salary cap</h1>"
            f"<p>{H.escape(pl.get('pos') or '')}, <a href=\"/nfl/{slug(t['name'])}\">{H.escape(t['name'])}</a>. "
            f"Data as of {asof}.</p>" + summary_html(pl["sum"]) + "<h2>Contract by season</h2><ul>" + rows + "</ul>")
    pages.append((f"/nfl/player/{pl['slug']}", fit(f"{n} Contract & Cap Hit 2026 | {nick(t['name'])}", f"{n} Contract & Cap Hit 2026"),
                  desc, body, f"nfl/player/{pl['slug']}.html"))
for t in DATA["nba"]:
    s, n = slug(t["name"]), t["name"]
    top = sorted(t["p"], key=lambda r: -(r[3] or 0))[:5]
    desc = clip(f"{n} salary cap 2026-27: {m(t['tp'])} payroll, {nba_tier(t['tp'], t['ax'])}. "
            f"Contracts, luxury tax, apron and hard-cap status. Updated {asof}.")
    body = (f"<h1>{H.escape(n)} salary cap 2026-27</h1>"
            f"<p>The {H.escape(n)} have a 2026-27 payroll of {m(t['tp'])}, {nba_tier(t['tp'], t['ax'])} "
            f"(cap {m(T['cap'])}, tax line {m(T['tax'])}). Data as of {asof}.</p>" + summary_html(t["sum"]) + writeup_html(t) +
            "<h2>Biggest contracts</h2>" + ul(f"<a href=\"/nba/player/{pslug_of[(t['id'], r[0])]}\">{H.escape(r[0])}</a> — {m(r[3])}" for r in top if (t['id'], r[0]) in pslug_of))
    pages.append((f"/nba/{s}", f"{n} Salary Cap & Payroll 2026-27", desc, body, f"nba/{s}.html"))
    _all = sorted(t["p"], key=lambda r: -(r[3] or 0))
    _exp = [r for r in t["p"] if r[4] is None]
    pages.append((f"/nba/{s}/contracts", f"{n} Contracts & Salaries 2026-27",
                  clip(f"Every {n} contract for 2026-27: {len(t['p'])} players, salaries through 2030-31, {len(_exp)} expiring deals "
                       f"and future cap commitments. Top: {_all[0][0]} {m(_all[0][3])}. Updated {asof}."),
                  f"<h1>{H.escape(n)} contracts</h1><p>{len(t['p'])} players under contract for 2026-27. Data as of {asof}.</p>"
                  + ul(f"{H.escape(r[0])} — {m(r[3])}" for r in _all), f"nba/{s}/contracts.html"))
    SUBPAGE[f"/nba/{s}/contracts"] = (f"/nba/{s}", "Contracts")
    pages.append((f"/nba/{s}/trade-deadline", f"{n} Trade Deadline 2027",
                  clip(f"What the {n} can trade for by Feb 11, 2027: the most salary they can take back for each player, "
                       f"trade exceptions, hard cap and tax. {m(t['tp'])} payroll. Updated {asof}."),
                  f"<h1>{H.escape(n)} trade deadline</h1><p>{m(t['tp'])} payroll. Exceptions: {H.escape(t['exc'])}. Data as of {asof}.</p>",
                  f"nba/{s}/trade-deadline.html"))
    SUBPAGE[f"/nba/{s}/trade-deadline"] = (f"/nba/{s}", "Trade deadline")
    if t.get("dead"):
        _ds = sum(d[1] for d in t["dead"])
        pages.append((f"/nba/{s}/dead-money", f"{n} Dead Money 2026-27",
                      clip(f"{n} dead money 2026-27: {m(_ds)} owed to waived players, "
                           f"{', '.join(d[0] for d in sorted(t['dead'], key=lambda d: -d[1])[:3])}. How it counts against the cap, tax and aprons. Updated {asof}."),
                      f"<h1>{H.escape(n)} dead money 2026-27</h1><p>{m(_ds)} in dead money. Data as of {asof}.</p>"
                      + ul(f"{H.escape(d[0])} — {m(d[1])}" for d in sorted(t["dead"], key=lambda d: -d[1])), f"nba/{s}/dead-money.html"))
        SUBPAGE[f"/nba/{s}/dead-money"] = (f"/nba/{s}", "Dead money")

YRS = ["2026-27", "2027-28", "2028-29", "2029-30", "2030-31"]
nba_by_id = {t["id"]: t for t in DATA["nba"]}
for pl in DATA["nbaPlayers"]:
    t = nba_by_id[pl["tid"]]
    n, ps = pl["n"], pl["slug"]
    yrs = [(YRS[i], v) for i, v in enumerate(pl["s"]) if v is not None]
    total = sum(v for _, v in yrs)
    desc = clip(f"{n} contract and salary: {m(pl['s'][0])} in 2026-27 with the {t['name']}, {m(total)} over "
                f"{len(yrs)} season{'s' if len(yrs) > 1 else ''} through {yrs[-1][0]}. Cap hit, trade and waiver scenarios.")
    body = (f"<h1>{H.escape(n)} contract &amp; salary</h1>"
            f"<p>{H.escape(pl['pos'])}, age {pl['age']}, <a href=\"/nba/{slug(t['name'])}\">{H.escape(t['name'])}</a>. "
            f"Data as of {asof}.</p>" + summary_html(PSUM[pl["slug"]]) +
            "<h2>Salary by season</h2>" + ul(f"{y}: ${v:.2f}M" for y, v in yrs))
    pages.append((f"/nba/player/{ps}", fit(f"{n} Contract & Salary 2026-27 | {nick(t['name'])}", f"{n} Contract & Salary 2026-27"), desc, body,
                  f"nba/player/{ps}.html"))

for t in DATA["nfl"]:
    s, n = slug(t["name"]), t["name"]
    top = [r for r in t["p"] if r[5] == "A"][:5]
    desc = clip(f"{n} salary cap 2026: {m(t['space'])} cap space, {m(t['dead'])} dead cap, "
            f"{m(t.get('space27'))} projected 2027 space. Player cap hits and dead cap. Updated {asof}.")
    body = (f"<h1>{H.escape(n)} salary cap 2026</h1>"
            f"<p>The {H.escape(n)} have {m(t['space'])} in 2026 cap space, {m(t['active'])} in active contracts "
            f"and {m(t['dead'])} in dead cap. Projected 2027 cap space: {m(t.get('space27'))}. Data as of {asof}.</p>" + summary_html(t["sum"]) + writeup_html(t) +
            "<h2>Biggest cap hits</h2>" + ul(f"{H.escape(r[0])} — {m(r[1])}" for r in top) +
            (("<h2>Player contracts</h2>" + ul(f"<a href=\"/nfl/player/{nflp_slug[(t['id'], r[0])]}\">{H.escape(r[0])}</a> — "
               f"{m(r[1])} cap hit" for r in t["p"] if (t["id"], r[0]) in nflp_slug)) if any((t["id"], r[0]) in nflp_slug for r in t["p"]) else "") +
            "<h2>Largest dead cap charges</h2>" + ul(f"{H.escape(r[0])} — {m(r[1])}" for r in sorted(t.get("deadList", []), key=lambda r: -r[1])[:5]))
    pages.append((f"/nfl/{s}", f"{n} Salary Cap 2026: Space & Dead Cap", desc, body, f"nfl/{s}.html"))
    _pl = sorted(t["p"], key=lambda r: -r[1])
    pages.append((f"/nfl/{s}/roster", f"{n} Roster Cap Hits 2026",
                  clip(f"{n} 2026 roster cap hits: every player's cap number, base salary, prorated bonus and 2027 cap hit. "
                       f"Top: {_pl[0][0]} {m(_pl[0][1])}. Updated {asof}."),
                  f"<h1>{H.escape(n)} roster cap hits 2026</h1><p>Data as of {asof}.</p>" + ul(f"{H.escape(r[0])} — {m(r[1])}" for r in _pl),
                  f"nfl/{s}/roster.html"))
    SUBPAGE[f"/nfl/{s}/roster"] = (f"/nfl/{s}", "Roster")
    _dl = sorted(t.get("deadList", []), key=lambda r: -r[1])
    pages.append((f"/nfl/{s}/dead-cap", f"{n} Dead Cap 2026: Every Charge",
                  clip(f"{n} dead cap 2026: {m(t['dead'])} ({t['dead'] / t['adj'] * 100:.1f}% of the adjusted cap) for players no longer on the team, "
                       f"every charge listed, plus {m(t.get('dead27'))} already on the 2027 books. Updated {asof}."),
                  f"<h1>{H.escape(n)} dead cap 2026</h1><p>{m(t['dead'])} in dead cap. Data as of {asof}.</p>" + ul(f"{H.escape(r[0])} — {m(r[1])}" for r in _dl),
                  f"nfl/{s}/dead-cap.html"))
    SUBPAGE[f"/nfl/{s}/dead-cap"] = (f"/nfl/{s}", "Dead cap")
    _L = DATA["nfl27"].get(t["id"], {})
    pages.append((f"/nfl/{s}/2027", fit(f"{n} 2027 Cap Space, Cuts & Free Agents", f"{n} 2027 Cap Space"),
                  clip(f"{n} 2027 salary cap: {m(t['space27'])} projected cap space, {m(t['eff27'])} effective, {t['n27']} players signed. "
                       f"Cut candidates, restructures and pending free agents. Updated {asof}."),
                  f"<h1>{H.escape(n)} 2027 cap space</h1><p>{m(t['space27'])} projected 2027 cap space, {m(t['eff27'])} effective. Data as of {asof}.</p>"
                  + "<h2>Cut candidates</h2>" + ul(f"{H.escape(r[0])} — saves {m(r[4])}" for r in _L.get("cut", []))
                  + "<h2>Pending free agents</h2>" + ul(f"{H.escape(r[0])} — {m(r[2])} 2026 cap hit" for r in _L.get("fa", [])),
                  f"nfl/{s}/2027.html"))
    SUBPAGE[f"/nfl/{s}/2027"] = (f"/nfl/{s}", "2027 cap")

_tname = {f"/nba/{slug(t['name'])}": t["name"] for t in DATA["nba"]}
_tname.update({f"/nfl/{slug(t['name'])}": t["name"] for t in DATA["nfl"]})
_pteam = {f"/nba/player/{p['slug']}": (f"/nba/{slug(nba_by_id[p['tid']]['name'])}", p["n"]) for p in DATA["nbaPlayers"]}
_pteam.update({f"/nfl/player/{p['slug']}": (f"/nfl/{slug(nfl_by_id[p['tid']]['name'])}", p["n"]) for p in NFLP})
for _p, *_ in pages:
    lg = _p.split("/")[1] if _p.count("/") >= 1 else ""
    base = [("Home", "/")] + ([(lg.upper(), f"/{lg}")] if lg in ("nba", "nfl") else [])
    if _p in _tname:
        CRUMBS[_p] = base + [(_tname[_p], _p)]
    elif _p in SUBPAGE:
        tp, lab = SUBPAGE[_p]
        CRUMBS[_p] = base + [(_tname[tp], tp), (lab, _p)]
    elif _p in _pteam:
        tp, pn = _pteam[_p]
        CRUMBS[_p] = base + [(_tname[tp], tp), (pn, _p)]
# Icons and the web manifest are copied as-is from src/static.
for _f in os.listdir(os.path.join(ROOT, "src", "static")):
    shutil.copy(os.path.join(ROOT, "src", "static", _f), os.path.join(PUB, _f))
_adir = os.path.join(PUB, "assets")
if os.path.isdir(_adir):
    shutil.rmtree(_adir)
# Keep the files the live site uses right now, so a page opened just before an update can still load its scripts.
try:
    _git = lambda *a: subprocess.run(["git", "-C", ROOT, *a], capture_output=True, text=True, check=True).stdout
    for _rel in set(re.findall(r'src="/(assets/[^"]+)"', _git("show", "HEAD:public/index.html"))):
        write(_rel, _git("show", "HEAD:public/" + _rel))
except Exception as _e:
    print("note: previous assets not kept:", _e)
for _rel, _txt in ASSETS.items():
    write(_rel, _txt)
# Structured data per page type.
LD["/"] = [ORG, PERSON, {"@type": "WebSite", "@id": SITE + "/#website", "name": "Cap Mechanics", "url": SITE + "/",
                          "description": "NBA and NFL salary cap tracker for every team, updated daily.", "publisher": {"@id": ORG_ID}}]
LD["/about"] = [{"@type": "AboutPage", "name": "About Cap Mechanics", "url": SITE + "/about", "mainEntity": {"@id": ORG_ID}}, ORG, PERSON]
_lg = {"nba": ("National Basketball Association", "Basketball"), "nfl": ("National Football League", "American football")}
for _key, _lname, _desc in (("nba", "NBA team payrolls 2026-27", "2026-27 payroll, luxury tax and apron status for all 30 NBA teams."),
                            ("nfl", "NFL team cap space 2026", "2026 cap space, dead cap and 2027 projections for all 32 NFL teams.")):
    LD["/" + _key] = [{"@type": "Dataset", "name": _lname, "description": _desc, "url": SITE + "/" + _key, "dateModified": asof,
                       "isAccessibleForFree": True, "creator": {"@id": ORG_ID}, "keywords": ["salary cap", _key.upper()]}, ORG]
for _key, _teams in (("nba", DATA["nba"]), ("nfl", DATA["nfl"])):
    for _t in _teams:
        _p = f"/{_key}/{slug(_t['name'])}"
        LD[_p] = [{"@type": "WebPage", "url": SITE + _p, "dateModified": asof, "author": {"@id": PERSON_ID}, "publisher": {"@id": ORG_ID},
                   "about": {"@type": "SportsTeam", "name": _t["name"], "sport": _lg[_key][1],
                             "memberOf": {"@type": "SportsOrganization", "name": _lg[_key][0]}}},
                  {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}}
                                                     for q, a in _t.get("faq", [])]},
                  ORG, PERSON]
def _person(b):
    if not b: return {}
    r = {}
    if b.get("dob"): r["birthDate"] = b["dob"]
    col = (b.get("col") or [None])[0] or (b.get("from") if b.get("kind") == "col" else None)
    if col: r["alumniOf"] = {"@type": "CollegeOrUniversity", "name": col}
    return r


for _pl in DATA["nbaPlayers"]:
    LD[f"/nba/player/{_pl['slug']}"] = [{"@type": "WebPage", "url": f"{SITE}/nba/player/{_pl['slug']}", "dateModified": asof,
        "author": {"@id": PERSON_ID}, "publisher": {"@id": ORG_ID},
        "about": {"@type": "Person", "name": _pl["n"], **_person(NBABIO.get(_pl["slug"], {}).get("bio")), "memberOf": {"@type": "SportsTeam", "name": nba_by_id[_pl["tid"]]["name"]}}}, ORG, PERSON]
for _pl in NFLP:
    LD[f"/nfl/player/{_pl['slug']}"] = [{"@type": "WebPage", "url": f"{SITE}/nfl/player/{_pl['slug']}", "dateModified": asof,
        "author": {"@id": PERSON_ID}, "publisher": {"@id": ORG_ID},
        "about": {"@type": "Person", "name": _pl["n"], **_person(_pl.get("bio")), "memberOf": {"@type": "SportsTeam", "name": nfl_by_id[_pl["tid"]]["name"]}}}, ORG, PERSON]
# Share images (redrawn only when a card's content changes).
OG = build_og(PUB, ROOT, DATA, T, NFLP, open(os.path.join(ROOT, "src", "app.html")).read(), slug, nba_tier)
OG_ALIAS = {f"/nba/player/{p['slug']}": f"/nba/{slug(nba_by_id[p['tid']]['name'])}" for p in DATA["nbaPlayers"]}
OG_ALIAS.update({f"/nfl/player/{p['slug']}": f"/nfl/{slug(nfl_by_id[p['tid']]['name'])}" for p in NFLP})
OG_ALIAS.update({_p: _tp for _p, (_tp, _) in SUBPAGE.items()})
OG_ALIAS.update({f"/nfl/free-agents/{x[0]}": "/nfl/free-agents" for x in FA_POS})
# Player pages for players no longer in the data are removed, so old numbers are never served.
_keep = {os.path.join(PUB, p[4]) for p in pages}
for _d in ("nba/player", "nfl/player"):
    for _f in os.listdir(os.path.join(PUB, _d)) if os.path.isdir(os.path.join(PUB, _d)) else []:
        if _f.endswith(".html") and os.path.join(PUB, _d, _f) not in _keep:
            os.remove(os.path.join(PUB, _d, _f))
for path, title, desc, body, rel in pages:
    write(rel, page(path, title, desc, body))
# Unknown URLs fall back to the home view.
p404 = page("/", "Page not found — Cap Mechanics", "Page not found.", "<h1>Page not found</h1>")
p404 = p404.replace('<link rel="canonical" href="https://www.capmechanics.com/">', '<meta name="robots" content="noindex">', 1)
assert 'noindex' in p404
write("404.html", p404)
for _tid in sorted({p["tid"] for p in NFLP}):
    write(f"nfl/players/{_tid}.json", json.dumps({p["slug"]: p for p in NFLP if p["tid"] == _tid},
                                                  separators=(",", ":"), ensure_ascii=False))
write("nba/player-summaries.json", json.dumps({k: dict(NBABIO.get(k, {}), sum=v) for k, v in PSUM.items()}, separators=(",", ":"), ensure_ascii=False))
# Render every page in a headless browser so crawlers get the full content (falls back to summaries).
FPS = None if os.environ.get("FAST") else prerender(PUB, [(p[0], p[4]) for p in pages])  # FAST=1: quick local look, never publish it
# Sitemap lastmod = the date a page's content last changed, not today's date for every page.
_lmf = os.path.join(ROOT, "data", "_lastmod.json")
_lm = json.load(open(_lmf)) if os.path.exists(_lmf) else {}
if FPS:
    for _p, _fp in FPS.items():
        if _lm.get(_p, [None])[0] != _fp:
            _lm[_p] = [_fp, asof]
    _lm = {k: v for k, v in _lm.items() if any(k == p[0] for p in pages)}
    open(_lmf, "w").write(json.dumps(_lm, indent=0, sort_keys=True))
write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
      + "".join(f"  <url><loc>{SITE}{'/' if p[0] == '/' else p[0]}</loc><lastmod>{_lm.get(p[0], [None, asof])[1]}</lastmod></url>\n" for p in pages if p[0] not in NOINDEX)
      + "</urlset>\n")
write("robots.txt", f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n# Plain-text site summary for AI tools: {SITE}/llms.txt\n")


def llms_txt():
    """A plain-Markdown summary of the site for AI assistants, rebuilt with every data refresh."""
    nba, nfl = DATA["nba"], DATA["nfl"]
    nba_s = sorted(nba, key=lambda t: -t["tp"])
    nfl_s = sorted(nfl, key=lambda t: -t["space"])
    taxed = [t for t in nba if t["tp"] > T["tax"]]
    a2 = [t for t in nba if t["tp"] + t["ax"] >= T["a2"]]
    dead = sorted(nfl, key=lambda t: -t["dead"])
    eff = sorted(nfl, key=lambda t: -t["eff27"])
    U = lambda p: SITE + p
    L = [
        "# Cap Mechanics",
        "",
        "> NBA and NFL salary cap tracker for every team: payrolls, cap space, luxury tax and apron status, dead money, "
        "player contracts and plain-English explanations of the rules. Updated daily. Run by Ian Méndez.",
        "",
        f"Numbers below are as of {asof}. Every page on the site shows its own update date.",
        "",
        "## What the site covers",
        "",
        f"- All 30 NBA teams for the 2026-27 season: payroll against the ${T['cap']:.3f}M salary cap, the ${T['tax']:.3f}M luxury tax line, "
        f"the ${T['a1']:.3f}M first apron and the ${T['a2']:.3f}M second apron; hard caps, exceptions, tax bills and every contract.",
        "- All 32 NFL teams for 2026: cap space against the $301.2M cap, adjusted cap, dead cap, the full active roster's cap hits, "
        "2027 cap space and effective cap space, and money committed through 2030.",
        f"- {len(DATA['nbaPlayers'])} NBA player contract pages and {len(NFLP)} NFL player contract pages, with cut, trade and waiver scenarios.",
        "- Tools: an NBA trade machine that checks salary matching and apron rules, an NBA trade deadline tracker, and an NBA vs NFL cap comparison.",
        "",
        "## Sources and updates",
        "",
        "- NBA payrolls and contracts: JJNBA team cap sheets; career earnings from Basketball-Reference.",
        "- NFL cap figures and contracts: Over The Cap.",
        "- League rules: the NBA and NFL collective bargaining agreements and league announcements.",
        "- Data refreshes every morning (US Eastern). Tax bills and 2027 figures are estimates and projections, labeled as such on the site.",
        "",
        "## Key pages",
        "",
        f"- [NBA salary cap 2026-27, all 30 teams]({U('/nba')}): payrolls ranked against the cap, tax and aprons.",
        f"- [NFL salary cap 2026, all 32 teams]({U('/nfl')}): cap space, dead cap and 2027 projections.",
        f"- [Salary cap glossary]({U('/glossary')}): plain-English definitions of cap terms.",
        f"- [NBA trade machine]({U('/trade')}): checks whether a trade works under 2026-27 rules.",
        f"- [NBA trade deadline tracker]({U('/deadline')}): teams near the tax line, hard-capped teams, expiring contracts.",
        f"- [NBA vs NFL salary cap]({U('/compare')}): how a soft cap and a hard cap differ.",
        f"- [About Cap Mechanics]({U('/about')}): who runs the site, sources and update schedule.",
        "",
        f"## Current headlines (as of {asof})",
        "",
        f"- Highest NBA payroll: {nba_s[0]['name']}, {m(nba_s[0]['tp'])}. Lowest: {nba_s[-1]['name']}, {m(nba_s[-1]['tp'])}.",
        f"- NBA teams over the luxury tax line: {len(taxed)}; above the second apron: {len(a2)}.",
        f"- Most NFL 2026 cap space: {nfl_s[0]['name']}, {m(nfl_s[0]['space'])}. Least: {nfl_s[-1]['name']}, {m(nfl_s[-1]['space'])}.",
        f"- Most NFL dead cap: {dead[0]['name']}, {m(dead[0]['dead'])}.",
        f"- Most projected 2027 NFL effective cap space: {eff[0]['name']}, {m(eff[0]['eff27'])}.",
        "",
        "## Answers by team",
        "",
        "Each team page answers questions like \"How much cap space do the Dolphins have?\" or \"Are the Warriors over the luxury tax?\" "
        "in its first lines, then shows every contract.",
        "",
        "### NBA teams (2026-27 payroll)",
        "",
    ]
    L += [f"- [{t['name']} salary cap]({U('/nba/' + slug(t['name']))}): {m(t['tp'])} payroll, {nba_tier(t['tp'], t['ax'])}." for t in sorted(nba, key=lambda t: t["name"])]
    L += ["", "### NFL teams (2026 cap space)", ""]
    L += [f"- [{t['name']} salary cap]({U('/nfl/' + slug(t['name']))}): {m(t['space'])} cap space, {m(t['dead'])} dead cap." for t in sorted(nfl, key=lambda t: t["name"])]
    return "\n".join(L) + "\n"


write("llms.txt", llms_txt())
# IndexNow: this public file proves to Bing that we own the site (see .github/workflows/indexnow.yml)
INDEXNOW_KEY = "dfdcf43b05881dd7ebbfd876269cf98c"
write(INDEXNOW_KEY + ".txt", INDEXNOW_KEY)
print(f"built {len(pages)} pages into public/ (+404, sitemap.xml, robots.txt)")
