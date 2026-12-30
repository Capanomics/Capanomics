# NBA trade follow-up

Runs only after an NBA trade: the daily refresh sees a player on a new team (`scripts/trade_check.py`) and starts this. Updates the trade tracker and the draft picks together. One run = one push. Keep it lean: no screenshots, no research beyond this file.

## 1. Setup
Fresh clone, latest `main`. Read only this file and `data/nba/trades.json`. Run `python3 scripts/trade_check.py`. If it prints `NO TRADES`, stop and say so.

## 2. Confirm the trade
In Claude in Chrome, open `https://jjnba.com/` in a new tab and run TRADES from `scripts/picks_read.js`, with the date set to `asof` in `data/nba/trades.json`. A player who isn't listed there wasn't traded (he may have been waived and signed): leave him out. If none of them were traded, skip to step 5 with nothing to publish except `--done`.
Then read the matching deal on `https://www.nba.com/news/2026-27-nba-trade-tracker` for the official date, every team, every player and every pick. If NBA.com doesn't list it yet, stop: change nothing, don't run `--done`, and report it. The next daily refresh starts this again.

## 3. Trade tracker
A big deal that is agreed but not official goes under `pending` in `data/nba/trades.json` (same shape, plus `note`, and `pay` for a salary that changes with the trade, such as a trade kicker, with `was` for the salary before it; keep `was` when it moves to `trades`). Don't touch the team files until it's official. When NBA.com lists it: move it to the top of `trades`, delete it from `pending`, and update the team files (REFRESH.md 4), aprons and picks. If it falls apart, delete it.
Add the deal at the top of `trades` in `data/nba/trades.json`, in the same shape as the others: `date`, a plain `title` ("Nuggets trade Aaron Gordon to the Clippers"), and for each team `in` (players it got, spelled exactly as in `data/nba/<TEAM>.json`) and `other` (picks, swaps, cash, players' rights). Every player must already be on his new team in our files. If one was moved or waived since, put him in `other` as "Name (since waived)". Set `asof` to today.

## 4. Draft picks
On jjnba.com, run CHECK and compare the codes with `data/nba/_picks_hash.json`.
- For each team whose code changed, run ROWS and write `{"Team name": {"c": [firsts, seconds], "rows": [...]}}` to a file outside the repo, then `python3 scripts/import_picks.py --nba <file> --asof <today>`.
- No codes changed and the deal had no picks: use a file holding `{}` so only the date moves.
- No codes changed but the deal did include picks: JJNBA hasn't caught up. Publish the tracker, **don't run `--done`**, and say so in the report. The next daily refresh starts this again (then only step 4 is left: don't add the trade twice).
- A team that wasn't in the trade can change too: a swap it was part of, a pick the league took away as a penalty, or a correction. Import it and mention it.
- More than 10 teams changed, or the data looks different: keep the old picks and report it. Never guess a pick.

## 5. Publish
Run `python3 scripts/trade_check.py --done` (unless step 4 says not to), then `python3 scripts/build.py` and `python3 scripts/validate.py`, which must print `RESULT: PASS`. Commit as `Cap Mechanics Data Bot <noreply@capmechanics.com>`, message `Trade: <title>`, and push to `main` (never force-push; if `main` moved, start again from the latest). If validation fails, push to a branch `trade-held-YYYY-MM-DD` instead.
If nothing changed but the `--done` file, commit only that file; don't build.

## 6. Report
Short, for a phone: who went where, what it did to each team's payroll and tax, which picks moved, and one Reddit angle with a casual one-line title and the team subreddits.
