# Google indexing requests

The limit is per rolling 24 hours, not per calendar day (12/30: blocked at 8:41 AM because the last batch went in at 3:52 PM the day before). 
Google allows about 11 a day (12/28/2026: 11 accepted, the 12th said Quota Exceeded). Only pages not already in Google.
The Dec 29-31 task can't reach GitHub, so its prompt carries the list below; move pages to Done here afterwards from its reports.

## Steps

1. Load these tools in ONE ToolSearch call: mcp__claude-in-chrome__navigate, computer, browser_batch, javascript_tool, tabs_context_mcp, tabs_close_mcp.
2. `navigate` (no tabId) to https://search.google.com/search-console/index?resource_id=sc-domain:capmechanics.com and note the tabId. If it shows a sign-in page, stop and report that; never sign in.
3. Read the counts with javascript_tool: `document.body.innerText.match(/Not indexed[\s\S]{0,60}Indexed\s+\S+/)[0]`. Google rounds the first number (2.18K); that's fine.
4. For each page in "Next, in order", from the top, run ONE browser_batch with these actions (all with the tabId):
   1. computer key Escape, then computer wait 2
   2. computer left_click the search box at the top ("Inspect any URL"; it was at 700,32 in a 1327x678 window)
   3. computer type the full address (https://www.capmechanics.com + path), computer key Enter, computer wait 10
   4. javascript_tool: `const t=document.body.innerText;[t.includes('THE PATH'),(t.match(/URL is (not )?on Google[^\n]*/)||[''])[0]].join(' | ')` with THE PATH replaced
   5. javascript_tool: `const e=[...document.querySelectorAll('[role=button],button')].find(x=>x.offsetParent&&/^request indexing$/i.test(x.innerText.trim()));const r=e&&e.getBoundingClientRect();r?Math.round(r.x+r.width/2)+','+Math.round(r.y+r.height/2):'none'`
   Then, if the page is "URL is not on Google", a second browser_batch: left_click those coordinates (Request indexing), computer wait 10 five times, then javascript_tool: `(document.body.innerText.match(/Indexing requested|Quota Exceeded|Indexing request rejected|Something went wrong/i)||['nothing'])[0]`
   - "Indexing requested": count it as done.
   - "URL is on Google": don't request it. List it under Done as "already in".
   - "Quota Exceeded": stop, that's the daily limit. That page stays in the list.
   - "nothing": wait 20 more seconds and read once more, then take one screenshot. After two pages in a row fail, stop.
   Do one page at a time, and never request the same page twice.
5. Close the tab.
6. Update this file: move the finished pages from Next to a dated line under Done, and add today's count to the "Indexed count" line. Commit as "Claude <noreply@capmechanics.com>" and push to main. Change no other file: this one doesn't cause a deploy.
7. Report in 3 or 4 short lines: how many were submitted and the main names, how many pages are in Google now and the change from the last count, how many are left in the list.

Indexed count (Pages report): 11/28: 68, 12/1: 87, 12/8: 99, 12/12: 263, 12/15 to 12/25: 273 (2,183 waiting on 12/25).

## Next, in order
- /nfl/player/marlon-humphrey
- /nfl/player/andrew-van-ginkel
- /nfl/player/patrick-queen
- /nfl/player/evan-engram
- /nfl/player/jacoby-brissett
- /nfl/player/cameron-jordan
- /nfl/player/harrison-smith
- /nfl/player/deforest-buckner
- /nfl/player/michael-onwenu
- /nfl/player/kevin-byard
- /nfl/cap-mechanic
- /nba/trades
- /nfl/free-agents/tight-ends
- /nfl/free-agents/cornerbacks
- /nfl/free-agents/offensive-linemen
- /nfl/player/jeremy-chinn
- /nfl/player/frankie-luvu
- /nfl/player/arik-armstead
- /nfl/player/kevin-dotson
- /nfl/player/malcolm-koonce

## Done
- 12/29 (3:52 PM): free-agents/quarterbacks, wide-receivers, running-backs, edge-rushers, and players quenton-nelson, kayvon-thibodeaux, t-j-hockenson, daron-payne, tariq-woolen, tony-pollard, dallas-goedert
- 12/28: /nfl/free-agents, /nfl/2027-cap-space, /nfl/incentives, and players george-pickens, travis-kelce, davante-adams, deshaun-watson, kirk-cousins, khalil-mack, stefon-diggs, justin-fields
- 12/26-27: /nfl/how-the-cap-works, /nfl/what-is-dead-cap, /nfl/what-is-a-restructure, /nfl/what-are-void-years, /nfl/post-june-1-cut, /nfl/how-teams-over-the-cap-sign-players
