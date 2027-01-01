# Cap Mechanics: project notes (handoff for new chats)

Read this with CLAUDE.md before starting work. Last updated 2026-12-15.

## Owner and preferences
- Owner: Ian Méndez (About page byline). Often on his phone; his MacBook (Chrome, signed in to Google/Vercel/Namecheap) is only sometimes on.
- Token- and cost-conscious: keep runs lean, push to main as few times as possible, start new chats for new tasks.
- Design: keep Hanken Grotesk, "Follow the money.", the trade-deadline countdown squares, team-colored NFL league chart, the cap-line logo. Clean, phone-first, nothing that looks "AI". Ship big changes on a preview branch first (`https://capanomics-git-<branch>-capanomics.vercel.app/`) and merge only when he says "ship it".
- Never send passwords in chat; he signs in and approves OAuth, terms and account settings himself.

## Accounts and IDs
- Domain capmechanics.com at Namecheap (contact email verified 2026-12-12 after a WHOIS-verification outage). capanomics.com 301s to it.
- Vercel Hobby (free) team "capanomics", project "capanomics". Limit to watch: Deployment Storage 10 GB (each deploy ~90 MB). Every push to any branch = one deployment. Second limit: 1M CDN requests per rolling 30 days (755K on Dec 31). About 80% of them are Microsoft Edge on Windows asking for /favicon.ico without opening the site (since ~Dec 21; source unknown). Icons are cached 30 days in vercel.json since Dec 31. Vercel firewall rule "Block Edge favicon requests without Capmechanics referer" (Deny) added Dec 31 with Ian's OK; denied requests don't count. If Bing/MSN visits drop (was 25 a week), turn it off under Firewall > Rules. Check at vercel.com/capanomics/~/usage.
- GA4: property a420151985p569371039, measurement ID G-S9N0JPRNW7 (live since 2026-12-11).
- Email (Jan 1, 2027): hello@capmechanics.com forwards to Ian's Gmail (Namecheap, free); a daily task reads mail sent to it. Weekly email runs on Kit (app.kit.com, form 10430255 "Weekly cap email", confirm-by-email on, Kit's mailing address, sender Cap Mechanics). Kit's 4 DNS records are in Namecheap. Signup box = mailBox() in src/app.html, on Incentive Watch and the free agent pages.
- Search Console: sc-domain:capmechanics.com. Bing Webmaster Tools imported from it. Bing on Dec 29: 1K impressions, 11 clicks, 1.7K AI citations (Copilot and partners) across 137 pages, all rising since Dec 20; mostly "<player> contract" searches. Reports: bing.com/webmasters/searchperf and /aiperformance. IndexNow (Dec 31): .github/workflows/indexnow.yml sends pages whose content changed (data/_lastmod.json) to Bing after each deploy; key file is written by build.py. Results are in the repo's Actions tab. The inspect URL 404s; use the top search box for URL inspection.
- SEO/GEO audit doc (Claude Doc): https://claude.ai/artifact/E4m64gMVDEije7ERubFfLM

