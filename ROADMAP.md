# Cap Mechanics roadmap

Ian's running list of features and fixes. Newest decisions win; keep it short. Every site change goes to a preview branch first and is merged only after Ian says "ship it". Started 2026-12-15.

## Current list (refreshed Jan 1, 2027; this beats the older sections below)

1. **Email signup** (Ian added Jan 1): a signup page and a small box on Incentive Watch and free agent pages, plus a short weekly email ("who's close to a bonus"). First: pick a free email service, unsubscribe and privacy wording.
2. **Draft pick scoring** (reminder set for Jan 3): see "Next: pick values" below.
3. **Work on the Reddit drafts task** with Ian: he didn't like the Dec 31 drafts.
4. **Highest-paid players by position**, both leagues.
5. **Embeddable team cap charts** that link back to the site.
6. **Share image per Cap Mechanic plan**, then extensions and signing other teams' free agents.
7. **Sources and rules page** (methodology, CBA citations).
8. **Make 2027 the main NFL view** (build on a preview in late February, ready for mid-March).
9. **Ads check in early February**; needs Vercel Pro. Ian's goals: 300 real visits a day and 250 subscribers by end of March, first $100 month by end of June, $15K a month before he'd think about leaving his job.
Reminders already set: Jan 5 and 12 Incentive Watch, Jan 6 and 22 Vercel checks.

## Up next (in order)

0. **Team page cleanup: SHIPPED 12/15.** Check that /nfl/<team> still loads (it is also a folder now) and watch Search Console for the 124 new sub-pages.
1. **Trades tracker.** Could become a /trades tab per team. A card per trade showing each team's cap / tax / apron position before and after, with the players and salaries that moved. Going forward the daily refresh records team changes (cheap; confirm each move is a trade, not a waiver claim or release and re-sign). One-time catch-up run for trades already made this season.
   - Open question for Ian: "2027 trades" = trades in the current seasons (2026-27 NBA, 2026 NFL), or moves affecting 2027 cap numbers?
2. **Show the detail we already store** on NFL player pages: void years, post-June 1 dead-money splits, option bonuses (REFRESH 4c rule from 12/15). Site work only, no new fetching.
3. **Methodology page + rule citations.** One page on sources (JJNBA, Over The Cap, league memos), update timing and edge cases (negative OTC cash stored as blank, stale OTC copies, parked players). Add a one-line rule source under each explainer (CBA article/section, or the league memo with its date), every citation checked against the actual 2020 NFL / 2023 NBA CBA text, never from memory. Show Ian the explainer-to-rule list before editing the site.
4. **Incentive Watch: SHIPPED 12/19** (/nfl/incentives; data/nfl/incentives.json, filled by hand from Over The Cap's weekly Incentives Watch, credited on the page; player pages show a dropdown box). Next: update results after each week (Thu/Sun/Mon games), widen coverage after the usage reset, NBA bonuses later. Original plan: Notable contracts only (about the top 50 across both leagues): threshold, likely/unlikely label (based on the prior season, per each CBA), progress, and the cap effect if hit. NBA twist worth explaining: unlikely bonuses count toward the aprons.

## Proposed 12/23 (Ian to confirm order)
1. 2027 NFL free agents by position: built 12/23.
2. Be a Cap Mechanic simulator: built 12/23. Later ideas: extensions, void years, signing other teams' free agents, a share image per plan.
3. Embeddable team cap charts that link back (search ranking needs links from other sites).
4. Highest-paid players by position, both leagues.

## Later

- NBA offseason detail (July): cap holds by Bird status, incomplete roster charges, base year compensation, stretch-provision schedules, poison pill.
- Guided lessons / case studies (e.g. how a second-apron team makes a trade; how an NFL team clears $20M without cutting starters). Content Ian writes or approves.
- Team-page roster column for player cash (once the cash backfill is done).
- Cap-moves feed (may merge into the trades tracker).
- Reddit kit for busy moments.
- Monetization, later: ads would need Vercel Pro or another host (Hobby is non-commercial); don't sell OTC-derived data.

## Data fixes

- Existing entries with the option bonus payment stored in "other" (TB Luke Goedeke, Cade Otton; maybe more on WAS / TB / ATL / NO). Fix by hand at a usage reset.
- NBA careers parked (Basketball-Reference has no 2025-26 line): find another source; 36 of them are only one season behind.
- NFL: missing players, shared names and the cash backfill were done 12/23 from OTC's live pages in Chrome; 6 players still lack cash (contracts changed that day; the daily run picks them up).

## Watch

- Search impressions dropped about half after Dec 3 (domain move + many new pages); check Search Console.
- Daily refresh on Sonnet: switch back to Opus if it skips the cash backfill again (check 12/16).

## When the 2027 NFL league year starts (March 2027)
- Make 2027 the main NFL view: `/nfl` and team pages switch to 2027 numbers, 2026 becomes the past season, and `/nfl/2027-cap-space` redirects into `/nfl` so its search ranking carries over. Then start a 2028 outlook. Build on a preview branch in late February.

## Next: pick values (asked Dec 27)

- Score draft picks so trades can be judged on value, not just salary: NBA by round, year, protections and whose pick it is; NFL can start from Over The Cap's Fitzgerald-Spielberger chart. Show a total per side in the trade machine and per team on the Draft picks tab.
- Keep picks fresh: re-read both sources after every trade that includes picks (needs Chrome).
- NFL picks for 2028 and beyond.
