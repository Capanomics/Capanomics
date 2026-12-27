#!/usr/bin/env python3
"""Has an NBA trade happened since the trade tracker and draft picks were last updated?

  python3 scripts/trade_check.py          prints "TRADE player: ATL -> BOS" for each player who changed teams without being waived, or "NO TRADES"
  python3 scripts/trade_check.py --done   saves today's rosters as the new starting point (run after the tracker and picks are updated)
"""
import glob, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = os.path.join(ROOT, "data", "nba", "_trade_base.json")
now, dead = {}, {}
for f in glob.glob(os.path.join(ROOT, "data", "nba", "[A-Z]*.json")):
    t, d = os.path.basename(f)[:-5], json.load(open(f))
    for r in d["p"]: now[r[0]] = t
    for n in d.get("tw") or []: now.setdefault(n, t)
    for n in d.get("dead") or []: dead.setdefault(n[0], set()).add(t)
if "--done" in sys.argv:
    json.dump(now, open(F, "w"), indent=0, sort_keys=True, ensure_ascii=False); print("saved", len(now), "players")
else:
    base = json.load(open(F))
    mv = [(n, base[n], t) for n, t in sorted(now.items()) if n in base and base[n] != t and base[n] not in dead.get(n, ())]
    print("\n".join(f"TRADE {n}: {a} -> {b}" for n, a, b in mv) or "NO TRADES")
