# Daily Reddit drafts (NFL)

Goal: each morning, up to 3 ready-to-post Reddit drafts for Ian, built from last night's NFL news and the site's own cap numbers. Ian posts them himself. Never post, comment or sign in anywhere.

## 1. Read first
- `REDDIT_LOG.md`: what was drafted before. Don't repeat a player or angle from the last 7 days unless something new happened (a bonus was hit, a number changed), and don't give the same subreddit two days in a row if there's another good option.
- `data/nfl/incentives.json`: `items` with status open are the bonuses still in play (`cur` = total so far, `thr` = target, `amt` = $ millions).

## 2. Find the news (at most 8 web calls, most days 4 or 5)
- If a sports data tool is available (fetch_sports_data), use it for scores and player stats. Otherwise search.
- One search for last night's or yesterday's scores (skip if there were no games), one for NFL news and transactions of the last 24 hours (Pro Football Rumors' transactions page is good).
- For each open incentive whose player played: get his game stats and work out the new season total (`cur` + game).
- Check EVERY open incentive of a player before writing about him, not just the one in the headline: get his full stat line (catches, yards, touchdowns, sacks). On Dec 28 Isaiah Likely hit three bonuses in one game ($750K) and the draft only mentioned one. If you can't find his full line, search for the box score first; if it still can't be found, drop the draft.
- Look for: incentives hit or close; signings, extensions and cuts; injuries and benchings of players with real money left; teams newly eliminated (free agents, cap space, who could be cut).
- A story older than 48 hours is not news. Search results can be old: check the date.

## 3. Pick the best 3
Rank by: how surprising the number is, how fresh it is, how much that fan base will care. Use different subreddits, and mix topics when the stories are equally good. Fewer than 3 is fine. If nothing is good, say "Nothing worth posting today" and stop. Never pad.

## 4. Check every fact
- Contract and cap numbers come only from `data/nfl/players/<TEAM>.json` and `data/nfl/<TEAM>.json` (what the site shows), never from memory. For a contract signed today that isn't there yet, use the reported terms, say "reported", and don't work out a cap hit.
- Confirm each season total or news item with a second source that states it (team site, CBS or ESPN box score, NFL.com). If it can't be confirmed, drop the draft.
- Injuries: only what the team or a named reporter said. Never joke about an injury or a suspension.

## 5. How Ian writes
- Like a fan talking, casual and short: 40 to 110 words. Plain words, no bullet lists, no bold, no emojis, no hashtags, no em dashes, no "Let's dive in".
- Title: one line, the surprising fact, mostly lowercase-casual, no clickbait.
- Say "next chance", never wording that sounds like a one-game deadline: incentives are season totals.
- NFL posts say "dead cap", never "dead money".
- End with a question fans will want to answer, then the link on its own line. Link the page that matches the post (player page, team page, or /nfl/incentives).
- Don't say or hint that Ian is a neutral stranger who found the site: it's his site. If the post mentions it, "I track these on my site".
- Skip r/KansasCityChiefs for now (Ian can't post there yet).

Examples (Dec 28, 2026):

r/AZCardinals
Title: Tyler Allgeier finished yesterday one yard short of a $250K bonus
He gets $250K for 750 rushing yards this season. He ran for 71 against the Saints and he's sitting at 749. One yard.

He already cashed $250K for getting to 650, so this would be his second one. Next chance is the Raiders on Sunday, and I'd love to see them just hand it to him on the first play.

Rough season but this is a fun one to root for. Do you want him back in this role next year? He's signed through 2027 and counts $7.9M on the cap.

https://www.capmechanics.com/nfl/player/tyler-allgeier

r/nyjets
Title: Enagbare's second sack yesterday was worth $250K
He needed 6 sacks for the bonus and came in with 4.5. The second one on DeVito put him at 6.5, so he got paid in the middle of a 34-0 win over the Patriots.

That's his second $250K incentive this year. The Jets got him on a 1 year, $9M deal and it's up after the season. $4M still hits the 2027 cap if he walks.

Would you bring him back, and what would you pay?

https://www.capmechanics.com/nfl/player/kingsley-enagbare

## 5b. Picture for bonus posts
Ian wants these to look like the site (white, thin lines, team color only as an accent), not like an ad. Don't restyle them.
For each draft about a bonus, make a picture and send it with SendUserFile (posts with a bold picture do much better):
`python3 scripts/post_image.py <TEAM> "<Player>" "<req text exactly as in incentives.json>" /tmp/<player>.png`
- It reads the numbers from `data/nfl/incentives.json`. If the site's number is older than the post (incentives update on Tuesdays), edit that number in your local copy only, make the picture, then `git checkout data/nfl/incentives.json`. Never commit that edit.
- Several bonuses at once: add `--big '$750K' --line 'in bonuses in one night'`.
- News that isn't about a bonus (firings, cuts, signings): use the `table` form shown at the top of the script, with numbers from the site.
- If Chromium is missing: `pip install playwright && playwright install chromium`. If it still fails, send the draft without a picture and say so. Look at the picture once before sending.
- Never use player photos, team logos or someone else's graphics.

## 5c. Lessons
- Pictures only show in the feed on an IMAGE post (Images & Video tab), not when added to the body of a text post. Remind Ian once per report.
- Dec 29: another account posted Likely's bonuses first and got 800 upvotes. The title told the whole story in one line (name, what happened, dollar amount). Do the same, and mark the draft that has to go out this morning "Post this one first".
- Dec 30: the Cardinals GM post was the only post that day, and /nfl/cap-mechanic/arizona-cardinals became the site's top page (48 people). Big team news (firings, cuts, trades) that asks "what would you do with the cap?" is the best kind of post for visits. When a draft fits, name that team's Cap Mechanic page as the link: https://www.capmechanics.com/nfl/cap-mechanic/<team>.

## 5d. Links and self-promotion
r/Saints removed Ian's Granderson post on Dec 29 (picture with the logo and web address, plus a link). Reason not known yet.
- Unless a subreddit is listed as "links OK" below, make the picture with `--plain` (no logo or address), leave the link out of the post, and give the link on its own line under the draft as "Link if someone asks".
- Never write anything that hides that the site is Ian's.
- Pick at most one draft per subreddit per week, and suggest at most 2 posts a day in total.

Links OK: (none confirmed yet)
No links: Saints (removed Dec 29, waiting to hear from the mods)

## 6. Save and report
- Add one line per draft to `REDDIT_LOG.md`: date | subreddit | player or topic | angle. Commit as "Claude <noreply@capmechanics.com>" and push to main. Change no other file, never build (these files don't cause a deploy).
- Report, read on a phone: each draft in normal text (never in a code block) with the subreddit, title, body and link, best one first. Under each, one short line: "Why now" and the two sources. Then one line if the site still shows an older number than the post (incentive totals update on Tuesdays). Nothing else.
