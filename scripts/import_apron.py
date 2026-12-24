"""Save JJNBA's apron salaries, hard caps and exceptions to data/nba/ (run after the NBA team files are written).

python3 scripts/import_apron.py hardcap.json [exceptions.json tpes.json] --asof YYYY-MM-DD
  hardcap.json     {"ATL":[199648395,"a1"],...}  apron salary in dollars, level a1/a2/none, all 30 teams
  exceptions.json  {"ATL":["Non-taxpayer",944000,5477000],...}  mid-level type, amount left, bi-annual left (null if none)
  tpes.json        {"ATL":[["Vit Krejci",2349578,"2027-02-01"],...],...}  every live trade exception
"""
import json, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = lambda *p: os.path.join(root, "data", "nba", *p)
args = sys.argv[1:]
asof = args[args.index("--asof") + 1]
files = [a for i, a in enumerate(args) if a != "--asof" and (i == 0 or args[i - 1] != "--asof")]
hard = json.load(open(files[0]))
cur, caps = json.load(open(N("_apron.json"))), json.load(open(N("_hardcaps.json")))
if len(hard) != 30:
    sys.exit(f"Expected 30 teams, got {len(hard)}. Nothing saved.")
for t, (dollars, level) in hard.items():
    tp = json.load(open(N(t + ".json")))["tp"]
    extra = round(dollars / 1e6 - tp, 3)
    if not -0.05 <= extra <= 12:
        print(f"{t}: apron salary {dollars / 1e6:.2f}M vs payroll {tp:.2f}M looks wrong; kept the old value"); continue
    if extra < 0: extra = max(extra, -0.02)
    cur["teams"][t].update(apron=round(dollars / 1e6, 3), extra=extra)
    old = caps[t]["level"]
    if level in ("a1", "a2") and level != old and old != "a1":  # a cap can start or tighten midseason, never loosen
        caps[t] = {"level": level, "why": f"Hard-capped at the {'first' if level == 'a1' else 'second'} apron per JJNBA's hard-cap tracking"}
        print(f"{t}: now hard-capped at {level}")
if len(files) == 3:
    mle, tpe = json.load(open(files[1])), json.load(open(files[2]))
    for t, v in cur["teams"].items():
        k = mle.get(t) or [None, None, None]
        v["mle"] = [k[0], round(k[1] / 1e6, 3)] if k[0] and k[1] else None
        v["bae"] = round(k[2] / 1e6, 3) if k[2] else None
        v["tpe"] = [[n, round(a / 1e6, 3), e] for n, a, e in tpe.get(t, [])]
    cur["exc_asof"] = asof
cur["asof"] = asof
json.dump(cur, open(N("_apron.json"), "w"), indent=1, ensure_ascii=False)
json.dump(caps, open(N("_hardcaps.json"), "w"), indent=1, ensure_ascii=False)
print("Saved.")
