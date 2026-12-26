# Cap Mechanics data refresh procedure

This is the procedure the scheduled refresh follows. A human can run it too.
Goal: keep `data/` current, publish only when `scripts/validate.py` passes.

## 0. Setup
- Repo: `Capanomics/Capanomics`, branch `main`. Pushing to `main` redeploys capmechanics.com on Vercel.
- Work in a fresh clone. Commit as `Cap Mechanics Data Bot <noreply@capmechanics.com>`.

## 1. Pick the mode
- **Full refresh** (re-read every team page): on Sundays, and every day during hot periods:
  NBA trade deadline week (Feb 4–12), NFL league-year start (Mar 9–20), NBA free agency (Jun 29–Jul 10).
- **Quick check** (default): read league summary pages, then refresh only teams that changed.

## 2. Reach the sources
WebFetch only opens URLs that appeared in a search result in the same session. Search first:
- NBA: WebSearch (standard, `allowed_domains: ["jjnba.com"]`) `jjnba.com NBA salary cap sheets payroll all 30 teams luxury tax` → this returns `https://jjnba.com/`, `/trade/`, `/cba/`, `/repeater/` and `/frozen-picks/` (the older query returned only team pages, so fetching `/trade/` raised an unanswered permission prompt). Fetch only URLs that appeared in a search result; if `/trade/` is missing, search again before fetching it. After one jjnba.com page is fetched, team pages like `https://jjnba.com/team/chicago-bulls/` open too.
- NFL: WebSearch `"overthecap.com/salary-cap-space"` → fetch the result URL (it may be `https://overthecap.com:443/salary-cap-space/`). Team pages `https://overthecap.com/salary-cap/<team-slug>` then open.
If a source can't be reached, do not guess: skip that league, note it in the summary, and still publish the other league if it passes.

## 3. League summaries (both modes)
**NBA payrolls** — fetch `https://jjnba.com/` with prompt:
> Output ONLY minified JSON, no prose: {"cap":salary_cap_M,"t":{"ATL":payroll_M,...}} with all 30 teams' 2026-27 payroll in $ millions with 2 decimals, keys = standard abbreviations ATL BOS BKN CHA CHI CLE DAL DEN DET GSW HOU IND LAC LAL MEM MIA MIL MIN NOP NYK OKC ORL PHI PHX POR SAC SAS TOR UTA WAS.

An NBA team "changed" if its payroll differs from `tp` in `data/nba/<TEAM>.json` by more than $0.05M.

**NBA aprons and hard caps** — fetch `https://jjnba.com/cba/`, then `https://jjnba.com/cba/hard-cap/` with prompt:
> Output ONLY minified JSON, no prose: {"ATL":[apron_salary_in_dollars,"a1|a2|none"],...} for all 30 teams, including the ones that aren't hard-capped (a1 = 1st Apron, a2 = 2nd Apron), keys = standard abbreviations.

Save it to a file and, **after** the changed NBA team files are written, run `python3 scripts/import_apron.py hardcap.json --asof <date>`. The aprons and hard caps are measured on apron salary, not the tax payroll; never work out apron or hard-cap room from `tp` by hand. The script never loosens a hard cap (it lasts the full league year).

**NBA exceptions** — only when an NBA payroll changed, or in full mode. Fetch `https://jjnba.com/cba/exceptions/` ({"ATL":[mid-level type,mid-level left in dollars,bi-annual left in dollars],...}, null if none) and `https://jjnba.com/cba/trade-exceptions/` ({"ATL":[["Player",dollars,"YYYY-MM-DD expiry"],...],...}), then run `python3 scripts/import_apron.py hardcap.json exceptions.json tpes.json --asof <date>`. If either can't be read, skip this and keep the old ones. The site writes the exception text itself (`scripts/exceptions.py`); don't copy JJNBA's "usable" totals, which use different rules.

**NFL cap space** — fetch the Over The Cap cap-space page with prompt:
> Output ONLY minified JSON, no prose: {"y26":{"Team":[cap_space,effective_space,players,active_cap,dead_money],...},"y27":{"Team":[cap_space,effective_space,players,active_cap,dead_money],...}} for all 32 teams in the 2026 table (Base Salary Cap $301,200,000) and the 2027 table (the next table after it). Team keys = team nickname as shown (e.g. "Titans"). Money in $ millions with 3 decimals; negatives (shown in parentheses) as negative numbers.

