"""Save player bios (college, draft, birth date, size) to data/nfl/_bio.json and data/nba/_bio.json.

python3 scripts/import_bio.py nfl players.csv      nflverse players file (CC BY 4.0), matched on Over The Cap ID
  curl -sSL -o players.csv https://github.com/nflverse/nflverse-data/releases/download/players/players.csv
python3 scripts/import_bio.py nba nba_players.txt  one player per line from NBA.com's player index:
  name|team|position|height|weight|college|country|draft year|round|pick|first season
Existing entries are kept when a new file doesn't have the player."""
import csv, glob, json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower().replace("-", " ")
    return re.sub(r"[^a-z]", "", re.sub(r"\b(jr|sr|ii|iii|iv|v)\b\.?", "", s))


def save(p, d):
    json.dump(d, open(p, "w"), indent=0, ensure_ascii=False, sort_keys=True)


COL = {"Univ of California-San Diego": "San Diego", "University of South Florida": "South Florida", "Indiana PA,  University of": "Indiana (PA)", "Louisiana-Lafayette": "Louisiana",
       "Missouri-Rolla": "Missouri S&T", "Texas State-San Marcos": "Texas State", "Texas-El Paso": "UTEP", "Texas-San Antonio": "UTSA", "Tennessee-Chattanooga": "Chattanooga",
       "Southern Mississippi": "Southern Miss", "Mississippi": "Ole Miss", "Connecticut": "UConn", "UMass Amherst": "UMass", "N.C. State": "NC State", "Cal Poly (San Luis Obispo)": "Cal Poly",
       "Independence Comm. College": "Independence CC", "Copiah-Lincoln Junior College": "Copiah-Lincoln CC", "Saddleback Community College": "Saddleback College",
       "Long Island Coll.-Brooklyn": "Long Island", "Southern Utah State": "Southern Utah", "Stephen F. Austin State": "Stephen F. Austin", "Fort Hays": "Fort Hays State",
       "University of British Columbia": "British Columbia", "Fort Valley State College": "Fort Valley State", "Manitoba (Canada)": "Manitoba", "Sam Houston State": "Sam Houston"}


def college(c):
    c = COL.get(c, c)
    for x in ("State University", "Christian University"):
        if c.endswith(x): return c[:-len(" University")]
    return c[:-len(" University")] if c in ("Campbell University", "Butler University", "Sacred Heart University", "Shenandoah University") else c


def nfl(src):
    out = os.path.join(ROOT, "data", "nfl", "_bio.json")
    bio = json.load(open(out)) if os.path.exists(out) else {}
    rows = list(csv.DictReader(open(src)))
    by_id = {r["otc_id"]: r for r in rows if r["otc_id"]}
    newest = max(int(r["last_season"] or 0) for r in rows)
    recent = {}
    alias = {"V.J. Payne": "VJ Payne"}
    for r in rows:
        if int(r["last_season"] or 0) >= newest - 1:
            recent.setdefault((norm(r["display_name"]), r["latest_team"].replace("LA", "LAR") if r["latest_team"] == "LA" else r["latest_team"]), []).append(r)
    miss = []
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "nfl", "players", "*.json"))):
        tid = os.path.basename(f)[:-5]
        for name, p in json.load(open(f)).items():
            oid = re.search(r"/(\d+)$", p["url"]).group(1)
            r = by_id.get(oid)
            if not r:
                c = recent.get((norm(name), tid), []) or [r for r in rows if r["display_name"] == alias.get(name) and int(r["last_season"] or 0) == newest]
                r = c[0] if len(c) == 1 else None
            if not r:
                if oid not in bio: miss.append(f"{tid} {name}")
                continue
            num = lambda k: int(float(r[k])) if r[k] else None
            bio[oid] = {"ht": num("height"), "wt": num("weight"), "dob": r["birth_date"] or None,
                        "col": list(dict.fromkeys(college(c.strip()) for c in r["college_name"].split(";") if c.strip())),
                        "yr": num("draft_year"), "rd": num("draft_round"), "pk": num("draft_pick"), "by": r["draft_team"] or None,
                        "first": num("rookie_season")}
    save(out, bio)
    print(f"NFL: {len(bio)} bios saved; no match for {len(miss)}: {', '.join(miss)}")