## Scheduled tasks
- Tasks tied to Ian's Mac can't reach GitHub (no add_repo tool, found Dec 28), so anything that needs both Chrome and the repo runs from Ian's main Cap Mechanics chat. Incentive Watch: messages wake that chat Dec 29, Jan 5 and Jan 12 at 7:50 AM ET (`INCENTIVES.md`); the old weekly task is off. NBA trades: the daily refresh reports them and Ian says "update the trade" (`TRADES.md`); the old follow-up task is off.
- "Cap Mechanics: Reddit drafts": every day 7:12 AM ET, runs in the cloud (no Mac needed), follows `REDDIT.md`, logs to `REDDIT_LOG.md`. Drafts only; Ian posts.
- "Cap Mechanics: Google indexing requests": Dec 29-31, 8:41 AM ET, Sonnet, Chrome only (page list is in its prompt), then turns itself off. See `INDEXING.md`.
- 2026-12-14: both tasks switched to Sonnet (cost); paused, then turned back on by Ian the same morning. That morning's runs failed because GitHub had come unlinked (fixed by relinking at claude.ai connectors) and because the rollout fetched OTC player URLs taken from team pages, which raised an unanswered permission prompt; REFRESH 4c now requires a search before every player fetch.
- Rollout end rule (12/14): it counts only teams with NO players file, so it turns itself off after the last new team (ARI) and writes a "rollout complete" report listing every team's missing players. Those are for Ian to handle by hand; the daily refresh keeps retrying them meanwhile.
- "Cap Mechanics daily data refresh" (trig_01LkDQzEsuzPhorxH1g1nL78): 6:33 ET daily; full refresh Sundays. Follows REFRESH.md, writes reports/YYYY-MM-DD.md.
- "Cap Mechanics: NFL player pages rollout" (trig_014rsDsGkL2Qcg9dBEa8oc8K): 1:17 and 13:17 ET, 2 teams per run, one push per run; turns itself off when all 32 teams are done (22 done on 12/14).
- "Cap Mechanics: morning analytics summary" (trig_01FUJ9AXjoysJSTtXwUNggnd): turned OFF 12/13 to save tokens. It reads GA/Search Console through Chrome on the MacBook.