Map nicknames to IDs (ARI Cardinals, ATL Falcons, BAL Ravens, BUF Bills, CAR Panthers, CHI Bears, CIN Bengals, CLE Browns, DAL Cowboys, DEN Broncos, DET Lions, GB Packers, HOU Texans, IND Colts, JAX Jaguars, KC Chiefs, LV Raiders, LAC Chargers, LAR Rams, MIA Dolphins, MIN Vikings, NE Patriots, NO Saints, NYG Giants, NYJ Jets, PHI Eagles, PIT Steelers, SF 49ers, SEA Seahawks, TB Buccaneers, TEN Titans, WAS Commanders).
An NFL team "changed" if, versus the current `data/nfl/_league.json`, active cap moved more than $2M or dead money moved more than $0.5M. Compare **before** overwriting `_league.json`, then write the new values (keys: space, eff, n, active, dead, space27, eff27, n27, active27, dead27).

## 4. Team pages (changed teams in quick mode; all teams in full mode)
**NBA** — `https://jjnba.com/team/<slug>/` (slugs: atlanta-hawks, boston-celtics, brooklyn-nets, charlotte-hornets, chicago-bulls, cleveland-cavaliers, dallas-mavericks, denver-nuggets, detroit-pistons, golden-state-warriors, houston-rockets, indiana-pacers, los-angeles-clippers, los-angeles-lakers, memphis-grizzlies, miami-heat, milwaukee-bucks, minnesota-timberwolves, new-orleans-pelicans, new-york-knicks, oklahoma-city-thunder, orlando-magic, philadelphia-76ers, phoenix-suns, portland-trail-blazers, sacramento-kings, san-antonio-spurs, toronto-raptors, utah-jazz, washington-wizards). Prompt:
> Output ONLY one line of minified JSON, no prose, no code fence: {"tp":TAX_PAYROLL_M,"p":[[name,pos,age,s2627,s2728,s2829,s2930,s3031],...],"tw":[two-way player names],"dead":[[name,amount_M]],"fa":{"Player Name":"UFA or RFA"},"kick":{"Player Name":PERCENT}}. fa: for each non-two-way player whose row shows a "UFA / $X" or "RFA / $X" cell, just UFA or RFA. kick: only players whose Notes show a trade kicker. Salaries in $ millions with 2 decimals. For future seasons use the number only if the player is under contract; use null if the cell is UFA/RFA/cap hold or blank. Skip the separate cap-hold table entirely. Two-way players go only in "tw".

Write it to `data/nba/<TEAM>.json` unchanged, except: if `fa` or `kick` comes back missing or empty but the existing file has entries, keep the existing ones for players still on the roster (this extraction sometimes skips them). Player pages (`/nba/player/<slug>`) are generated from these files by the build; nothing else to do for them.

**NFL** — `https://overthecap.com/salary-cap/<slug>` (slugs: arizona-cardinals, atlanta-falcons, baltimore-ravens, buffalo-bills, carolina-panthers, chicago-bears, cincinnati-bengals, cleveland-browns, dallas-cowboys, denver-broncos, detroit-lions, green-bay-packers, houston-texans, indianapolis-colts, jacksonville-jaguars, kansas-city-chiefs, las-vegas-raiders, los-angeles-chargers, los-angeles-rams, miami-dolphins, minnesota-vikings, new-england-patriots, new-orleans-saints, new-york-giants, new-york-jets, philadelphia-eagles, pittsburgh-steelers, san-francisco-49ers, seattle-seahawks, tampa-bay-buccaneers, tennessee-titans, washington-commanders). Prompt:
> Extract this page's salary data as one line of minified JSON in this shape: {"p":[[name,cap26,base26,bonus26,cap27,status],...],"dead":[[name,amt],...],"t":{"off":X,"def":X,"st":X,"ps":X,"ir":X}}. p = the 25 largest 2026 cap numbers in the first active roster table (status "A"), plus every IR/PUP/NFI player at $2.5M+ (status "IR"/"PUP"/"NFI", base/bonus null if not shown). bonus26 = prorated signing + option bonus. cap27 = that player's 2027 cap number, or null. dead = every 2026 dead money entry. t = 2026 Offense/Defense/Special Teams/Practice Squad/IR totals. $M, 2 decimals. Return only the JSON.

