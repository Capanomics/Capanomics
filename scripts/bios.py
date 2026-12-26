"""Player backgrounds: bio facts, where a player's pay ranks in his draft class, and hand-written notes (NFL)."""
import json, os, re

GRP = [("quarterbacks", {"QB"}), ("running backs", {"RB", "FB"}), ("wide receivers", {"WR"}), ("tight ends", {"TE"}), ("tackles", {"LT", "RT", "T"}),
       ("interior linemen", {"LG", "RG", "C", "G", "OL"}), ("edge rushers", {"EDGE", "ED", "ER"}), ("defensive tackles", {"IDL", "DT", "DL"}), ("linebackers", {"LB"}),
       ("cornerbacks", {"CB"}), ("safeties", {"S"}), ("kickers", {"K"}), ("punters", {"P"}), ("long snappers", {"LS"})]


def _load(root, *p):
    f = os.path.join(root, "data", *p)
    return json.load(open(f)) if os.path.exists(f) else {}


def _rank(groups, val):
    """Adds cls = [class year, group, rank, size, top five] to every player in a class of four or more."""
    for (yr, name), L in groups.items():
        L = [p for p in L if val(p)]
        if len(L) < 4: continue
        L.sort(key=lambda p: -val(p))
        for i, p in enumerate(L):
            p["cls"] = [yr, name, next(j for j, q in enumerate(L) if val(q) == val(p)) + 1, len(L), [[q["n"], q["slug"], q["tid"], round(val(q), 3)] for q in L[:5]]]


def oid(p):
    return (p.get("url") or "").split("/")[-1]


def attach_nfl(players, root):
    bio, notes, groups = _load(root, "nfl", "_bio.json"), _load(root, "nfl", "_notes.json"), {}
    m = lambda v: f"${abs(v) + 1e-9:.1f}M"
    for p in players:
        b = bio.get(oid(p))
        if b:
            p["bio"] = b
            g = next((n for n, s in GRP if p.get("pos") in s), None)
            if g and (b["yr"] or b["first"]): groups.setdefault((b["yr"] or b["first"], g), []).append(p)
        t = notes.get(oid(p))
        if not t: continue
        if t["tid"] != p["tid"] or abs(t["tv"] - p["tv"]) > .01:
            print(f"note: {p['n']} has a new team or contract; his note is hidden until it's rewritten"); continue
        v = {"car": p.get("car"), "tv": p["tv"], "apy": p["apy"], "fg": p["fg"], "first": p["hist"][0][4], "prev1y": next((h[4] for h in p["hist"] if h[3] == 1 and h[1] == "UFA"), None),
             "prevbig": max((h[4] for h in p["hist"][:-1]), default=None), "best": max(h[4] for h in p["hist"] if h[3] == 1) if any(h[3] == 1 for h in p["hist"]) else None}
        for y in p["yrs"]:
            v[f"hit{y[0] % 100}"] = y[6]
            if y[7]: v[f"dead{y[0] % 100}"], v[f"save{y[0] % 100}"] = y[7][0], y[8][0]
        if v.get("save27") is not None: v["cost27"] = -v["save27"] if v["save27"] < 0 else None
        if (v.get("save27") or 0) < 0: v["save27"] = None
        y27 = next((y for y in p["yrs"] if y[0] == 2027 and y[7]), None)  # after June 1, 2027
        if y27: v["jd27"], v["js27"] = y27[7][1], (y27[8][1] if y27[8][1] > 0 else None)
        keep = []
        for part in t["p"].split(" || "):
            ks = re.findall(r"{(\w+)}", part)
            if any(v.get(k) is None for k in ks): print(f"note: dropped a paragraph for {p['n']} ({ks})"); continue
            keep.append(re.sub(r"{(\w+)}", lambda x: m(v[x.group(1)]), part))
        ks = re.findall(r"{(\w+)}", t["h"])
        if any(v.get(k) is None for k in ks): print(f"note: {p['n']}'s heading needs {ks}; note hidden"); continue
        head = re.sub(r"{(\w+)}", lambda x: m(v[x.group(1)]), t["h"])
        if keep: p["note"] = [head, keep, t["d"]]
    _rank(groups, lambda p: p["apy"])


def attach_nba(players, root):
    """Returns {slug: {"bio":…, "cls":…}} so it can ship with the player summaries instead of the main data file."""
    bio, notes, groups, out = _load(root, "nba", "_bio.json"), _load(root, "nba", "_notes.json"), {}, {}
    for p in players:
        b = bio.get(p["n"])
        if not b: continue
        q = {"n": p["n"], "slug": p["slug"], "tid": p["tid"], "s": p["s"][0]}
        out[p["slug"]] = {"bio": b, "_q": q}
        t = notes.get(p["n"])
        if t:
            sal = [x for x in p["s"] if x is not None]
            if t["tid"] != p["tid"] or [round(x, 1) for x in sal] != t["s"]:
                print(f"note: {p['n']} has a new team or contract; his note is hidden until it's rewritten"); continue
            v = {f"s{i + 1}": x for i, x in enumerate(sal)}
            v.update(left=sum(sal), car=p.get("car"), after=(p["car"] + sal[0]) if p.get("car") else None)
            bad = [k for k in re.findall(r"{(\w+)}", t["h"] + t["p"]) if v.get(k) is None]
            if bad: print(f"note: {p['n']} is missing {bad}; note hidden"); continue
            f = lambda z: re.sub(r"{(\w+)}", lambda x: f"${v[x.group(1)] + 1e-9:.1f}M", z)
            out[p["slug"]]["note"] = [f(t["h"]), [f(z) for z in t["p"].split(" || ")], t["d"]]
        if b["yr"] or b["first"]: groups.setdefault((b["yr"] or b["first"], "players"), []).append(q)
    _rank(groups, lambda q: q["s"])
    for v in out.values():
        q = v.pop("_q"); c = q.get("cls")
        if c: v["cls"] = c
    return out
