"""NBA apron room and exceptions, computed from data/nba/_apron.json so every page shows the same figures.

extra = apron salary minus tax payroll (JJNBA counts some money toward the aprons that the tax leaves out).
A trade exception that expires before July is from last season; a team over the first apron can't use those."""

SEASON_END = "2027-07-01"


def f2(v):
    return f"${v + 1e-9:.2f}M"


def apply(t, a, T, today):
    """Adds ax (apron extra), exc (display text), best ([kind, amount, player]) and tpeTop to a team."""
    t["ax"] = a["extra"]
    ap = t["tp"] + a["extra"]
    line = {"a1": T["a1"], "a2": T["a2"]}.get(t["hc"]["level"])
    room = line - ap if line else None
    items, blocked, tpes = [], 0.0, []  # tpes: [player, amount, expiry, usable, made last season]
    if a["mle"]:
        items.append(["mle", a["mle"][1], a["mle"][0]])
    if a["bae"]:
        items.append(["bae", a["bae"], ""])
    for name, amt, exp in a["tpe"]:
        if exp < today:
            continue
        old = exp < SEASON_END
        tpes.append([name, amt, exp, 0 if ap > T["a1"] and old else 1, 1 if old else 0])
        if ap > T["a1"] and old:
            blocked += amt
        else:
            items.append(["tpe", amt, name])
    items.sort(key=lambda x: -x[1])
    total = sum(x[1] for x in items)
    label = lambda x: {"mle": f"{x[2].lower()} mid-level", "bae": "bi-annual", "tpe": "trade exception" + (f" ({x[2]})" if x[2] else "")}[x[0]]
    if not items:
        s = "None to use" if blocked else "None left"
    elif len(items) == 1:
        s = f"{f2(total)} {label(items[0])}"
    else:
        s = f"{f2(total)} in {len(items)} exceptions; largest is the {f2(items[0][1])} {label(items[0])}"
    if blocked:
        s += f". Another {f2(blocked)} can't be used while they're over the first apron"
    if room is not None and total > room:
        s += f". The hard cap leaves {f2(room)} of room to use {'them' if len(items) > 1 else 'it'}"
    elif line is None and a["mle"] and a["mle"][0] == "Taxpayer" and a["mle"][1] > T["a2"] - ap > 0:
        s += f". Using the mid-level would hard-cap them at the second apron, {f2(T['a2'] - ap)} away"
    t["tpes"], t["mle"], t["bae"] = sorted(tpes, key=lambda x: -x[1]), a["mle"], a["bae"]
    t["exc"], t["best"] = s, (items[0] if items else None)
    top = [x for x in items if x[0] == "tpe"]
    t["tpeTop"] = top[0][1] if top else None