Long pages can get cut off before the 2027 table, leaving every `cap27` null. If **all** `cap27` values come back null but the existing file had some, copy each player's old `cap27` by name. If the existing file has `"no27": true`, keep that flag unless the 2027 pass (pass 3) read the 2027 table, in which case drop it.

**OTC pages are longer than one fetch.** Team pages run ~95–115k characters; WebFetch returns only the first ~40k as verbatim text and replaces the rest with a model-written summary, which has mixed 2027 figures into 2026. So read each NFL team page in two passes and never take the active roster from the summary:
1. **Active roster pass** (verbatim only). Prompt:
   > Using ONLY text you can read verbatim (not a model summary), output one line of minified JSON: {"hdr_space":2026_cap_space_in_page_header_M,"p":[[name,cap26,base26,bonus26,null,"A"],...],"t":{"off":X,"def":X,"st":X}}. p = EVERY row of the first (2026) Active Roster table (normally 50–55 players), largest cap number first. bonus26 = Signing + Option prorated columns. $M, 2 decimals.
2. **Lower sections pass** (narrow prompt; these come from the summary). Prompt:
   > 2026 season only, figures exactly as printed. Output one line of minified JSON: {"dead":[[name,amt],...],"dead_total":X,"ir":[[name,cap26,status],...],"ir_total":X,"ps_total":X}. dead = every Dead Money row plus the printed table total. ir = every Injured Reserve/PUP/NFI player with status "IR"/"PUP"/"NFI", plus the printed Injured Reserve total. $M, 2 decimals.

3. **2027 pass** (only if some active players have no `cap27` in the existing file, e.g. newly added depth players). Fetch the same team page again with `offset` 40000 (then 80000 if needed) and, using only verbatim text, read the **2027** Active Roster table: output {"p27":[[name,cap27],...]}. A player not listed there has no 2027 contract (cap27 null).

Build the file from all passes: `p` = active rows (cap27 copied from the existing file by name, ignoring punctuation such as "DK"/"D.K.", else from pass 3) + IR/PUP/NFI rows at $2.5M+ (base/bonus null); `dead` = **every** dead-money entry, largest first (the site lists them all); `t` = off/def/st from pass 1, ps/ir from pass 2.

**Cross-check before writing:** the pass-2 `dead_total` should match that team's dead money in the cap-space table (step 3) within $0.1M, and the IR rows should sum to `ir_total`. If a team page matches **yesterday's** dead money instead, OTC's team page hasn't caught up with its league table yet: write it anyway and note it in the report (it usually corrects on the next run). If it matches neither, or pass 1 can't be read verbatim, keep that team's existing file and list it in the report. If more than 3 changed teams fail this way, treat it as a broken source layout (section 6).

**Dead-money backfill (every mode, including quick check).** After step 3, for each NFL team where the `dead` entries in `data/nfl/<TEAM>.json` sum to more than $0.5M below `dead` in `_league.json`, run **pass 2 only** for that team, largest shortfall first, every such team in the same run. **Skip a team whose file has `dead_src` within $0.1M of its current `dead` in `_league.json`**: its list was already filled against that total, and Over The Cap doesn't itemize the smallest charges, so re-reading it won't close the gap. Replace only the file's `dead` list, and only if the new rows sum to no more than `dead_total` + $0.1M and to more than the existing rows; otherwise leave the list alone. Either way, set the file's `dead_src` to that team's current `_league.json` `dead`, so the team is retried only after its total changes. Keep `p` and `t` untouched in this step. The site shows any remaining gap as "Not itemized yet", so a partial list is fine. Mention in the report how many teams were backfilled and how many still have gaps.

## 4a. NFL committed money by year (full mode, all teams; quick mode, changed teams)
From each team page fetched in section 4, also record every season table on the page (2026 through 2030): its **Total Cap Liabilities** and the roster count. Use a narrow verbatim prompt such as: "For each season table on this page in order (2026, 2027, 2028, 2029, 2030), output verbatim the Total Cap Liabilities figure and the number of players counted." Fetch again with a later `offset` if the answer is cut off. Write `data/nfl/_future.json` → `teams.<TEAM>` = {"2026":[liab_in_$M_3dp, players], ...}; leave a team's existing entry alone if its page can't be read. Check: the 2026 figure should be within $1M of active + dead in `_league.json`, and the 2028 figure should match the 2028 table on the cap-space page when present. Update `asof`. When a new league year starts, the page's seasons shift forward; record whatever seasons it shows.

