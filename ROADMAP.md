# Cap Mechanics roadmap

Ian's running list of features and fixes. Newest decisions win; keep it short. Every site change goes to a preview branch first and is merged only after Ian says "ship it". Started 2026-12-15.

## Up next (in order)

0. **Team page cleanup — IN PREVIEW (branch preview/team-pages, 12/15), waiting for Ian's "ship it".** Team page opens on the cap chart, stats and short version, with tabs. Real sub-pages for search: NFL /roster and /dead-cap, NBA /contracts and /dead-money (only teams that have dead money); 2027 outlook (NFL) and What they can do (NBA) are in-page tabs (#outlook, #options). Team dropdowns under NBA/NFL in the top nav (by division) and team lists in the phone menu. NFL wording is "dead cap" everywhere; NBA keeps "dead money". Check after shipping: /nfl/<team> still loads now that /nfl/<team>/ is also a folder; watch Search Console for the new pages.
1. **Trades tracker.** Could become a /trades tab per team. A card per trade showing each team's cap / tax / apron position before and after, with the players and salaries that moved. Going forward the daily refresh records team changes (cheap; confirm each move is a trade, not a waiver claim or release and re-sign). One-time catch-up run for trades already made this season.
   - Open question for Ian: "2027 trades" = trades in the current seasons (2026-27 NBA, 2026 NFL), or moves affecting 2027 cap numbers?
2. **Show the detail we already store** on NFL player pages: void years, post-June 1 dead-money splits, option bonuses (REFRESH 4c rule from 12/15). Site work only, no new fetching.
3. **Methodology page + rule citations.** One page on sources (JJNBA, Over The Cap, league memos), update timing and edge cases (negative OTC cash stored as blank, stale OTC copies, parked players). Add a one-line rule source under each explainer (CBA article/section, or the league memo with its date), every citation checked against the actual 2020 NFL / 2023 NBA CBA text, never from memory. Show Ian the explainer-to-rule list before editing the site.
4. **Incentive Watch.** Notable contracts only (about the top 50 across both leagues): threshold, likely/unlikely label (based on the prior season, per each CBA), progress, and the cap effect if hit. NBA twist worth explaining: unlikely bonuses count toward the aprons.

## Later

- NBA offseason detail (July): cap holds by Bird status, incomplete roster charges, base year compensation, stretch-provision schedules, poison pill.
- Guided lessons / case studies (e.g. how a second-apron team makes a trade; how an NFL team clears $20M without cutting starters). Content Ian writes or approves.
- Team-page roster column for player cash (once the cash backfill is done).
- Cap-moves feed (may merge into the trades tracker).
- Reddit kit for busy moments.
- Monetization, later: ads would need Vercel Pro or another host (Hobby is non-commercial); don't sell OTC-derived data.

## Data fixes

- Existing entries with the option bonus payment stored in "other" (TB Luke Goedeke, Cade Otton; maybe more on WAS / TB / ATL / NO). Fix by hand at a usage reset.
- Byron Murphy (MIN) blocked by a duplicate player slug with SEA's Byron Murphy; needs site code.
- NBA careers parked (Basketball-Reference has no 2025-26 line): find another source; 36 of them are only one season behind.
- NFL parked players (data/nfl/_players_parked.json): Ian's list for manual fixes after the rollout.

## Watch

- Search impressions dropped about half after Dec 3 (domain move + many new pages); check Search Console.
- Daily refresh on Sonnet: switch back to Opus if it skips the cash backfill again (check 12/16).
