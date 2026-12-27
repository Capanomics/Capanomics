"""Safety checks run before any data update is published. Exit code 1 = do not publish.

Compares the working data against the last published data.json (git HEAD) and checks internal consistency.
"""
import json, os, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errors, warnings = [], []
new = json.load(open(os.path.join(root, "data.json")))
def _head(path):
    return subprocess.run(["git", "-C", root, "show", f"HEAD:{path}"], capture_output=True, text=True, check=True).stdout
try:
    # Published data lives in public/assets/data.<hash>.js (older builds inlined it in public/index.html).
    _files = subprocess.run(["git", "-C", root, "ls-tree", "--name-only", "HEAD", "public/assets/"], capture_output=True, text=True).stdout.split()
    _ix = _head("public/index.html")  # the previous build's files are kept too, so take the one the home page uses
    _df = [f for f in _files if f.startswith("public/assets/data.") and f[len("public"):] in _ix]
    if _df:
        old = json.loads(_head(_df[0]).split("window.CM_DATA=", 1)[1].rsplit(";", 1)[0])
    else:
        old = json.loads(_head("public/index.html").split("const DATA = ", 1)[1].split(";\n", 1)[0])
except Exception:
    old = None; warnings.append("No previously published data found; skipping change checks.")

if len(new["nba"]) != 30: errors.append(f"NBA team count is {len(new['nba'])}, expected 30")
if len(new["nfl"]) != 32: errors.append(f"NFL team count is {len(new['nfl'])}, expected 32")

for t in new["nba"]:
    s = sum(p[3] for p in t["p"]) + sum(d[1] for d in t["dead"])
    if abs(s - t["tp"]) > 2.0: errors.append(f"NBA {t['id']}: player salaries + dead money = {s:.2f}M but payroll is {t['tp']:.2f}M")
    if not 13 <= len(t["p"]) <= 16: warnings.append(f"NBA {t['id']}: {len(t['p'])} standard contracts")
    if not 100 < t["tp"] < 300: errors.append(f"NBA {t['id']}: implausible payroll {t['tp']}")
    if t["hc"]["level"] not in ("a1", "a2", "none"): errors.append(f"NBA {t['id']}: bad hard-cap level")

for t in new["nfl"]:
    if not 250 < t["adj"] < 400: errors.append(f"NFL {t['id']}: implausible adjusted cap {t['adj']}")
    if t["space"] < -5: errors.append(f"NFL {t['id']}: cap space {t['space']} is impossible in-season")
    if len(t["p"]) < 15: errors.append(f"NFL {t['id']}: only {len(t['p'])} players listed")
    top = max(p[1] for p in t["p"])
    if top > 0.25 * 301.2: errors.append(f"NFL {t['id']}: cap hit {top} looks wrong")

if old:
    o = {("nba", t["id"]): t for t in old["nba"]} | {("nfl", t["id"]): t for t in old["nfl"]}
    for t in new["nba"]:
        d = t["tp"] - o[("nba", t["id"])]["tp"]
        if abs(d) > 40: errors.append(f"NBA {t['id']}: payroll moved {d:+.1f}M in one update; needs a human look")
        elif abs(d) > 0.05: warnings.append(f"NBA {t['id']}: payroll {d:+.2f}M")
    for t in new["nfl"]:
        d = t["space"] - o[("nfl", t["id"])]["space"]
        if abs(d) > 60: errors.append(f"NFL {t['id']}: cap space moved {d:+.1f}M in one update; needs a human look")
        elif abs(d) > 0.05: warnings.append(f"NFL {t['id']}: cap space {d:+.2f}M")

# Apron salary, hard caps and exceptions (data/nba/_apron.json)
_L = {"a1": 209.015, "a2": 221.686}
for t in new["nba"]:
    if not -0.02 <= t.get("ax", -1) <= 12: errors.append(f"NBA {t['id']}: apron salary is {t.get('ax')}M away from payroll")
    if t["hc"]["level"] in _L and _L[t["hc"]["level"]] - t["tp"] - t["ax"] < -0.01:
        errors.append(f"NBA {t['id']}: apron salary is over its own hard cap; check payroll and data/nba/_apron.json")

# The same figure has to match everywhere it appears. Reads the finished pages, not the data.
import re as _re, html as _html
_pub = os.path.join(root, "public")
def _text(rel):
    p = os.path.join(_pub, rel + ".html")
    if not os.path.exists(p): return None
    s = _re.sub(r"<script.*?</script>|<style.*?</style>", " ", open(p).read(), flags=_re.S)
    return " ".join(_html.unescape(_re.sub(r"<[^>]+>", " ", s)).split())
