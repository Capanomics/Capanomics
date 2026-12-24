/* Paste into Claude in Chrome's JavaScript tool on any overthecap.com page (REFRESH.md 4c, "Browser read").
   await otcRead('/player/nick-bolton/9522') returns one record for scripts/import_otc.py. Go about one page a second. */
window.otcRead=async function(u){const d=new DOMParser().parseFromString(await (await fetch(u)).text(),'text/html');
const num=s=>{s=(s||'').trim();if(/void/i.test(s))return null;const m=s.match(/[\d,.]+/);if(!m)return 0;const v=+m[0].replace(/,/g,'');return Math.round((/\(|-\$/.test(s)?-v:v)/1000)/1000};
const T=(d.body.textContent||'').replace(/\s+/g,' '),g=r=>{const m=T.match(r);return m?m[1].trim():null},t=d.querySelector('table.current-contract');
const o={url:'https://overthecap.com'+u.replace(/\/$/,''),acc:+(g(/Accrued Seasons: ?(\d+)/)||0),fa:g(/Free Agency: ?(\d{4}[^A-Z]*(?:\([A-Za-z]+\)|ERFA|UFA|RFA|Void)?\)?)/),hdr:g(/Current Contract ?\(([^)]*signed \d{4})/),tv:num(g(/Contract Value: ?(\$[\d,]+)/)),apy:num(g(/\((\$[\d,]+) APY\)/)),fg:num(g(/Fully Guaranteed Money: ?(\$[\d,]+)/)),rank:g(/Contract Ranking: ?([^ ]+ at [A-Z0-9]+)/),chg:g(/2026 Salary Cap Charge: ?(\$[\d,]+)/),yrs:[],cash:{},hist:[],car:0};
if(t){const H=[];for(const c of t.rows[0].cells){const h=c.textContent.trim().replace(/\s+/g,' ');for(let k=0;k<c.colSpan;k++)H.push(c.colSpan===1?h:/Dead Money/.test(h)?'D'+k:/Prorated/.test(h)?(k?'PO':'PS'):h+' Bonus '+k)}
for(const r of t.rows){const y=r.cells[0]?.textContent.trim().match(/^20\d\d/);if(!y||+y[0]<2026)continue;const C=[...r.cells].map(c=>c.textContent),at=h=>{const i=H.indexOf(h);return i<0?null:C[i]},vd=/void/i.test(at('Base Salary')||'');let oth=0;
H.forEach((h,i)=>{if(h==='PO'||/Prorated.*Option/i.test(h)||(/Bonus|Other/i.test(h)&&!/Prorated|^Option Bonus/i.test(h)))oth+=num(C[i])||0});
const six=h=>{const a=(at(h)||'').match(/\(?-?\$[\d,]+\)?/g);return a?a.slice(0,4).map(num):null};
o.yrs.push([+y[0],+(at('Age')||'').trim()||null,vd?null:num(at('Base Salary')),num(at('PS')??at('Prorated Bonus')??at('Prorated Signing Bonus'))||0,Math.round(oth*1000)/1000,vd?null:num(at('Guaranteed Salary')),num(at('CapNumber')??at('Cap Number')),six('D0'),six('D1')])}}
const cf=d.querySelector('table.cash-flow-table');if(cf){const Y=[...cf.rows[0].cells].map(c=>c.textContent.trim()),R=[...cf.rows].find(r=>/Cash Due/.test(r.cells[0].textContent));if(R)[...R.cells].forEach((c,i)=>{if(+Y[i]>=2026)o.cash[Y[i]]=num(c.textContent)})}
for(const tb of d.querySelectorAll('table')){const h=tb.rows[0]?.textContent||'';if(/Contract Type/.test(h))for(const r of [...tb.rows].slice(1)){const c=[...r.cells].map(x=>x.textContent.trim());if(c.length>7&&c[0]!=='Total')o.hist.push([c[0],c[1],+c[3],+c[4],num(c[5]),num(c[6]),num(c[7])])}
if(/Paid on Cap/.test(h))for(const r of [...tb.rows].slice(1))if(!/total/i.test(r.cells[0].textContent))o.car+=num(r.cells[2].textContent)}
o.car=Math.round(o.car*1000)/1000;return o};
