"""Turn contracts read in the browser (see REFRESH.md 4c, "Browser read") into data/nfl/players entries.
usage: python3 -I scripts/import_otc.py full.json   ({"TEAM|Name": record})
Checks each record against the team sheet's 2026 cap hit, as 4c step 3 describes."""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, "data", "nfl", *a)


def main(src):
    recs = json.load(open(src))
    pk = json.load(open(P("_players_parked.json")))
    files, out = {}, []
    for key, o in recs.items():
        tid, n = key.split("|")
        row = next((r for r in json.load(open(P(f"{tid}.json")))["p"] if r[0] == n), None)
        if not row or not o.get("yrs"):
            out.append(f"SKIP {key}: not on the team sheet or no contract table"); continue
        yrs = o["yrs"]
        while len(yrs) > 1 and yrs[-1][2] is None and not yrs[-1][3] and not yrs[-1][4] and not yrs[-1][6] and not any(yrs[-1][7] or []):
            yrs.pop()
        y = next((y for y in yrs if y[0] == 2026), None)
        if not y or abs(y[6] - row[1]) > .25 or any(not y[7] or len(y[7]) != 4 or len(y[8]) != 4 for y in yrs):
            out.append(f"SKIP {key}: sheet {row[1]} vs OTC {y and y[6]}, or odd table"); continue
        gap = []
        for z in yrs:
            if z[2] is not None:
                d = round(z[6] - (z[2] + z[3] + (z[4] or 0)), 3)
                if d > .05:
                    z[4] = round((z[4] or 0) + d, 3); gap.append((z[0], d))
        if any(g[1] > 15 for g in gap):
            out.append(f"SKIP {key}: gap {gap}"); continue
        cash = {k: (v if v is not None and v >= 0 else None) for k, v in o["cash"].items()}
        car = round(o["car"], 3)
        e = {"url": o["url"], "pos": re.sub(r"C$", "", o["rank"].split(" at ")[1]) if o.get("rank") else None, "acc": o["acc"], "hdr": o["hdr"],
             "tv": o["tv"], "apy": o["apy"], "fg": o["fg"], "fa": o["fa"], "car": car, "pot": round(car + sum(v or 0 for v in cash.values()), 3),
             "yrs": yrs, "hist": o["hist"], "p26": row[1]}
        if cash:
            e["cash"] = cash
        f = files.setdefault(tid, json.load(open(P("players", f"{tid}.json"))))
        if not e["pos"]:
            e["pos"] = f.get(n, {}).get("pos")
        f[n] = e
        pk.pop(f"{n}|{tid}", None)
        out.append(f"ok {key}" + (f" (components short {gap})" if gap else ""))
    for tid, f in files.items():
        json.dump(f, open(P("players", f"{tid}.json"), "w"), ensure_ascii=False, indent=1 if INDENT[tid] else None)
    json.dump(pk, open(P("_players_parked.json"), "w"), ensure_ascii=False, indent=1)
    print("\n".join(out))


INDENT = {f[:-5]: open(P("players", f)).read(3).startswith("{\n") for f in os.listdir(P("players"))}
main(sys.argv[1])
