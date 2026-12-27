# Incentive Watch weekly update

Run on Tuesdays during the NFL season, after Monday night's game. Updates `data/nfl/incentives.json` and the draft pick files (step 4b), and nothing else in `data/`. One run = one push. Keep it lean: no page screenshots, no extra research.

## 1. Setup
Fresh clone of `Capanomics/Capanomics`, latest `main`. Read this file and `data/nfl/incentives.json` only.

## 2. Results (ESPN, in Claude in Chrome on the Mac)
Open `https://www.espn.com/nfl/scoreboard` in a new tab, then run in-page JavaScript (short calls, under 45 seconds, no polling):
- Games: `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=2026&seasontype=2&week=<N>`
- Box score: `https://site.api.espn.com/apis/site/v2/sports/football/nfl/summary?event=<gameId>`; stats are in `boxscore.players[].statistics[]` (names `rushing`, `receiving`, `passing`, `defensive`, `interceptions`, with `labels` and `athletes[].stats`).
Pull only teams with an open item, and only finals. **Skip any item whose `game` is already later than this week:** that game was counted in an earlier update, and adding it again would double it. ESPN spells some names differently (D.J. Wonnum is "DJ Wonnum"): if a player isn't found, match by last name before deciding he didn't play. Scrimmage yards = rushing + receiving. Total TDs = rushing + receiving + return.

If Chrome can't be reached, or a site asks for a sign-in, a permission nobody answers, or a human check: stop, change nothing, and report it. Never guess a stat.

## 3. Cross-check and new players (Spotrac, same tab)
Read `https://www.spotrac.com/nfl/contracts/incentives/_/year/2026` as page text. Each player lists current / target, then the amount.
- **Totals:** Spotrac's current number should match ours after step 2. If not, trust the ESPN season math, and list the mismatch in the report.
- **Amounts are running totals per category.** Next tier = amount shown minus what's already earned in that category. Example: Watson "1,188 / 1,200 ($1,150,000), $750,000 Earned" is a $400K tier.
- Lines marked ESCALATOR raise future salary: set `"esc": true`. They stay out of the bonus total.
- **Add** an item if it's a counting stat (not snaps, wins or awards), not yet earned, and either 80%+ of the target or 1 away. Set `"src": "Spotrac"`. Use the player's name and team exactly as in `data/nfl/<TEAM>.json`; skip him if he isn't there.
- Don't re-add Mack Hollins 47 receptions (sources disagree on whether he already earned it), and don't change Deebo Samuel's $500K amounts (OTC says $500K, Spotrac $250K).
- Also check `https://overthecap.com/2026-incentives-watch-week-<N>` if it's linked from OTC's recent posts. Where the two sources disagree on an amount, keep OTC's and note it.

## 4. Update the file
- **Earned:** remove from `items`, add to the front of `earned` as `{tid, n, amt, req}`, with `req` like "50 receptions: 4 catches vs Buffalo on Dec 27 took him to 53". If it was an escalator, add it to `earned` with `"esc": true`. The page labels it a future raise and leaves it out of the bonus totals.
- **Still open:** update `cur` and `note` (one short line on the last game), and set `game` to `Week <N+1>`.
- **Can't happen anymore** (out for the season, eliminated from a playoff condition): remove, and list it in the report. Playoff conditions need a news source saying the team clinched or was eliminated.
- Set `week`, `asof`, and the source dates.

## 4b. Draft picks (NBA and NFL)
Same Chrome tab. The JavaScript is in `scripts/picks_read.js`; run it as written, one block at a time.
1. **NBA:** open `https://jjnba.com/`, run START, wait about 40 seconds twice, then run CHECK. Compare each team's code with `data/nba/_picks_hash.json`. Same code = nothing changed.
2. For teams whose code changed, run ROWS with just those names and write `{"Team name": {"c": [firsts, seconds], "rows": [...]}}` to a file outside the repo. Then `python3 scripts/import_picks.py --nba <file> --asof <today>`. If nothing changed, use a file holding `{}` so only the date moves. A team that shows `null` didn't load: run START once more, and if it's still `null`, leave that team alone and report it.
3. **NFL:** open `https://www.tankathon.com/nfl/full-draft` and run NFL. Save the pick lines (not the `rounds` line) to a file, then `python3 scripts/import_picks.py --nfl <file> --rounds <the seven numbers from the rounds line> --asof <today>`. Each team's own pick must appear once per round or the script stops: then keep the old file and report it.
4. If more than 10 NBA teams changed at once, or a page looks different, keep the old files and report it. Don't guess a pick. If this step fails, still finish the incentives.
In the report, list which teams' picks changed and how.

## 5. Build and push
`python3 scripts/build.py`, then `python3 scripts/validate.py` must print `RESULT: PASS`. `grep -c 'class="inc"' public/nfl/incentives.html` must equal the number of open items; if it's 0, rebuild once. Commit as `Cap Mechanics Data Bot <noreply@capmechanics.com>`, message `Incentive Watch: Week <N> results`, and push to `main` (never force-push; if `main` moved, start again from the latest and reapply). If validation fails, push to a branch `incentives-held-YYYY-MM-DD` instead.

## 6. Report
Short message: who earned what, week and season totals, who's closest now, any mismatches or skips. Then the two best Reddit angles, each naming the team subreddit and a one-line title in Ian's casual style. Say "next chance", not wording that sounds like a one-game deadline: incentives are season totals.

## 7. When the season ends
The run after Week 18 (Tuesday, Jan 12, 2027) is the last one: mark every open stat item `missed`, except postseason conditions still alive. Then turn this scheduled task off, and say the end-of-season recap page is ready to build.
