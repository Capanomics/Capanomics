#!/usr/bin/env python3
"""Write data/nba/_picks.json and data/nfl/_picks.json from raw page reads.

  python3 scripts/import_picks.py --nba raw.json --asof YYYY-MM-DD   # JJNBA team pages, Draft Picks tab: {"Team name": {"c": [firsts, seconds], "rows": ["2027~Round 1~Own~Yes", ...]}}
  python3 scripts/import_picks.py --nfl raw.txt  --asof YYYY-MM-DD   # Tankathon full draft order: "1mia 4nyj<ind ..." (overall number, owner, <original team)

NBA rows become [year, round, text, can be traded 1/0 (2 = JJNBA doesn't say), unlikely to convey 1/0]; NFL rows [year, round, original team, compensatory 1/0].
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
NBA = dict(hawks="ATL", celtics="BOS", nets="BKN", hornets="CHA", bulls="CHI", cavaliers="CLE", mavericks="DAL", nuggets="DEN", pistons="DET", warriors="GSW", rockets="HOU",
           pacers="IND", clippers="LAC", lakers="LAL", grizzlies="MEM", heat="MIA", bucks="MIL", timberwolves="MIN", pelicans="NOP", knicks="NYK", thunder="OKC", magic="ORL",
           suns="PHX", blazers="POR", kings="SAC", spurs="SAS", raptors="TOR", jazz="UTA", wizards="WAS")
NBA["76ers"] = "PHI"


def clean(s):
    """JJNBA's shorthand in plainer words."""
    s = re.sub(r"\bPHO\b", "PHX", s)
    s = re.sub(r"\b([A-Z]{3})(\d)", r"\1 \2", s)
    s = re.sub(r"\btop[ -](\d)", r"top-\1", s, flags=re.I)
    for a, b in ((r"(second|2nd) favorable of", "second-best of"), (r"third favorable of", "third-best of"), (r"(lesser|less favorable|least favorable|less) of", "worse of"),
                 (r"(most )?favorable of", "better of"), (r"encumbered to", "owed to"), (r"encumbered", "owed to another team"), (r"\bown\b", "own"), (r"\b(un)?protected\b", lambda m: m.group(0).lower()),
                 (r"\bfrozen\b", "frozen"), (r"\(protected \((\d+-\d+)\)?", r"(protected \1)"), (r"\bif\b", "if")):
        s = re.sub(a, b, s, flags=re.I)
    s = re.sub(r"\s*/\s*", " / ", s)
    s = re.sub(r"^([A-Z]{3})( \(|$)", r"From \1\2", s)
    return s[0].upper() + s[1:]


def js_hash(s):
    """Same hash as CHECK in picks_read.js."""
    x = 5381
    for c in s: x = ((x * 33) ^ ord(c)) & 0xFFFFFFFF
    d = "0123456789abcdefghijklmnopqrstuvwxyz"; o = ""
    while x: o = d[x % 36] + o; x //= 36
    return o or "0"


def main():
    a = sys.argv; asof = a[a.index("--asof") + 1]
    if "--nba" in a:
        raw = json.load(open(a[a.index("--nba") + 1])); out = {}
        for name, d in raw.items():
            t = NBA[name.split()[-1].lower()]; rows = []
            for r in d["rows"]:
                y, rd, txt, ok = (r.split("~") + ["?"])[:4]
                if ok == "?": print("note: JJNBA lists no trade status:", name, r)
                rows.append([int(y), int(rd[-1]), clean(txt), 2 if ok == "?" else int(ok.startswith("Yes")), int("fake" in ok.lower())])
            assert [sum(x[1] == k for x in rows) for k in (1, 2)] == d["c"], (name, d["c"])
            out[t] = rows
        pf, hf = (os.path.join(ROOT, "data", "nba", f) for f in ("_picks.json", "_picks_hash.json"))
        hashes = json.load(open(hf)) if os.path.exists(hf) else {}
        for name, d in raw.items(): hashes[name] = js_hash("|".join(d["rows"]))
        if len(out) < 30:  # weekly check: only the teams that changed
            out = {**json.load(open(pf))["teams"], **out}
        assert len(out) == 30, len(out)
        json.dump(hashes, open(hf, "w"), indent=0)
        json.dump({"asof": asof, "src": "https://jjnba.com/", "teams": out}, open(os.path.join(ROOT, "data", "nba", "_picks.json"), "w"), ensure_ascii=False, indent=0)
        print("nba", sum(map(len, out.values())), "picks")
    if "--nfl" in a:
        fix = lambda s: s.upper().replace("WSH", "WAS")
        S = [1, 33, 65]; P = [(int(n), fix(o), fix(f or o)) for n, o, f in re.findall(r"(\d+)([a-z]+)(?:<([a-z]+))?", open(a[a.index("--nfl") + 1]).read())]
        starts = [int(x) for x in a[a.index("--rounds") + 1].split(",")] if "--rounds" in a else [1, 33, 65, 101, 138, 181, 222]
        out = {}
        for r in range(1, 8):
            x = [p for p in P if p[0] >= starts[r - 1] and (r == 7 or p[0] < starts[r])]
            assert len({p[2] for p in x[:32]}) == 32, f"round {r}: each team's own pick must appear once"
            for i, (n, o, f) in enumerate(x): out.setdefault(o, []).append([2027, r, f, int(i >= 32)])
        for t in {p[2] for p in P}: out.setdefault(t, [])
        assert len(out) == 32, len(out)
        json.dump({"asof": asof, "src": "https://www.tankathon.com/nfl/full-draft", "teams": out}, open(os.path.join(ROOT, "data", "nfl", "_picks.json"), "w"), indent=0)
        print("nfl", sum(map(len, out.values())), "picks")


main()