## 4b. NBA career earnings backfill (every run, any mode)
**Required in every run, including quick checks with no roster changes.** Do it after section 4 and before section 5, and always state the count in the report ("Careers: +N, M remaining"), even if N is 0 and why.
`data/nba/_careers.json` maps `"Player Name|TEAM"` (name and team exactly as in `data/nba/<TEAM>.json`) to `{"e": career NBA earnings in $M through 2025-26, "thru": "2025-26", "src": page URL, "asof": date}`. Player pages show a Career earnings section only for players with an entry.

**Parked players.** `data/nba/_careers_parked.json` maps `"Player Name|TEAM"` to `{"why", "last_line": latest year his page gives a salary for, "parked": date, "last_try": date}`. These are players whose Basketball-Reference page has no 2026 salary line (the page stops at 2024 or earlier). Spotrac and HoopsHype can't be fetched, so there is no other source. Rules:
- The regular batch **skips parked players**, so it reaches new ones.
- **Park a player** after his second run in a row skipped for "no 2026 figure" (track the first miss in the report; on the second, add him with `parked` and `last_try` = today). Don't park someone skipped for another reason (cut-off fetch, wrong player).
- **Retry parked players only on the first Sunday of each month** (and during the July season rollover), in addition to the regular 30: try every parked player whose `last_try` is 25+ days old. On every other run, including other Sundays, don't fetch parked players at all (Basketball-Reference adds a season's salary line about once a year, so weekly retries almost never succeed). On success, add the `_careers.json` entry and remove him from the parked file; otherwise set `last_try` to today.
- If a parked player changes team, move his parked entry to the new `"Name|TEAM"` key.
- Report as "Careers: +N, M remaining (P parked)".

Each run, take up to **30** players with a 2026-27 salary, no entry, and not parked, highest 2026-27 salary first. For each:
1. WebSearch (allowed domain `basketball-reference.com`, standard mode): `<Player Name> basketball-reference has made at least playing professional basketball`. This finds his main page (`/players/<x>/<id>.html`, title "<Name> Stats, Height, Weight…") and allows fetching it. In scheduled runs the search usually returns **titles and links only, no snippet text**, so don't expect the figure there.
2. WebFetch that page and ask for two figures, worded plainly (e.g. "What career earnings figure does this page state, in the 'has made at least $X playing professional basketball' line, and what does it say he made in 2026?"). If the answer is cut off, fetch again with `offset` 100000. Record `e` = X in $M (2 decimals) **only if** the page also gives a 2026 figure ("made $Y in 2026", i.e. 2025-26 is included) and Y matches his 2025-26 salary as far as you know. If the 2026 figure is missing, or the page is clearly a different player, skip him this run.
3. Rookies drafted in 2026 have no earnings before this season: record `e: 0`.
Never change existing entries except at the season rollover (section 6). Note in the report how many were added and how many remain.

## 4c. NFL player contracts (every run, any mode)
Player pages exist for teams that have a file in `data/nfl/players/` (currently: see that folder). Each file maps the player's name **exactly as in `data/nfl/<TEAM>.json` `p`** to his contract from his Over The Cap player page:

`{"url": OTC player URL, "pos": "LB", "acc": accrued seasons, "hdr": "Extension, signed 2026", "tv": total value $M, "apy": $M, "fg": fully guaranteed $M, "fa": "2030 Void" (free agency text as shown), "car": career earnings $M, "pot": potential earnings $M, "yrs": [[year, age, base $M or null if Void, prorated signing bonus $M, other bonuses $M (sum of roster/per-game/workout/other columns, plus any prorated option bonus for that year so the year still adds up to the cap number; never the option bonus payment itself, which is cash, not cap; null if Void), guaranteed salary $M or null, cap number $M, [dead: cut pre-6/1, cut post-6/1, trade pre-6/1, trade post-6/1], [cap savings in the same order, negative = costs room]], ...], "hist": [[team, type, year signed, years, total $M, APY $M, guarantees $M], ... oldest first], "cash": {"2026": $M, "2027": $M, ...}, "p26": $M}` — all money in $M with 3 decimals.
- `cash`: money actually paid each league year of the current contract. 2026 = the "2026 Cash Payout" line (same as the 2026 "Cash Paid" in Season History); 2027 onward = the "Cash Due" row of the Cash Flows table. Leave out years the page doesn't show; omit `cash` entirely if the page has neither.
- `p26`: `p`'s 2026 cap hit at the time this entry was written (see the tolerance rule in step 3).