_slug = lambda n: _re.sub(r"[^a-z0-9]+", "-", n.lower()).strip("-")
def _one(rel, txt, pat, what):
    m = _re.search(pat, txt or "")
    if not m: errors.append(f"consistency: can't find {what} on /{rel}"); return None
    return m.groups()
_dl, _n = _text("deadline"), 0
if _dl:
    _hc = _dl[_dl.index("Hard-cap squeeze"):_dl.index("Biggest expiring contracts")]
    for t in new["nba"]:
        rel = "nba/" + _slug(t["name"]); tx = _text(rel); nm = _re.escape(t["name"])
        if t["hc"]["level"] in _L:
            a = _one("deadline", _hc, nm + r" (?:1st|2nd) apron \$[\d.]+M \$([\d.]+)M", t["id"] + " hard-cap room")
            b = _one(rel, tx, r"Room to hard cap \$([\d.]+)M", "hard-cap room")
            c = _one(rel, tx, r"hard-capped at the (?:first|second) apron of \$[\d.]+M for the rest of 2026-27, which leaves \$([\d.]+)M", "hard-cap room in the Q&A")
            e = _one(rel + "/trade-deadline", _text(rel + "/trade-deadline"), r"apron and have \$([\d.]+)M of room", "hard-cap room")
            d = _re.search(r"The hard cap leaves \$([\d.]+)M", t["exc"])
            got = {x[0] for x in (a, b, c, e) if x} | ({d.group(1)} if d else set())
            if len(got) > 1: errors.append(f"consistency: NBA {t['id']} hard-cap room differs between pages: {sorted(got)}")
        elif t["name"] + " 1st apron" in _hc or t["name"] + " 2nd apron" in _hc:
            errors.append(f"consistency: NBA {t['id']} is in the hard-cap table but isn't hard-capped")
        _n += 1
    for t in new["nfl"]:
        rel = "nfl/" + _slug(t["name"]); nm = _re.escape(t["name"])
        a = _one(rel, _text(rel), r"Who has the biggest cap hit on the " + nm + r"\? (.+?) has the largest 2026 cap hit .+? at \$([\d.]+)M", "biggest cap hit")
        ro = _text(rel + "/roster")
        b = _one(rel + "/roster", ro, r"The biggest cap hit is (.+?) at \$([\d.]+)M", "biggest cap hit")
        if a and b and a != b: errors.append(f"consistency: NFL {t['id']} biggest cap hit: {a} vs {b}")
        if t["t"]["ir"]:
            a = _one(rel, _text(rel), r"Injured reserve \$([\d.]+)M", "injured reserve total")
            b = _one(rel + "/roster", ro, r"Injured reserve counts \$([\d.]+)M", "injured reserve total")
            if a and b and abs(float(a[0]) - float(b[0])) > 0.06: errors.append(f"consistency: NFL {t['id']} injured reserve: {a[0]} vs {b[0]}")
        _n += 1
    print(f"consistency: {_n} teams compared across pages")

_ROOT27 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Stale 2027 team totals: our own players' 2027 cap hits can't add up to more than the team's 2027 active cap
_lg = json.load(open(os.path.join(_ROOT27, "data", "nfl", "_league.json")))
for _t, _L in _lg.items():
    _pf = os.path.join(_ROOT27, "data", "nfl", "players", _t + ".json")
    if not os.path.exists(_pf): continue
    _s = sum(y[6] or 0 for p in json.load(open(_pf)).values() for y in p.get("yrs") or [] if y[0] == 2027 and y[2] is not None)
    if _s > _L["active27"] + 0.5:
        print(f"WARN stale 2027 total: {_t} players add up to ${_s:.1f}M in 2027 but active27 is ${_L['active27']:.1f}M; re-read the 2027 table for this team")
# NFL player contract files: cash can't be negative, and contract amounts must be sane
import glob as _glob, os as _os
for _f in sorted(_glob.glob(_os.path.join(_os.path.dirname(__file__), "..", "data", "nfl", "players", "*.json"))):
    _t = _os.path.basename(_f)[:-5]
    for _name, _e in json.load(open(_f)).items():
        for _y, _v in (_e.get("cash") or {}).items():
            if isinstance(_v, (int, float)) and _v < 0:
                errors.append(f"NFL players {_t} {_name}: cash {_y} is {_v} (negative; store null)")
        for _r in _e.get("yrs", []):
            if any(isinstance(_x, (int, float)) and _x < 0 for _x in _r[2:7]):
                errors.append(f"NFL players {_t} {_name}: negative contract amount in {_r[0]}")

for w in warnings: print("note:", w)
for e in errors: print("ERROR:", e)
print("RESULT:", "FAIL" if errors else "PASS")
sys.exit(1 if errors else 0)