## Recently shipped (Dec 2026)
- Redesign (phone header with search and menu sheets, quiet labels, team-color charts, contract money bar, tax-line NBA board) + cleanup pass.
- NFL cash due: team cash by season (data/nfl/_cash.json, from OTC /cash-spending) and per-player `cash` in data/nfl/players/*.json, filled by REFRESH 4c (up to 60 players/day, biggest first).
- REFRESH 4c tolerances: cap differences up to $0.25M accepted and flagged; OTC tables whose components fall short of the cap hit are stored with the gap in `other` and flagged.

## Open items
- NBA careers: 107 players parked (89 as of 12/14, +18 on 12/15) (Basketball-Reference has no 2025-26 salary line). As of 12/14 they are retried only on the first Sunday of each month. Ian wants another way to get their correct figures later (36 of them stop at 2024-25, one season behind).

- NFL players that fail 4c checks are parked in data/nfl/_players_parked.json (file first created 12/15: Bolton, McMillian, Bresee). 12/15's daily run retried only 6 of 33 outstanding players and skipped the cash backfill (~1,040 entries lack `cash`); Byron Murphy MIN is blocked by the duplicate-slug issue (needs site code). Earlier note: (from 12/14): retried monthly or when their cap hit changes. That file is Ian's list for manual fixes.

## Ideas and roadmap
See ROADMAP.md (running list started 12/15: trades tracker, player-page detail, methodology + CBA citations, Incentive Watch, data fixes). Keep it current when Ian adds or reorders ideas.

## Dec 24, 2026: one source for aprons, hard caps and exceptions
- Aprons and hard caps are measured on JJNBA's **apron salary**, not the tax payroll (up to $6.6M apart). `data/nba/_apron.json` holds it, `scripts/import_apron.py` saves it, `scripts/exceptions.py` writes the exception text. In the app use `apSal(t)`; in Python `t["tp"] + t["ax"]`.
- JJNBA's "usable" exception totals use other rules (they printed $0 for the Bulls), so we don't copy them.
- "Biggest cap hit" counts injured players everywhere. NFL off/def/special teams totals already include IR and the practice squad.
- `scripts/validate.py` reads the finished pages and fails the build if hard-cap room, the biggest cap hit or the IR total differs between pages.
- `"Franchise"` in the contract data means the deal followed a tag, not that he's playing on one.

## Dec 24, 2026: trade deadline pages and share cards
- `/nba/<team>/trade-deadline` (30 pages, `deadlineTeam` in app.html): most salary each contract can bring back (`maxBack`, same rules as the trade machine's `sideCheck`), usable exceptions (`t.tpes` from `scripts/exceptions.py`), tax math. Everything recalculates with the daily data. `/trade#NYK` opens the trade machine on that team with its limits explained (`tradeLimits`); "Pick a team" on /deadline links there.
- Be a Cap Mechanic: `mechCard` draws the share image in the browser, `mechShare` is the dialog, and a link that already has moves shows "Try to beat it" (`MECH.goal`).
- `FAST=1 python3 scripts/build.py` skips the slow page rendering for local checks. Never publish a FAST build.

## Dec 26, 2026: player backgrounds
- Every player page has a compact Bio list right under the name (draft, college, age, size) and "How his pay compares with his class" (same league entry year and position in the NFL, whole class in the NBA). Code: `scripts/bios.py`, `scripts/import_bio.py`; `bioB`/`clsB` in app.html. NBA bios ship in `player-summaries.json`, not the main data file.
- Hand-written NFL notes started with 8 players ranking 8-11 in Google (Dortch, Bishop, Purdy, Barkley, Kincaid, Coleman, Jacobs, Caleb Williams). Keep notes about the contract, not in-season stats, so they don't go stale.
- Dec 26 batches: 219 NFL notes (including the 78 highest-paid 2027 free agents that lacked one) and 36 NBA notes. Free agent notes should be refreshed once players sign in March (they hide themselves when the team or deal changes). NBA notes live in `data/nba/_notes.json` (keyed by name) and hide when his team or salaries change. Placeholders: NFL {tv} {apy} {fg} {first} {best} {prev1y} {prevbig} {car} {hitYY} {deadYY} {saveYY} {cost27} {jd27} {js27} (j = after June 1); NBA {s1}-{s5} {left} {car} {after}. Check any "highest-paid" or "most" claim against the data before saving.
- `/nfl/how-the-cap-works` (`HOW`, `viewHow`, `mountHow` in app.html): one made-up contract through five steps. In every step the cap rows and the paid row must add up to the same total. The "Real example" lines come from the daily data (`DATA.nflHow` from `_how()` in build.py, plus nfl27, nflFA and deadList).
- `_fix_cash` in build.py corrects cash figures that sit below the same year's salary (37 on Dec 26, mostly 2023 draft picks on the final-year raise).
- NFL player pages: `payBars` (cash next to cap hit for each year, with the salary / spread bonus / other bonus / dead cap split) and `payWhy` (the sentence above it). Void years count as dead cap; void years with nothing on the cap are left out of the chart but stay in the table.
- NFL question pages (`CAPQ` in app.html, titles and descriptions repeated in `CAPQ` in build.py): dead cap, restructures, void years, post-June 1 cuts, teams over the cap. They reuse the explainer contract through `howChart(step, caption, starting bar)`; the tables use daily data. Player notes now also cover 59 possible 2027 cuts (written as contract math, never as a prediction).
- Dec 26 fact check: Colts 2027 row, Bulls sheet, six early Week 16 games on Incentive Watch, tag table, two NBA rule texts and rounding fixed. `validate.py` now warns when a team's 2027 total is older than its players' contracts; the Future years tab takes 2027 from the daily league table. Four NBA salaries (Kuzma, Dort, Keldon Johnson, Derrick Jones Jr.) differ from Basketball-Reference but match JJNBA, our source; left alone.
- Draft picks (Dec 27): `data/nba/_picks.json` (JJNBA team pages, Draft Picks tab, CC BY 4.0) and `data/nfl/_picks.json` (Tankathon full draft order, checked against Over The Cap's /draft; 2027 only). Written by `scripts/import_picks.py` from reads in Chrome, because JJNBA's tab needs a real browser. JJNBA's picks are in `/data/draft.json`, trades in `/data/transactions.json`. **Updated only when there's a trade** (Ian, Dec 27): the daily refresh runs `scripts/trade_check.py` and starts the task "Cap Mechanics: NBA trade follow-up" (TRADES.md), which also updates the trade tracker. Not covered: a trade of picks only, and a league penalty, until the next trade; season-end changes (frozen picks, protections settling, the draft) need a full re-read in April to June. NFL picks can't move until trading reopens in March; re-read Tankathon then. Shown in the Draft picks tab on every team page and as checkboxes in the trade machine (`stepien` checks firsts in back-to-back years). Where the two NFL sources differed (5 late picks) news reports or Sports Illustrated backed Tankathon on 4.