Each daily run, for teams with a players file, take up to **60** players (largest 2026 cap hit first) that either have no entry, or whose `p` 2026 cap hit has changed since the entry was written (differs from the entry's `p26`, or from its 2026 cap number when `p26` is missing, by more than $0.05M). After those, **you must** use all remaining slots (still within 60) to re-fetch existing entries that have no `cash`, largest 2026 cap hit first, keeping every other field and only adding `cash` and `p26`. This cash backfill is required every run until no entry lacks `cash`; report how many were added and how many still lack it. In `cash`, a year OTC shows as negative (in parentheses) is stored as null: a player is never paid negative cash, and validate.py fails on negative values. For each:
1. WebSearch (allowed domain `overthecap.com`): `overthecap <Player Name> contract details salary cap charges`, to find and allow `https://overthecap.com/player/<slug>/<id>`. **Always run this search for every player, one search per player, before fetching his page; never fetch a player URL taken from a team page or built by hand.** Scheduled runs are unattended: a URL that didn't appear in a search result raises a permission prompt nobody answers, and after that every later fetch in the run is refused.
2. WebFetch the player page with a plainly worded request for: the current contract header, contract value, APY, fully guaranteed money, accrued seasons, free agency; the current contract table one line per year (Year, Age, Base, Prorated Signing Bonus, each other bonus column, Guaranteed Salary, Cap Number, then the two "Dead Money & Cap Savings" cells of six values each); the contract history; and career earnings / potential earnings. The first four of each six-value cell are cut pre-6/1, cut post-6/1, trade pre-6/1, trade post-6/1 (dead money cell first, cap savings cell second); ignore the last two.
3. Check before writing: the entry's 2026 cap number must match `p`'s 2026 cap hit within $0.05M. **Tolerance:** if it differs by more than $0.05M but no more than $0.25M, write the entry anyway as OTC shows it (OTC's player page is the more detailed source), set `p26` to `p`'s value, and list the player under "small cap differences" in the report with both numbers. A difference over $0.25M is still a skip. In addition, for each non-void year, if the cap number exceeds base + prorated + other by more than $0.05M, OTC's table is leaving out a charge (usually an unshown restructure or a per-game roster bonus). **Don't skip the player:** keep OTC's cap number as the cap hit, add the gap to `other` for that year so the columns add up, and list him under "components short" in the report with the gap per year. Skip only if the gap is over $15M in any year (that points to a misread page). The cap number **can be lower** than that sum (veteran salary benefit on 1-year minimum deals, or not-likely-to-be-earned bonuses that don't count on the cap); that's fine, store the values as shown. If a check fails, skip that player this run and note it.
**Parked NFL players.** `data/nfl/_players_parked.json` maps `"Player Name|TEAM"` to `{"why": short reason, "p26": that player's 2026 cap hit in `p` when parked, "parked": date, "last_try": date}`. A player who is skipped (checks fail, or no OTC page in search after the reworded search) and has no entry gets parked on that skip. The daily selection of up to 60 **leaves parked players out**, except: retry a parked player when his `p` 2026 cap hit has changed from the parked `p26` by more than $0.05M (his contract changed), and on the **first Sunday of each month** retry every parked player whose `last_try` is 25+ days old. On success, write the entry and remove him from the parked file; otherwise update `last_try` (and `p26`). Remove parked players no longer in that team's `p`; if one changes team, move his key. Don't park a player skipped because a fetch was refused or cut off. Report as "NFL players: … P parked".
Remove entries for players no longer in that team's `p`. Report "NFL players: +N updated, M remaining, cash added to K, skipped …".
If WebSearch doesn't surface a player's OTC page, try one reworded search (e.g. `<Player Name> overthecap.com player <team>`); if that also misses, skip him this run and list him under "no OTC page in search". Do not fetch the team page's link for him. If any fetch is refused with a permission error, stop fetching player pages for the rest of the run, keep what is already done, and say so in the report.

**Team cash (`data/nfl/_cash.json`), full mode only:** WebFetch `https://overthecap.com/cash-spending` asking for every season tab (2026 to 2029) as `year,team,active cash,total cash`. The page has no year headings; tabs come in order. Check each year: total cash ÷ cash-to-cap ratio should be within $1M of that team's cap liabilities in `_future.json`. Store `{"asof","src","teams":{"KC":{"2026":[active $M, total $M], ...}}}`. If the check fails for a year, keep that year's old values and note it.

**Browser read (by hand, in a session with Ian's Chrome).** OTC's live pages opened in Chrome are current, unlike WebFetch's copies, which caused most of the "stale" skips. Read the pages with `scripts/otc_read.js`, about one per second, save `{"TEAM|Name": record}` and import with `scripts/import_otc.py` (it applies step 3's checks). Watch for two-part bonus headers (e.g. "Roster Bonus: Regular / Per Game"): both parts count in `other`.

**Players who share a name** (e.g. Justin Jefferson, MIN and CLE): `explain.py` gives the bigger cap hit the plain address and adds the team to the others (`/nfl/player/justin-jefferson-cle`). Two entries with the same OTC `url` on two teams are one player: keep him only on his current team.

**Rollout to new teams (one-time batch jobs, Dec 2026).** Teams without a players file get one in this order (first = highest search demand): KC, DEN, DET, IND, DAL, PHI, SF, GB, BUF, CHI, PIT, NYG, NYJ, NE, BAL, CIN, LAR, LAC, LV, SEA, MIN, WAS, TB, ATL, NO, CLE, HOU, JAX, TEN, CAR, ARI. A batch job takes the next teams in that list that have **no file** (a team with a file counts as onboarded even if some players were skipped; the daily run retries those), fills every player in `p` (active roster and IR rows) with the steps above, and publishes after **each** team (build, validate, commit, push) so progress is never lost. Player pages, sitemap entries, search and team-page links appear automatically once a team's file exists. The daily run does not start new teams; it only keeps existing files current.

## 5. Build, check, publish
```
python3 scripts/build.py      # data/ -> data.json -> public/ (one page per team)
                              # renders every page in headless Chromium (~1 min); expect "prerender: 558 of 558 pages rendered".
                              # If it says "skipped" or many pages "kept their summaries", the site still works (crawlers just see less): note it in the report.
                              # Commit data/_lastmod.json and public/assets/ along with the rest.
python3 scripts/validate.py   # exit 0 = PASS
```
Set `data/meta.json` `asof` to today's date (America/New_York) before building.
- **PASS**: commit `data/` and `public/` (all generated pages, sitemap.xml, robots.txt) with message `Data refresh YYYY-MM-DD: <short summary>` and push to `main`.
- **FAIL**: do not push to `main`. Push the work to a branch `data-held-YYYY-MM-DD` instead, and report which checks failed.

## 6. Stop and ask a human when
- **Season rollover (July):** besides new caps, every `_careers.json` entry needs the finished season's salary added to `e` and `thru` advanced. Do this as part of the human-reviewed season change, not in a routine run.
- The NBA salary cap on JJNBA is no longer $164.96M (new season: constants in `src/app.html` need updating), or the OTC 2026 base cap is no longer $301.2M.
- A source changed its layout and the JSON can't be extracted.
- Validation fails two days in a row.

## 7. Report
End with a short summary: mode, teams refreshed, notable changes (e.g. a team crossing the tax line or an apron, a big release creating dead money), and PASS/FAIL. Notable changes are content ideas.

**Also save the report in the repo** so later sessions can read it: write it to `reports/YYYY-MM-DD.md` (append a `## <time> run` section if the file already exists), and include it in the same commit and push as the data, whether that goes to main or to a `data-held-*` branch. Include: mode, teams refreshed, careers added/remaining, dead-money backfill counts, anything skipped and why, any step that failed with its exact error, and PASS/FAIL.


## Player bios and notes
- **Bios** (`data/nfl/_bio.json`, `data/nba/_bio.json`): on full (Sunday) runs, if any NFL player on the site has no bio, download the nflverse players file and run `python3 scripts/import_bio.py nfl players.csv` (commands are at the top of that script). NBA bios need Chrome, so just list any NBA player without one in the report.
- **Notes** (`data/nfl/_notes.json`, keyed by Over The Cap ID, and `data/nba/_notes.json`, keyed by name) are written by hand. Dollar figures fill in from live data. A note hides itself when the player changes teams or signs a new contract, and the build prints `note: …`. Put those lines in the report; don't rewrite notes in the daily run.
