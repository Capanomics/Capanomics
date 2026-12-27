/* Run in Chrome on any https://jjnba.com/ page, one block at a time. Used by TRADES.md. */
// TRADES: player moves by trade since a date (change the date to `asof` in data/nba/trades.json)
await (async()=>{const x=await fetch('/data/transactions.json').then(r=>r.json());return x.filter(t=>t.type==='Trade'&&t.date>='2026-12-23').map(t=>[t.date,t.player,t.team+' -> '+t.other_team,t.detail,t.impact].join(' | '))})()
// CHECK: one short code per team; compare with data/nba/_picks_hash.json
await (async()=>{const J=await fetch('/data/draft.json').then(r=>r.json());const h=s=>{let x=5381;for(const c of s)x=((x*33)^c.charCodeAt(0))>>>0;return x.toString(36)};window.PR=Object.fromEntries(Object.entries(J).map(([k,v])=>[k,v.map(p=>[p.year,'Round '+p.round,p.desc,p.tradeable].filter(z=>z!==''&&z!=null).join('~').replace(/\s+/g,' '))]));return Object.entries(window.PR).map(([k,v])=>k+' '+h(v.join('|')))})()
// ROWS: change the list to the teams whose code changed. First line is "team firsts,seconds"
['Atlanta Hawks'].flatMap(n=>{const v=window.PR[n],k=r=>v.filter(x=>x.includes('~Round '+r+'~')).length,o=[n+' '+k(1)+','+k(2)];for(let i=0;i<v.length;i+=10)o.push(v.slice(i,i+10).join('|'));return o})
