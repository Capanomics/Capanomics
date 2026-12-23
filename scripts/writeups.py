"""Fill data/writeups.txt with live numbers and attach the result to each team as t["w"] = {h, p, d}.
A sentence whose value can't be found is dropped (and printed), so a write-up never shows a stale number."""
import html as H, os, re


def _m(v, d=1):
    return ("−$" if v < 0 else "$") + f"{abs(v):.{d}f}M"


def _ord(n):
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def _most(i, n):
    """i is 1-based from the top."""
    if i == 1:
        return "the most"
    if i > n / 2:
        j = n - i + 1
        return "the lowest" if j == 1 else f"the {_ord(j)}-lowest"
    return f"the {_ord(i)}-most"


def _tax(pay, T, rep):
    over, bill, i = pay - T["tax"], 0, 0
    base = [3, 3.25, 5.5, 6.75] if rep else [1, 1.25, 3.5, 4.75]
    while over > 1e-9:
        amt = min(over, T["bracket"])
        bill += amt * (base[i] if i < 4 else base[3] + .5 * (i - 3))
        over -= amt
        i += 1
    return bill


def attach(DATA, T, NFLP, root):
    path = os.path.join(root, "data", "writeups.txt")
    if not os.path.exists(path):
        return
    teams = {("nfl", t["id"]): t for t in DATA["nfl"]}
    teams.update({("nba", t["id"]): t for t in DATA["nba"]})
    rk = lambda lg, f: {t["id"]: i + 1 for i, t in enumerate(sorted(DATA[lg], key=lambda t: -f(t)))}
    rs, r27, rd, rp = rk("nfl", lambda t: t["space"]), rk("nfl", lambda t: t["eff27"]), rk("nfl", lambda t: t["dead"]), rk("nba", lambda t: t["tp"])
    con = {(p["tid"], p["n"]): p for p in NFLP}
    link = {("nfl", p["tid"], p["n"]): f"/nfl/player/{p['slug']}" for p in NFLP}
    link.update({("nba", p["tid"], p["n"]): f"/nba/player/{p['slug']}" for p in DATA["nbaPlayers"]})
    written = ""

    def nfl_val(t, k):
        tid = t["id"]
        if "|" not in k:
            v = {"space": t["space"], "dead": t["dead"], "dead27": t["dead27"], "eff27": t["eff27"], "s27": t["space27"]}
            if k in v:
                return _m(v[k])
            return {"n27": str(t["n27"]), "deadpct": f"{t['dead'] / t['adj'] * 100:.0f}%", "rankmost": _most(rs[tid], 32),
                    "rank27most": _most(r27[tid], 32), "drankmost": _most(rd[tid], 32)}[k]
        n, f = k.split("|")
        if f == "dead":
            v = [d[1] for d in t["deadList"] if d[0] == n]
            return _m(sum(v)) if v else None
        row = next((r for r in t["p"] if r[0] == n), None)
        p = con.get((tid, n))
        y26 = next((y for y in (p or {}).get("yrs", []) if y[0] == 2026), None)
        y = next((y for y in (p or {}).get("yrs", []) if y[0] == 2027), None)
        if f == "hit":
            v = row[1] if row else (y26[6] if y26 else None)
        elif f == "hit27":
            v = row[4] if row and row[4] is not None else (y[6] if y else None)
        elif f == "cut":
            v = y[8][0] if y and y[8] and y[2] is not None and y[8][0] > 1 else None
        elif f == "void":
            v = y[6] if y and y[2] is None and y[6] else None
        elif f == "rs":
            v = next((r[5] for r in DATA["nfl27"].get(tid, {}).get("rs", []) if r[0] == n), None)
            return f"${v:.0f}M" if v else None
        return _m(v) if v is not None else None

    def nba_val(t, k):
        pay = t["tp"]
        if "|" not in k:
            if k in ("a1room", "a2room"):
                v = T[k[:2]] - pay
                return _m(v, 1 if v >= 1 else 2) if v > 0 else None
            if k == "taxgap":
                v = abs(T["tax"] - pay)
                return _m(v, 1 if v >= 1 else 2)
            if k == "tax":
                v = _tax(pay, T, t.get("rep"))
                return _m(v) if v > 0 else None
            if k == "tool":
                mt = re.search(r"\$([\d.]+)M TPE", t.get("exc") or "")
                return f"${mt.group(1)}M" if mt else None
            return {"pay": _m(pay), "prankmost": _most(rp[t["id"]], 30), "c28": _m(sum(r[4] or 0 for r in t["p"])),
                    "c29": _m(sum(r[5] or 0 for r in t["p"])), "a1line": _m(T["a1"]), "taxline": _m(T["tax"]), "capline": _m(T["cap"])}[k]
        n, f = k.split("|")
        if f == "dead":
            v = [d[1] for d in t["dead"] if d[0] == n]
            return _m(sum(v)) if v else None
        row = next((r for r in t["p"] if r[0] == n), None)
        v = row and row[{"sal": 3, "sal28": 4}[f]]
        return _m(v) if v else None

    for line in open(path):
        line = line.strip()
        if line.startswith("WRITTEN "):
            written = line.split()[1]
        if not line.startswith(("nfl ", "nba ")):
            continue
        head, title, body = line.split(" | ", 2)
        lg, tid = head.split()
        t = teams[(lg, tid)]
        val = nfl_val if lg == "nfl" else nba_val
        names = {r[0] for r in t["p"]} | ({n for (i, n) in con if i == tid} if lg == "nfl" else set())
        keep = []
        for s in body.split(" || "):
            bad = [k for k in re.findall(r"\{([^}]+)\}", s) if val(t, k) is None] + [n for n in re.findall(r"\[\[(.+?)\]\]", s) if n not in names]
            if bad:
                print(f"  write-up {tid}: dropped a sentence, missing {bad}")
                continue
            s = H.escape(re.sub(r"\{([^}]+)\}", lambda mt: val(t, mt.group(1)), s), quote=False)
            # link only the first mention that has a page
            s = re.sub(r"\[\[(.+?)\]\]", lambda mt: (f'<a href="{link[(lg, tid, H.unescape(mt.group(1)))]}">{mt.group(1)}</a>'
                       if (lg, tid, H.unescape(mt.group(1))) in link else mt.group(1)), s)
            keep.append(s)
        if len(keep) >= 2:
            t["w"] = {"h": title, "p": " ".join(keep), "d": written}