# What NBA.com lists as "college" for players who came from somewhere else.
HS = {"St. Vincent-St. Mary HS (OH)", "Edgewater HS (FL)"}
PRO = {"Filathlitikos", "Maccabi Tel Aviv", "Illawarra", "Overtime Elite", "Cedevita Olimpija (Slovenia)", "Mega Basket", "Fenerbahce", "NBA G League Ignite",
       "Elan Chalon", "Metropolitans 92", "Ratiopharm Ulm", "Ratiopharm Ulm (Germany)", "Paris Basketball", "New Zealand Breakers", "CB Gran Canaria", "Real Madrid",
       "Baskonia", "NBA Global Academy", "Cholet", "Zalgiris", "FC Barcelona", "Riesen Ludwigsburg", "Zaragoza", "Cedevita", "Le Mans Sarthe", "Cajasol Sevilla",
       "JL Bourg-en-Bresse", "Minas", "Braunschweig", "Besiktas", "Crvena zvezda", "Saint-Quentin", "Zibo", "Brisbane Bullets (Australia)"}
SKIP = {"-", "", "Serbia", "Spain", "Washington Wizards", "Valencia, Spain"}
FULL = {"Illinois-Urbana-Champaign": "Illinois", "Louisiana State": "LSU", "Southern California": "USC", "Brigham Young": "BYU", "St. Joseph's (PA)": "Saint Joseph's",
        "Connecticut": "UConn", "Virginia Commonwealth": "VCU", "Central Florida": "UCF", "Southern Methodist": "SMU", "California-Santa Barbara": "UC Santa Barbara",
        "North Carolina State": "NC State", "Mississippi": "Ole Miss", "St. Mary's": "Saint Mary's", "St. Louis": "Saint Louis", "Loyola-Maryland": "Loyola Maryland",
        "Arkansas-Little Rock": "Little Rock"}


def nba(src):
    out = os.path.join(ROOT, "data", "nba", "_bio.json")
    bio = json.load(open(out)) if os.path.exists(out) else {}
    have = {}
    for l in open(src):
        r = l.rstrip("\n").split("|")
        if len(r) == 11: have.setdefault(norm(r[0]), []).append(r)
    alias = {"Ron Holland II": "Ronald Holland II", "Pelle Larson": "Pelle Larsson", "Nah'Shon Hyland": "Bones Hyland", "Herb Jones": "Herbert Jones",
             "Emanuel Sharpe": "Emanuel Sharp", "Sviatoslav Mykhailiuk": "Svi Mykhailiuk"}
    miss = []
    for f in sorted(glob.glob(os.path.join(ROOT, "data", "nba", "[A-Z][A-Z][A-Z].json"))):
        tid = os.path.basename(f)[:-5]
        for p in json.load(open(f))["p"]:
            c = have.get(norm(alias.get(p[0], p[0])), [])
            c = [r for r in c if r[1] == tid] or c
            if len(c) != 1:
                if p[0] not in bio: miss.append(f"{tid} {p[0]}")
                continue
            _, _, _, ht, wt, col, country, yr, rd, pk, first = c[0]
            col = col.strip(); num = lambda v: int(float(v)) if v.strip() else None
            kind = None if col in SKIP else "hs" if col in HS else "pro" if col in PRO else "col"
            bio[p[0]] = {"ht": ht or None, "wt": num(wt), "from": re.sub(r" \((Slovenia|Germany|Australia)\)$", "", FULL.get(col, col)) if kind else None, "kind": kind,
                         "ctry": country or None, "yr": num(yr), "rd": num(rd), "pk": num(pk), "first": num(first)}
    save(out, bio)
    print(f"NBA: {len(bio)} bios saved; no match for {len(miss)}: {', '.join(miss)}")


{"nfl": nfl, "nba": nba}[sys.argv[1]](sys.argv[2])
