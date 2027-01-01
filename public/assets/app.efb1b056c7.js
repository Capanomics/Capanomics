const DATA = window.CM_DATA;
/* ================= constants ($M) ================= */
const NBA_T = {cap:164.961, floor:148.465, tax:200.428, a1:209.015, a2:221.686, ntmle:15.044, tmle:6.064, room:9.366, bracket:6.064};
const NBA_CAPS = [164.961,176.0,187.778,200.344,213.751]; // 26-27 official; later years JJNBA projections
const NBA_YRS = ['2026-27','2027-28','2028-29','2029-30','2030-31'];
const NBA_HIST = [["2023-24",136.021],["2024-25",140.588],["2025-26",154.647],["2026-27",164.961]];
const MATCH = {t1:9.096, t2:35.316}; // 2026-27 salary-matching tiers (approx., scaled from 2025-26 $8.527M / $33.108M)
const NFL_CAP = 301.2, NFL_CAP27 = 327.0;
const NFL_FUT_CAPS = {2026:301.2,2027:327.0,2028:352.0}; // 2027-28 are Over The Cap projections; none published beyond 2028
const NFL_HIST = [[2019,188.2],[2020,198.2],[2021,182.5],[2022,208.2],[2023,224.8],[2024,255.4],[2025,279.2],[2026,301.2],[2027,327.0]];
const NFL_TAGS = [["Quarterback",43.895,37.833],["Running back",14.293,11.323],["Wide receiver",27.298,23.852],["Tight end",15.045,12.687],["Offensive line",25.773,23.392],["Defensive end",24.434,21.512],["Defensive tackle",27.127,22.521],["Linebacker",26.865,21.925],["Cornerback",21.161,18.119],["Safety",20.149,16.012],["Kicker / punter",6.649,6.005]];
const NBA_DEADLINE = Date.UTC(2027,1,11,20,0,0); // Feb 11 2027, 3:00 pm ET
/* team colors: [primary, secondary] */
const TEAM_COL={nba:{ATL:['#E03A3E','#26282A'],BOS:['#007A33','#BA9653'],BKN:['#000000','#FFFFFF'],CHA:['#00788C','#1D1160'],CHI:['#CE1141','#000000'],CLE:['#860038','#FDBB30'],DAL:['#00538C','#B8C4CA'],DEN:['#0E2240','#FEC524'],DET:['#C8102E','#1D42BA'],GSW:['#1D428A','#FFC72C'],HOU:['#CE1141','#000000'],IND:['#002D62','#FDBB30'],LAC:['#C8102E','#1D428A'],LAL:['#552583','#FDB927'],MEM:['#5D76A9','#12173F'],MIA:['#98002E','#F9A01B'],MIL:['#00471B','#EEE1C6'],MIN:['#0C2340','#78BE20'],NOP:['#0C2340','#C8102E'],NYK:['#006BB6','#F58426'],OKC:['#007AC1','#EF3B24'],ORL:['#0077C0','#C4CED4'],PHI:['#006BB6','#ED174C'],PHX:['#1D1160','#E56020'],POR:['#E03A3E','#000000'],SAC:['#5A2D81','#63727A'],SAS:['#000000','#C4CED4'],TOR:['#CE1141','#000000'],UTA:['#4B2A85','#000000'],WAS:['#002B5C','#E31837']},
 nfl:{ARI:['#97233F','#000000'],ATL:['#A71930','#000000'],BAL:['#241773','#9E7C0C'],BUF:['#00338D','#C60C30'],CAR:['#0085CA','#101820'],CHI:['#0B162A','#C83803'],CIN:['#FB4F14','#000000'],CLE:['#311D00','#FF3C00'],DAL:['#003594','#869397'],DEN:['#FB4F14','#002244'],DET:['#0076B6','#B0B7BC'],GB:['#203731','#FFB612'],HOU:['#03202F','#A71930'],IND:['#002C5F','#A2AAAD'],JAX:['#006778','#D7A22A'],KC:['#E31837','#FFB81C'],LV:['#000000','#A5ACAF'],LAC:['#0080C6','#FFC20E'],LAR:['#003594','#FFA300'],MIA:['#008E97','#FC4C02'],MIN:['#4F2683','#FFC62F'],NE:['#002244','#C60C30'],NO:['#D3BC8D','#101820'],NYG:['#0B2265','#A71930'],NYJ:['#125740','#000000'],PHI:['#004C54','#A5ACAF'],PIT:['#FFB612','#101820'],SF:['#AA0000','#B3995D'],SEA:['#002244','#69BE28'],TB:['#D50A0A','#34302B'],TEN:['#0C2340','#4B92DB'],WAS:['#5A1414','#FFB612']}};
function lum(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const isDark=()=>document.documentElement.dataset.theme==='dark';
/* a team's color that stands out on the current background */
function teamCol(lg,id){const [p,s2]=TEAM_COL[lg][id]||['#64748b','#94a3b8'];if(isDark()){if(lum(p)<.035)return lum(s2)>.035?s2:'#8a93a1'}else if(lum(p)>.8)return s2;return p}
/* inline vars for a team-color page header */
function teamHead(lg,id){const [p,s2]=TEAM_COL[lg][id]||['#334155','#64748b'];return `--tc:${p};--tc2:${s2};--tk:${lum(p)>.45?'#0a0d12':'#fff'}`}
const TIER_COL={space:'#16a34a',over:'#2563eb',tax:'#f59e0b',a1:'#ea580c',a2:'#9333ea'};

const NBA = DATA.nba.map(t=>({...t,payroll:t.tp}));
const NFL = DATA.nfl;
NFL.forEach(t=>{t.carry27=t.space27-(327-t.active27-t.dead27)}); // Over The Cap's 2027 space already includes each team's estimated carryover (carry27); never add 2026 room to it again
const nbaById = Object.fromEntries(NBA.map(t=>[t.id,t]));
const nflById = Object.fromEntries(NFL.map(t=>[t.id,t]));

/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const fm=(v,d=1)=>{if(v==null||isNaN(v))return '—';const a=Math.abs(v);return (v<0?'−$':'$')+(a>=1000?(a/1000).toFixed(2)+'B':(a+1e-9).toFixed(d)+'M')};
const fs=(v,d=1)=>(v>=0?'+':'')+fm(v,d);
const ou=(over,d=1)=>fm(Math.abs(over),d)+(over>0?' over':' under'); // distance from a line, never a bare + or −
const cls=v=>v>=0?'pos':'neg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ord=n=>n+(['th','st','nd','rd'][(n%100>10&&n%100<14)||n%10>3?0:n%10]);
const nick=name=>{const w=name.split(' ');return ['Trail','Red'].includes(w[w.length-2])?w.slice(-2).join(' '):w[w.length-1]};
const tip=$('#tip');
function showTip(e,html){tip.innerHTML=html;tip.style.display='block';tip.style.left=Math.min(e.clientX+14,innerWidth-290)+'px';tip.style.top=(e.clientY+14)+'px'}
function hideTip(){tip.style.display='none'}
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const P=h=>{h=String(h).toLowerCase().replace(/^#/,'');if(h.startsWith('nbap-'))return '/nba/player/'+h.slice(5);if(h.startsWith('nflp-'))return '/nfl/player/'+h.slice(5);const m=h.match(/^(nba|nfl)-([a-z]+)$/);if(m){const t=(m[1]==='nba'?NBA:NFL).find(x=>x.id.toLowerCase()===m[2]);return t?`/${m[1]}/${slug(t.name)}`:'/'}return h==='home'||!h?'/':'/'+h};
const SUBS={nfl:['roster','dead-cap','2027'],nba:['contracts','dead-money','trade-deadline']};
const keyFromPath=()=>{const seg=location.pathname.toLowerCase().replace(/\.html$/,'').replace(/\/index$/,'').split('/').filter(Boolean);
  if(seg.length===3&&(seg[0]==='nba'||seg[0]==='nfl')&&SUBS[seg[0]].includes(seg[2])){const t=(seg[0]==='nba'?NBA:NFL).find(x=>slug(x.name)===seg[1]);return t?seg[0]+'-'+t.id.toLowerCase()+'~'+seg[2]:seg[0]}
  if(seg.length===2&&seg[0]==='nfl'&&seg[1]==='incentives')return 'nflinc';
  if(seg.length===2&&seg[0]==='nfl'&&seg[1]==='2027-cap-space')return 'nfl27';
  if(seg.length===2&&seg[0]==='nfl'&&seg[1]==='how-the-cap-works')return 'nflhow';
  if(seg.length===2&&seg[0]==='nfl'&&CAPQ[seg[1]])return 'nflq';
  if(seg.length===2&&seg[0]==='nba'&&seg[1]==='trades')return 'nbatrades';
  if(seg[0]==='nfl'&&seg[1]==='cap-mechanic'&&seg.length<=3)return 'nflmech';
  if(seg[0]==='nfl'&&seg[1]==='free-agents'&&seg.length<=3)return 'nflfa';
  if(seg.length===3&&seg[0]==='nba'&&seg[1]==='player')return NBAP_BY_SLUG[seg[2]]?'nbap-'+seg[2]:'nba';
  if(seg.length===3&&seg[0]==='nfl'&&seg[1]==='player')return NFLP_BY_SLUG[seg[2]]?'nflp-'+seg[2]:'nfl';
  if(seg.length===2&&(seg[0]==='nba'||seg[0]==='nfl')){const t=(seg[0]==='nba'?NBA:NFL).find(x=>slug(x.name)===seg[1]||x.id.toLowerCase()===seg[1]);return t?seg[0]+'-'+t.id.toLowerCase():'home'}
  return seg[0]||'home'};
const TM=(k,txt)=>DATA.glossary[k]?`<span class="term" data-term="${k}" tabindex="0" role="button">${txt}</span>`:txt;
const tldr=t=>`<div class="tldr"><div class="tldr-h">The short version</div>${t.sum.map(([l,h])=>`<div class="tl-row"><div class="tl-lab">${l}</div><div>${h}</div></div>`).join('')}</div>`;
const writeup=t=>t.w?`<h2>${esc(t.w.h)}</h2><p class="story">${t.w.p}</p><p class="note">Written ${new Date(t.w.d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}; dollar figures update daily.</p>`:'';
let gpop=null;
function closeTerm(){if(gpop){gpop.remove();gpop=null}}
function openTerm(el){closeTerm();const g=DATA.glossary[el.dataset.term];if(!g)return;
  gpop=document.createElement('div');gpop.className='gpop';gpop.setAttribute('role','tooltip');
  gpop.innerHTML=`<b>${esc(g[0])}</b>${esc(g[2])}<br><a href="/glossary">All cap terms</a>`;document.body.appendChild(gpop);
  const r=el.getBoundingClientRect(),w=Math.min(320,innerWidth-24);gpop.style.maxWidth=w+'px';
  let x=r.left+scrollX;x=Math.max(12+scrollX,Math.min(x,scrollX+innerWidth-w-12));
  let y=r.bottom+scrollY+8;if(r.bottom+gpop.offsetHeight+16>innerHeight&&r.top>gpop.offsetHeight+16)y=r.top+scrollY-gpop.offsetHeight-8;
  gpop.style.left=x+'px';gpop.style.top=y+'px';gpop.dataset.for=el.dataset.term}
document.addEventListener('click',e=>{const el=e.target.closest('.term');
  if(el){e.preventDefault();e.stopPropagation();if(gpop&&gpop.dataset.for===el.dataset.term)closeTerm();else openTerm(el);return}
  if(!e.target.closest('.gpop'))closeTerm()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTerm();const el=e.target.closest&&e.target.closest('.term');if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openTerm(el)}});
addEventListener('resize',closeTerm);
let _rsz;addEventListener('resize',()=>{clearTimeout(_rsz);_rsz=setTimeout(()=>{if($('#nflChart'))drawNflChart();if($('#nbaChart'))drawNbaChart()},200)});
const TL=(lg,t)=>`<a class="tl" href="${P(lg+'-'+t.id)}">${t.name}</a>`;
const go=h=>{const u=P(h);if(u!==location.pathname)history.pushState(null,'',u);route()};

/* ================= NBA logic ================= */
function nbaTier(p,x=0){const T=NBA_T; // x: apron salary minus tax payroll

  if(p<T.cap)return{k:'space',label:'Cap-space team',short:'Under cap'};
  if(p<T.tax)return{k:'over',label:'Over the cap, under the tax',short:'Over cap'};
  if(p+x<T.a1)return{k:'tax',label:'Luxury-tax payer',short:'Taxpayer'};
  if(p+x<T.a2)return{k:'a1',label:'Above the first apron',short:'1st apron'};
  return{k:'a2',label:'Above the second apron',short:'2nd apron'};}
function nbaTax(p,rep){const T=NBA_T;let over=p-T.tax;if(over<=0)return{bill:0,rows:[]};
  const base=rep?[3,3.25,5.5,6.75]:[1,1.25,3.5,4.75];let bill=0,i=0,rows=[];
  while(over>1e-9){const rate=i<4?base[i]:base[3]+0.5*(i-3);const amt=Math.min(over,T.bracket);bill+=amt*rate;rows.push([i+1,amt,rate,amt*rate]);over-=amt;i++}
  return{bill,rows};}
const apSal=t=>t.payroll+(t.ax||0); // the aprons and hard caps count this, the tax counts payroll
const hcWhy=t=>/per JJNBA/.test(t.hc.why)?'':t.hc.why;
function hardCapLine(t){return t.hc.level==='a1'?NBA_T.a1:t.hc.level==='a2'?NBA_T.a2:null}
function nbaCan(p,x=0){const T=NBA_T,t=nbaTier(p,x).k;const yes=[],no=[];
  if(t==='space'){yes.push(`Sign free agents outright into ${fm(T.cap-p)} of cap room`,'Absorb salary in trades into that room',`Use the Room Mid-Level (${fm(T.room,3)}) after spending the room`);no.push('No Non-Taxpayer MLE or Bi-Annual once operating as a room team');}
  if(t==='over'){yes.push(`Non-Taxpayer MLE up to ${fm(T.ntmle,3)} (hard-caps at the 1st apron)`,'Bi-Annual Exception (hard-caps at the 1st apron)','Bird rights to re-sign own free agents over the cap','Trades with expanded salary matching; traded player exceptions','Receives a share of tax money paid by taxpayers');no.push('No cap space for outside free agents beyond exceptions');}
  if(t==='tax'){yes.push(`Full NTMLE only if it stays under the 1st apron ($${T.a1}M)`,'Bird rights, minimum contracts, expanded salary matching (if it stays under the 1st apron)');no.push('Pays luxury tax on every dollar above $'+T.tax+'M','No share of tax distributions','Being in the tax 3 of 4 prior seasons triggers repeater rates');}
  if(t==='a1'){yes.push(`Taxpayer MLE up to ${fm(T.tmle,3)}`,'Bird rights and minimum contracts','Trades taking back up to 100% of outgoing salary');no.push('No sign-and-trade acquisitions','No Bi-Annual or Non-Taxpayer MLE','Can\'t take back more than 100% of outgoing salary','Can\'t use TPEs created in a prior season','Can\'t sign buyout players whose pre-waiver salary exceeded the NTMLE');}
  if(t==='a2'){yes.push('Bird rights and minimum contracts','One-for-one salary-matched trades');no.push('No mid-level exception of any kind','Can\'t aggregate salaries in a trade','Can\'t send cash in trades','First-round pick 7 years out frozen if still over at season\'s end','Every 1st-apron restriction too');}
  return{yes,no};}
function matchAllowed(out){return out<=MATCH.t1?2*out+0.25:out<=MATCH.t2?out+MATCH.t1:1.25*out+0.25}

/* ================= NFL logic ================= */
function nflRead(t){const s=[];const deadPct=t.dead/t.adj*100;
  if(t.space>=25)s.push(`One of the roomiest books in 2026 with ${fm(t.space)} still open; whatever goes unused can roll into 2027.`);
  else if(t.space>=8)s.push(`Moderate 2026 room (${fm(t.space)}): enough for injury replacements, and leftover space can roll forward.`);
  else s.push(`Tight in 2026 with ${fm(t.space)} of space; additions now require moving money.`);
  if(deadPct>=25)s.push(`Dead cap is heavy: ${fm(t.dead)} (${deadPct.toFixed(0)}% of its adjusted cap) belongs to players no longer on the roster.`);
  else if(deadPct>=12)s.push(`${fm(t.dead)} in dead cap (${deadPct.toFixed(0)}% of adjusted cap) is a meaningful drag.`);
  else s.push(`Dead cap is low at ${fm(t.dead)} (${deadPct.toFixed(0)}% of adjusted cap).`);
  if(t.adj-NFL_CAP>8)s.push(`Its adjusted cap of ${fm(t.adj)} is ${fm(t.adj-NFL_CAP)} above the $301.2M base, typically unused 2025 space rolled forward plus league adjustments.`);
  if(t.eff27<0)s.push(`2027 is a squeeze: ${fm(t.space27)} of projected space against a $327M projected cap with ${t.n27} players signed, and ${fm(t.eff27)} once a full roster is counted. Expect restructures, extensions that lower cap hits, or releases before the March 2027 league year.`);
  else if(t.eff27>=50)s.push(`2027 is wide open: ${fm(t.eff27)} of effective space projected, a likely big spender in free agency.`);
  else s.push(`2027 effective space projects at ${fm(t.eff27)}, workable but not lavish.`);
  return s;}

/* ================= shared charts ================= */
function gaugeNba(p,hc,col){const T=NBA_T,sm=innerWidth<700,W=sm?440:1000,H=sm?100:86,FS=sm?15:12,lo=140,hi=235,x=v=>20+(Math.min(Math.max(v,lo),hi)-lo)/(hi-lo)*(W-40);
  const segs=[[lo,T.cap,TIER_COL.space],[T.cap,T.tax,TIER_COL.over],[T.tax,T.a1,TIER_COL.tax],[T.a1,T.a2,TIER_COL.a1],[T.a2,hi,TIER_COL.a2]];
  let s=`<svg viewBox="0 -8 ${W} ${H+8}">`;segs.forEach(([a,b,c])=>s+=`<rect x="${x(a)}" y="30" width="${x(b)-x(a)}" height="16" rx="3" fill="${c}" opacity=".22"/>`);
  s+=`<rect x="${x(lo)}" y="30" width="${x(p)-x(lo)}" height="16" rx="1" fill="${col||'#0f172a'}"/>`;
  [['Cap',T.cap],['Tax',T.tax],['A1',T.a1],['A2',T.a2]].forEach(([n,v])=>s+=`<line x1="${x(v)}" x2="${x(v)}" y1="24" y2="52" stroke="#0f172a"/><text x="${x(v)}" y="68" text-anchor="middle" font-size="${FS}" font-family="Hanken Grotesk,sans-serif" fill="#64748b">${sm?n:n+' '+v.toFixed(1)}</text>`);
  if(hc)s+=`<line x1="${x(hc)}" x2="${x(hc)}" y1="22" y2="54" stroke="#dc2626" stroke-width="4"/><text x="${x(hc)}" y="${sm?96:84}" text-anchor="middle" font-size="${sm?14:11.5}" font-weight="700" fill="#dc2626" font-family="Hanken Grotesk,sans-serif">Hard cap</text>`;
  s+=`<polygon points="${x(p)-7},10 ${x(p)+7},10 ${x(p)},24" fill="#0f172a"/><text x="${x(p)}" y="8" text-anchor="middle" font-size="${sm?16:12.5}" font-weight="700" font-family="Hanken Grotesk,sans-serif">$${p.toFixed(1)}M</text></svg>`;return s;}
function deadTable(t){const L=t.deadList.slice().sort((a,b)=>b[1]-a[1]),row=d=>`<tr><td>${esc(d[0])}</td><td>${fm(d[1],2)}</td></tr>`;
  const sum=L.reduce((a,d)=>a+d[1],0),rest=t.dead-sum;
  let h=`<table class="brk">${L.slice(0,8).map(row).join('')}</table>`;
  if(L.length>8)h+=`<details class="more"><summary>Show all ${L.length} charges</summary><table class="brk">${L.slice(8).map(row).join('')}</table></details>`;
  if(rest>0.1)h+=`<table class="brk"><tr><td class="dim">Not itemized yet</td><td class="dim">${fm(rest,2)}</td></tr></table>`;
  return h}
let HATCH=0;
function stackBar(parts,total,cap,capLabel){/* parts: [label,value,color,style] style: 'hatch' | 'soft' */
  const sm=innerWidth<700,W=sm?520:1000,FS=sm?18:13,H=sm?96:86,x=v=>2+v/total*(W-4);let s=`<svg viewBox="0 0 ${W} ${H}"><defs>`,acc=0,body='';
  parts.forEach(([l,v,c,st])=>{if(v<=0)return;let fill=c;
    if(st==='hatch'){const id='h'+(++HATCH);s+=`<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${c}" opacity=".28"/><rect width="3.5" height="8" fill="${c}"/></pattern>`;fill=`url(#${id})`}
    body+=`<rect x="${x(acc)}" y="28" width="${Math.max(x(acc+v)-x(acc)-2,1)}" height="${sm?30:26}" fill="${fill}" ${st==='soft'?'opacity=".22"':''}/>`;
    if(x(acc+v)-x(acc)>(sm?120:130))body+=`<text x="${x(acc)}" y="20" font-size="${FS}" font-weight="600">${l} <tspan fill="#64748b" font-weight="500">${fm(v)}</tspan></text>`;acc+=v});
  s+=`</defs>${body}<line x1="${x(cap)}" x2="${x(cap)}" y1="20" y2="${sm?66:62}" stroke="#0f172a" stroke-width="2"/><text x="${x(cap)}" y="${sm?88:80}" text-anchor="${x(cap)>W-150?'end':'middle'}" font-size="${FS}" fill="#64748b">${capLabel}</text></svg>`;return s;}

/* contract money bar: one segment per season, solid = paid/listed, hatched = void or not guaranteed */
function moneyBar(segs,col){/* segs: [[label,value,hatched]] */const tot=segs.reduce((a,x)=>a+(x[1]||0),0);if(!tot||segs.length<2)return '';
  return `<div class="mbar" style="--team:${col}" role="img" aria-label="Contract by season: ${segs.map(x=>x[0]+' '+fm(x[1],1)).join(', ')}">${segs.map((x,i)=>`<div class="mseg${x[2]?' hatch':''}${(x[1]||0)/tot<.12?' ns':''}${(x[1]||0)/tot<.04?' nl':''}" title="${x[0]}: ${fm(x[1],2)}" style="flex:${x[1]||0} 1 0;opacity:${x[2]?1:i?.55+.45*(1-i/segs.length):1}"><span>${x[0]}</span><b>${fm(x[1],1)}</b></div>`).join('')}</div>`}
function barsSvg(data,opts){/* data: [[label,value,color,lineValue?,opacity?]] */const sm=innerWidth<700,W=sm?420:(opts.w||1000),H=sm?240:(opts.h||220),L=sm?44:54,b=30,top=24,FS=sm?12:11.5;const max=Math.max(...data.map(d=>Math.max(d[1],d[3]||0)))*1.12||1;const bw=(W-L-10)/data.length;
  let s=`<svg viewBox="0 0 ${W} ${H}" style="min-width:0">`;
  [0.25,0.5,0.75,1].forEach(f=>{const v=max*f/1.12,y=top+(1-v/max)*(H-top-b);s+=`<line x1="${L}" x2="${W-6}" y1="${y}" y2="${y}" stroke="#eef1f5"/><text x="${L-6}" y="${y+4}" font-size="${sm?11:10.5}" text-anchor="end" fill="#94a3b8" font-family="Hanken Grotesk,sans-serif">$${v.toFixed(0)}M</text>`});
  data.forEach(([l,v,c,line,op],i)=>{const h=v/max*(H-top-b),x=L+i*bw+bw*.16,y=H-b-h,w=bw*.68;s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" ${op?`opacity="${op}"`:''}/>${v>0?`<text x="${x+w/2}" y="${y-6}" font-size="${FS}" text-anchor="middle" font-family="Hanken Grotesk,sans-serif" font-weight="600">$${v.toFixed(1)}M</text>`:''}<text x="${x+w/2}" y="${H-10}" font-size="${FS}" text-anchor="middle" fill="#64748b" font-family="Hanken Grotesk,sans-serif">${l}</text>`;
    if(line){const ly=top+(1-line/max)*(H-top-b);s+=`<line x1="${x-4}" x2="${x+w+4}" y1="${ly}" y2="${ly}" stroke="#0f172a" stroke-width="2" stroke-dasharray="5 3"/>`}});
  return s+'</svg>';}

/* ================= state ================= */
let state={nbaSort:'payroll',nbaDir:-1,nflSort:'space',nflDir:-1,nbaConf:'All',nflConf:'All',nflView:'2026',rosterSort:null,tradeA:'GSW',tradeB:'BKN',selA:new Set(),selB:new Set()};
let timer=null;
function subnav(items){return `<div class="sub">${items.map(([id,l])=>`<a data-jump="${id}">${l}</a>`).join('')}</div>`}
function bindJumps(){$$('[data-jump]').forEach(a=>a.onclick=()=>{const el=document.getElementById(a.dataset.jump);if(el)el.scrollIntoView({behavior:'smooth'})})}
function bindRows(){$$('[data-team]').forEach(el=>el.addEventListener('click',e=>{if(!e.target.closest('a'))go(el.dataset.team)}))}

/* ================= HOME ================= */
function nbaStatusColor(t){return TIER_COL[nbaTier(t.payroll,t.ax).k]}
function nflStatusColor(t){return t.eff27<0?'#dc2626':t.space>=20?'#059669':'#f59e0b'}
function viewHome(){
  const totalTax=NBA.reduce((a,t)=>a+nbaTax(t.payroll,t.rep).bill,0),taxTeams=NBA.filter(t=>t.payroll>NBA_T.tax);
  const topTax=NBA.slice().sort((a,b)=>nbaTax(b.payroll,b.rep).bill-nbaTax(a.payroll,a.rep).bill)[0];
  const near2=NBA.filter(t=>apSal(t)<NBA_T.a2&&apSal(t)>NBA_T.a1).sort((a,b)=>apSal(b)-apSal(a))[0];
  const mostDead=NFL.slice().sort((a,b)=>b.dead-a.dead)[0];const worst27=NFL.slice().sort((a,b)=>a.eff27-b.eff27)[0];const best27=NFL.slice().sort((a,b)=>b.eff27-a.eff27)[0];
  const highestPaid=NBA.flatMap(t=>t.p.map(p=>({n:p[0],s:p[3],t})) ).sort((a,b)=>b.s-a.s)[0];
  const T=NBA_T,lo=140,hi=235,xn=v=>(Math.min(Math.max(v,lo),hi)-lo)/(hi-lo)*120;
  const tick=v=>`<line x1="${xn(v)}" x2="${xn(v)}" y1="0" y2="14" stroke="#94a3b8" stroke-width="1"/>`;
  const dmx=Math.max(...NBA.map(t=>Math.abs(t.payroll-T.tax)),1);
  const nbaRow=t=>{const d=t.payroll-T.tax,w=Math.abs(d)/dmx*58;return `<a class="brow nb" href="${P('nba-'+t.id.toLowerCase())}"><span class="ab">${t.id}</span><span class="nm"><span class="city">${t.name.slice(0,-nick(t.name).length)}</span>${nick(t.name)}</span><svg viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true"><rect x="${d<0?60-Math.max(w,1):60}" y="3" width="${Math.max(w,1)}" height="8" fill="${TIER_COL[nbaTier(t.payroll,t.ax).k]}"/><line x1="60" x2="60" y1="0" y2="14" stroke="currentColor" stroke-width="1.2"/></svg><span class="fig ${d>0?'neg':''}">${ou(d)}</span></a>`};
  const mx=Math.max(...NFL.map(t=>Math.abs(t.space)),1);
  const nflRow=t=>{const w=Math.abs(t.space)/mx*120;return `<a class="brow" href="${P('nfl-'+t.id.toLowerCase())}"><span class="ab">${t.id}</span><span class="nm">${t.name}</span><svg viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="3" width="${Math.max(w,1)}" height="8" fill="${t.space<0?'#dc2626':teamCol('nfl',t.id)}"/></svg><span class="fig ${t.space<0?'neg':''}">${fm(t.space)}</span></a>`};
  const li=(lt,href,b,sp)=>`<a class="line-i" href="${href}"><span class="lt">${lt}</span><span><b>${b}</b><span>${sp}</span></span></a>`;
  const asof=new Date(DATA.asof+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  return `
  <section class="home-h"><div><h1>Follow the money.</h1></div>
  <div><p class="lede">The salary cap for every NBA and NFL team: who has room, who pays the tax, who's in trouble next year, and the rules behind all of it.</p>
  <button class="bigq" type="button" onclick="if($('#qBtn').offsetParent)$('#qBtn').click();else{scrollTo(0,0);$('#q').focus()}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>Find a team or player</button>
  <div class="asof">Numbers updated ${asof}.</div></div></section>
  <div class="homef">
  <a class="mechcta" href="/nfl/cap-mechanic"><span><b>Be a Cap Mechanic</b><span>${NFL.filter(t=>t.eff27<0).length} NFL teams are projected over the 2027 cap. Cut, trade and restructure to get one under.</span></span><span class="go">Fix a team</span></a>
  <div class="boards">
   <section>
    <div class="board-h"><h2><a href="/nba">NBA</a></h2><div class="bm">2026-27 soft cap of $164.961M<br>${taxTeams.length} teams in the tax, ${fm(totalTax,0)} in bills</div></div>
    <div class="board-k"><span>Distance from the ${TM("tax","tax line")} (${fm(T.tax,1)}): left is under, right pays tax.</span><span><i style="background:${TIER_COL.space}"></i>under cap</span><span><i style="background:${TIER_COL.over}"></i>over cap</span><span><i style="background:${TIER_COL.tax}"></i>taxpayer</span><span><i style="background:${TIER_COL.a1}"></i>1st apron</span><span><i style="background:${TIER_COL.a2}"></i>2nd apron</span></div>
    ${NBA.slice().sort((a,b)=>b.payroll-a.payroll).map(nbaRow).join('')}
    <button class="moreb" type="button" onclick="this.parentNode.classList.add('all')">Show all 30 teams</button>
   </section>
   <section>
    <div class="board-h"><h2><a href="/nfl">NFL</a></h2><div class="bm">2026 hard cap of $301.2M<br>${fm(NFL.reduce((a,t)=>a+t.dead,0),0)} in dead cap league-wide</div></div>
    <div class="board-k"><span>2026 cap space left, most to least</span></div>
    ${NFL.slice().sort((a,b)=>b.space-a.space).map(nflRow).join('')}
    <button class="moreb" type="button" onclick="this.parentNode.classList.add('all')">Show all 32 teams</button>
   </section>
  </div>

  <div class="h-next"><h2>Coming up</h2>
  <div class="dl">
    <div><div class="when">NBA trade deadline, Feb 11, 2027 at 3:00 pm ET</div><div class="count" id="count"></div><p>Taxpayers have until then to shed salary, and apron teams to reshape their rosters. <a href="/deadline">Open the deadline tracker</a></p></div>
    <div><div class="when">NFL 2027 league year, March</div><p>NFL trading closed on Nov 10. The next checkpoint is March, when every team must be under the projected $327M cap. ${NFL.filter(t=>t.eff27<0).length} teams are projected over once a full roster is counted. <a href="/nfl/2027-cap-space">See 2027 cap space for every team</a>, or <a href="/nfl/cap-mechanic">try to fix one yourself</a></p></div>
  </div>

  </div><div class="h-out"><h2>What stands out</h2>
  <div class="lines">
    ${li('Biggest tax bill',P('nba-'+topTax.id.toLowerCase()),topTax.name,`${fm(nbaTax(topTax.payroll,topTax.rep).bill)} estimated${topTax.rep?' at repeater rates':''} on a ${fm(topTax.payroll)} payroll.`)}
    ${near2?li('Closest to the second apron',P('nba-'+near2.id.toLowerCase()),near2.name,`Just ${fm(NBA_T.a2-apSal(near2),2)} below the $221.686M line.`):''}
    ${li('Highest NBA salary',P('nba-'+highestPaid.t.id.toLowerCase()),highestPaid.n,`${fm(highestPaid.s,2)} in 2026-27 for the ${highestPaid.t.name}, ${(highestPaid.s/NBA_T.cap*100).toFixed(0)}% of the cap.`)}
    ${li('Most dead cap',P('nfl-'+mostDead.id.toLowerCase()),mostDead.name,`${fm(mostDead.dead)}, ${(mostDead.dead/mostDead.adj*100).toFixed(0)}% of their 2026 cap, is for players no longer on the roster.`)}
    ${li('Worst 2027 crunch',P('nfl-'+worst27.id.toLowerCase()),worst27.name,`Projected ${fm(worst27.eff27)} of effective 2027 space before any moves.`)}
    ${li('Most 2027 room',P('nfl-'+best27.id.toLowerCase()),best27.name,`${fm(best27.eff27)} of effective space projected for 2027.`)}
  </div></div></div>`;}
function mountHome(){startCountdown()}
function startCountdown(){const el=$('#count');if(!el)return;const tick=()=>{let d=Math.max(0,NBA_DEADLINE-Date.now());const days=Math.floor(d/864e5),hrs=Math.floor(d%864e5/36e5),min=Math.floor(d%36e5/6e4),sec=Math.floor(d%6e4/1e3);el.innerHTML=[[days,'days'],[hrs,'hours'],[min,'min'],[sec,'sec']].map(([n,l])=>`<div><b>${String(n).padStart(2,'0')}</b><span>${l}</span></div>`).join('')};tick();timer=setInterval(tick,1000)}

/* ================= NBA LEAGUE ================= */
function viewNBA(){const T=NBA_T;const nTax=NBA.filter(t=>t.payroll>T.tax).length,nA1=NBA.filter(t=>apSal(t)>=T.a1).length,nSp=NBA.filter(t=>t.payroll<T.cap).length;const totalTax=NBA.reduce((a,t)=>a+nbaTax(t.payroll,t.rep).bill,0);
  return `<section class="hero"><h1>A cap you can blow past,<br>for a price.</h1>
  <p class="lede">The NBA has a <b>soft cap</b>: teams can exceed it to keep their own players, but every dollar above a series of lines costs more and takes away roster-building tools. Under the 2023 CBA the real ceilings are the two <b>aprons</b>.</p></section>
  ${subnav([['nba-board','League board'],['nba-learn','How it works'],['nba-tools','Tax calculator'],['nba-glossary','Glossary']])}
  <div class="grid g4">
    <div class="stat"><div class="lab">Salary cap</div><div class="val">$164.961M</div><div class="sm">+6.7% vs 2025-26</div></div>
    <div class="stat"><div class="lab">Over the tax line</div><div class="val">${nTax} teams</div><div class="sm">${nA1} above the 1st apron</div></div>
    <div class="stat"><div class="lab">Teams with cap space</div><div class="val">${nSp}</div><div class="sm">Everyone else is over the cap</div></div>
    <div class="stat"><div class="lab">Est. league tax bill</div><div class="val">${fm(totalTax,0)}</div><div class="sm">If payrolls hold through season's end</div></div>
  </div>
  <h2 id="nba-board">League board</h2><p class="note">2026-27 tax payroll, as of ${DATA.asof}. Click any team for its full page.</p>
  <div class="toolbar"><div class="seg" id="nbaConf">${['All','East','West'].map(c=>`<button data-v="${c}" class="${state.nbaConf===c?'on':''}">${c}</button>`).join('')}</div></div>
  <div class="chart" id="nbaChart"></div>
  <div class="legend">${Object.entries({space:'Under cap',over:'Over cap',tax:'Taxpayer',a1:'Above 1st apron',a2:'Above 2nd apron'}).map(([k,v])=>`<span><i style="background:${TIER_COL[k]}"></i>${v}</span>`).join('')}<span><i style="background:#dc2626"></i>Hard cap</span></div>
  <div class="tablewrap" style="margin-top:14px"><table class="tb" id="nbaTable"></table></div>
  <h2 id="nba-learn">The ladder</h2><p class="note">Every NBA payroll sits somewhere on this ladder. Each rung up adds cost and removes options.</p>
  <div class="ladder">${[['Minimum team salary','$148.465M','Teams must reach it by the first day of the regular season. A team that doesn\'t still owes the shortfall and loses its share of the luxury tax money.','#94a3b8'],['Salary cap','$164.961M','Below it, a team has cap space to sign anyone outright. Above it, it adds players only through exceptions, Bird rights and trades.',TIER_COL.space],['Luxury tax','$200.428M','Every dollar above is taxed at escalating rates in $6.064M brackets. Taxpayers also forfeit their share of the tax pool.',TIER_COL.tax],['First apron','$209.015M','Lose the Non-Taxpayer MLE, Bi-Annual and sign-and-trade acquisitions; trades can\'t take back more salary than sent out.',TIER_COL.a1],['Second apron','$221.686M','Lose all MLEs, salary aggregation and cash in trades; a future first-round pick can be frozen and pushed to #30.',TIER_COL.a2]].map(r=>`<div class="rung"><div class="nm"><span class="chip" style="--c:${r[3]}">■</span> ${r[0]}</div><div class="amt">${r[1]}</div><div class="ds">${r[2]}</div></div>`).join('')}</div>
  <div class="grid g3" style="margin-top:14px">
    <div class="card"><h3>Where the number comes from</h3><p>The cap is a share of projected Basketball Related Income. The 2023 CBA limits growth to 10% a year; 2026-27 came in at +6.7%.</p></div>
    <div class="card"><h3>Payroll ≠ roster salary</h3><p>Team salary includes cap holds, dead money from waived players and likely incentives. For the aprons, every incentive counts, likely or not. For the tax, unlikely incentives count only if the player earns them.</p></div>
    <div class="card"><h3>When it's measured</h3><p>The cap is checked on every transaction. The tax is computed on payroll at the end of the regular season, so taxpayers often dump salary by the trade deadline.</p></div>
  </div>
  <h3 style="margin-top:24px">Exceptions: how over-the-cap teams add players</h3>
  <div class="grid g3">
    <div class="card"><h3>Bird rights</h3><p><b>Full Bird</b> (3 seasons with the team): re-sign up to the max regardless of cap. <b>Early Bird</b> (2 seasons): up to 175% of prior salary. <b>Non-Bird</b>: up to 120% of prior salary.</p></div>
    <div class="card"><h3>Mid-level exceptions</h3><p><b>Non-Taxpayer:</b> ${fm(T.ntmle,3)}, up to 4 years, hard-caps at the 1st apron.<br><b>Taxpayer:</b> ${fm(T.tmle,3)}, up to 2 years, hard-caps at the 2nd apron.<br><b>Room:</b> ${fm(T.room,3)} for teams that went under the cap.</p></div>
    <div class="card"><h3>Other tools</h3><p><b>Bi-Annual</b> (hard-caps at 1st apron), <b>minimum-salary</b> exception (always available), <b>rookie</b> exception, and <b>traded player exceptions</b> (TPEs) that let a team absorb salary after an uneven trade.</p></div>
  </div>
  <h3 style="margin-top:24px">Trade salary matching (2026-27)</h3>
  <div class="grid g3">
    <div class="stat"><div class="lab">Sending out up to ≈$9.1M</div><div class="val" style="font-size:22px">200% + $250K</div><div class="sm">Teams below the 1st apron after the trade</div></div>
    <div class="stat"><div class="lab">≈$9.1M to ≈$35.3M</div><div class="val" style="font-size:22px">Outgoing + ≈$9.1M</div><div class="sm">Flat cushion on top of what's sent out</div></div>
    <div class="stat"><div class="lab">Above ≈$35.3M</div><div class="val" style="font-size:22px">125% + $250K</div><div class="sm">Above the 1st apron after the trade: 100%, no cushion</div></div>
  </div>
  <p class="note">Tier thresholds rise with the cap each year; the 2026-27 values here are approximate. Try them in the <a href="/trade">trade machine</a>.</p>
  <h3 style="margin-top:24px">Max contracts (by years of service)</h3>
  <div class="grid g3">
    <div class="stat"><div class="lab">0–6 years, 25% of cap</div><div class="val">${fm(T.cap*.25)}</div></div>
    <div class="stat"><div class="lab">7–9 years, 30% of cap</div><div class="val">${fm(T.cap*.30)}</div></div>
    <div class="stat"><div class="lab">10+ years, 35% of cap</div><div class="val">${fm(T.cap*.35)}</div><div class="sm">Also the supermax level</div></div>
  </div>
  <h2 id="nba-tools">Luxury tax calculator</h2><p class="note">Drag the payroll or load a team. Rates are the 2023 CBA's; brackets are $6.064M wide in 2026-27.</p>
  <div class="grid g2"><div class="tool">
      <label>Load team</label><select id="taxTeam"><option value="">— custom —</option>${NBA.map(t=>`<option value="${t.id}">${t.name}</option>`).join('')}</select>
      <label>Team payroll: <span class="mono" id="taxPv"></span></label><input type="range" id="taxP" min="140" max="270" step="0.01" value="215">
      <label><input type="checkbox" id="taxRep"> Repeater (in the tax 3 of the previous 4 seasons)</label>
      <div class="out" id="taxOut"></div><div class="note" id="taxSub"></div></div>
    <div class="tool"><h3>Bracket by bracket</h3><table class="brk" id="taxBrk"></table><p class="note" style="margin-top:10px">Standard rates: $1.00, $1.25, $3.50, $4.75, then +$0.50 per bracket. Repeater: $3.00, $3.25, $5.50, $6.75, then +$0.50.</p></div></div>
  <h2 id="nba-glossary">Glossary</h2>
  ${[['Cap hold','A placeholder charge for an unsigned free agent or draft pick that reserves room to re-sign them. Renouncing the player removes the hold and the Bird rights.'],['Hard cap','A ceiling a team cannot exceed for the rest of the league year, triggered by specific moves: the NTMLE, Bi-Annual, sign-and-trade acquisitions or expanded trade matching hard-cap at the 1st apron; the Taxpayer MLE, aggregating salaries or sending cash hard-cap at the 2nd.'],['Second-apron draft penalty','If a team finishes above the 2nd apron, its first-round pick seven years out is frozen. If it\'s above the 2nd apron in two of the next four seasons, that pick moves to the end of the first round.'],['Repeater tax','A team in the tax after paying it in three of the previous four seasons pays repeater rates: $2 more per dollar in every bracket.'],['Traded player exception','When a team sends out more salary than it takes back, it can create an exception worth the difference to absorb a player later without matching. TPEs last one year.'],['Sign-and-trade','A player re-signs with his old team and is immediately traded. The receiving team is hard-capped at the 1st apron.'],['Rookie scale','First-round picks sign predetermined four-year deals (two guaranteed years plus two team options) based on draft slot.'],['Two-way contract','Up to three per team; these players split time with the G League and don\'t count against the cap.']].map(g=>`<details class="gl"><summary>${g[0]}</summary><div class="bd"><p>${g[1]}</p></div></details>`).join('')}`;}
function mountNBA(){drawNbaChart();drawNbaTable();bindJumps();
  $('#nbaConf').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.nbaConf=b.dataset.v;$('#nbaConf').querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b));drawNbaChart();drawNbaTable()});
  const tt=$('#taxTeam');tt.onchange=()=>{const t=nbaById[tt.value];if(t){$('#taxP').value=t.payroll;$('#taxRep').checked=t.rep}taxCalc()};
  $('#taxP').oninput=()=>{tt.value='';taxCalc()};$('#taxRep').onchange=taxCalc;tt.value='GSW';tt.onchange();}
function drawNbaChart(){const T=NBA_T;const teams=NBA.filter(t=>state.nbaConf==='All'||t.conf===state.nbaConf).sort((a,b)=>b.payroll-a.payroll);
  const sm=innerWidth<700,W=sm?400:1100,L=sm?96:170,R=sm?48:30,rowH=sm?24:22,top=sm?58:44,H=top+teams.length*rowH+16,FN=sm?12:12.5;const lo=140,hi=230;const x=v=>L+(v-lo)/(hi-lo)*(W-L-R);
  let s=`<svg viewBox="0 0 ${W} ${H}" style="min-width:0">`;
  for(let v=lo;v<=hi;v+=sm?20:10)s+=`<line x1="${x(v)}" x2="${x(v)}" y1="${top-6}" y2="${H-10}" stroke="#eef1f5"/><text x="${x(v)}" y="${H}" font-size="10.5" text-anchor="middle" fill="#94a3b8" font-family="Hanken Grotesk,sans-serif">$${v}M</text>`;
  [['Floor',T.floor,'#94a3b8'],['Cap',T.cap,TIER_COL.space],['Tax',T.tax,TIER_COL.tax],['Apron 1',T.a1,TIER_COL.a1],['Apron 2',T.a2,TIER_COL.a2]].forEach(([n,v,c],i)=>{const ly=sm?[top-40,top-26,top-12,top-40,top-26][i]:(i%2?top-12:top-26);s+=`<line x1="${x(v)}" x2="${x(v)}" y1="${top-8}" y2="${H-12}" stroke="${c}" stroke-width="1.6" stroke-dasharray="${n==='Floor'?'3 3':'0'}"/><text x="${x(v)}" y="${ly}" font-size="${sm?10.5:11}" text-anchor="${sm&&i===4?'end':'middle'}" fill="${c}" font-weight="700" font-family="Hanken Grotesk,sans-serif">${sm?n:n+' '+v.toFixed(1)}</text>`});
  teams.forEach((t,i)=>{const y=top+i*rowH;const tr=nbaTier(t.payroll,t.ax);const hc=hardCapLine(t);
    s+=`<g class="row" data-team="#nba-${t.id.toLowerCase()}" data-id="${t.id}"><rect class="bg" x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent"/><text x="${L-10}" y="${y+rowH/2+4.5}" font-size="${FN}" text-anchor="end" fill="#0f172a" font-family="Hanken Grotesk,sans-serif" font-weight="500">${sm?nick(t.name):t.name}</text><rect x="${x(lo)}" y="${y+4}" width="${x(t.payroll)-x(lo)}" height="${rowH-8}" rx="4" fill="${TIER_COL[tr.k]}"/>${hc?`<rect x="${x(hc)-1.5}" y="${y+2}" width="3" height="${rowH-4}" fill="#dc2626"/>`:''}${(x(t.payroll)-x(lo))>(sm?52:62)?`<text x="${x(t.payroll)-6}" y="${y+rowH/2+4}" font-size="${sm?10.5:11}" text-anchor="end" fill="#fff" font-weight="700" font-family="Hanken Grotesk,sans-serif">${fm(t.payroll)}</text>`:`<text x="${x(t.payroll)+5}" y="${y+rowH/2+4}" font-size="${sm?10.5:11}" fill="#64748b" font-family="Hanken Grotesk,sans-serif">${fm(t.payroll)}</text>`}</g>`});
  $('#nbaChart').innerHTML=s+'</svg>';
  $('#nbaChart').querySelectorAll('.row').forEach(g=>{const t=nbaById[g.dataset.id];g.addEventListener('mousemove',e=>showTip(e,`<b>${t.name}</b><br>Payroll ${fm(t.payroll)}<br>${nbaTier(t.payroll,t.ax).label}<br>Tax line: ${ou(t.payroll-T.tax)}${hardCapLine(t)?`<br>Hard-capped at ${fm(hardCapLine(t),3)}`:''}`));g.addEventListener('mouseleave',hideTip);g.addEventListener('click',()=>{hideTip();go(g.dataset.team)})});}
function drawNbaTable(){const T=NBA_T;const cols=[['name','Team'],['payroll','Payroll'],['cap','vs Cap'],['tax','vs Tax'],['a1','vs Apron 1'],['a2','vs Apron 2'],['bill','Est. tax'],['tier','Status']];
  const rows=NBA.filter(t=>state.nbaConf==='All'||t.conf===state.nbaConf).map(t=>({...t,cap:T.cap-t.payroll,tax:T.tax-t.payroll,a1:T.a1-apSal(t),a2:T.a2-apSal(t),bill:nbaTax(t.payroll,t.rep).bill,tier:nbaTier(t.payroll,t.ax).short}));
  const k=state.nbaSort,d=state.nbaDir;rows.sort((a,b)=>typeof a[k]==='string'?d*a[k].localeCompare(b[k]):d*(a[k]-b[k]));
  $('#nbaTable').innerHTML=`<thead><tr>${cols.map(([c,l])=>`<th class="s ${k===c?'sorted':''}" data-k="${c}">${l}${k===c?(d>0?' ▲':' ▼'):''}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="link" data-team="#nba-${r.id.toLowerCase()}"><td>${TL('nba',r)}</td><td>${fm(r.payroll)}</td><td class="${cls(r.cap)}">${ou(-r.cap)}</td><td class="${cls(r.tax)}">${ou(-r.tax)}</td><td class="${cls(r.a1)}">${ou(-r.a1)}</td><td class="${cls(r.a2)}">${ou(-r.a2)}</td><td>${r.bill?fm(r.bill)+(r.rep?'<sup>R</sup>':''):'—'}</td><td><span class="chip" style="--c:${TIER_COL[nbaTier(r.payroll).k]}">${r.tier}</span></td></tr>`).join('')}</tbody>`;
  $('#nbaTable').querySelectorAll('th').forEach(th=>th.onclick=()=>{const c=th.dataset.k;if(state.nbaSort===c)state.nbaDir*=-1;else{state.nbaSort=c;state.nbaDir=c==='name'||c==='tier'?1:-1}drawNbaTable()});
  $('#nbaTable').querySelectorAll('tbody tr').forEach(tr=>tr.onclick=e=>{if(!e.target.closest('a'))go(tr.dataset.team)});}
function taxCalc(){const p=+$('#taxP').value,rep=$('#taxRep').checked;const r=nbaTax(p,rep),tr=nbaTier(p);
  $('#taxPv').textContent=fm(p);$('#taxOut').innerHTML=r.bill?fm(r.bill)+' <span style="font-size:15px;font-weight:600">tax</span>':'No tax';
  $('#taxSub').innerHTML=`<span class="chip" style="--c:${TIER_COL[tr.k]}">${tr.label}</span> &nbsp;Total cost ${fm(p+r.bill)}, ${p>NBA_T.tax?fm(p-NBA_T.tax)+' over the line':fm(NBA_T.tax-p)+' under the line'}`;
  $('#taxBrk').innerHTML=`<tr><th>Bracket</th><th>Taxed $</th><th>Rate</th><th>Tax</th></tr>`+(r.rows.length?r.rows.map(x=>`<tr><td>${x[0]}</td><td>${fm(x[1],2)}</td><td>$${x[2].toFixed(2)}</td><td>${fm(x[3],2)}</td></tr>`).join('')+`<tr><td><b>Total</b></td><td></td><td></td><td><b>${fm(r.bill,2)}</b></td></tr>`:'<tr><td colspan="4">Under the tax line, no tax owed.</td></tr>');}

/* ================= NBA TEAM ================= */
function viewNbaTeam(t,sub=''){const T=NBA_T,p=t.payroll,q=apSal(t),tr=nbaTier(p,t.ax),tx=nbaTax(p,t.rep),can=nbaCan(p,t.ax),hc=hardCapLine(t);
  const rank=NBA.slice().sort((a,b)=>b.payroll-a.payroll).findIndex(z=>z.id===t.id)+1;
  const deadSum=t.dead.reduce((a,d)=>a+d[1],0);
  const yearTot=[0,1,2,3,4].map(i=>t.p.reduce((a,r)=>a+(r[3+i]||0),0)+(i===0?deadSum:0));
  const yearN=[0,1,2,3,4].map(i=>t.p.filter(r=>r[3+i]!=null).length);
  const exp=t.p.filter(r=>r[4]==null).sort((a,b)=>b[3]-a[3]);
  const top=t.p.slice().sort((a,b)=>b[3]-a[3]);const big3=top.slice(0,3).reduce((a,r)=>a+r[3],0);
  const yrsHtml=NBA_YRS.map((y,i)=>`<th class="s" data-i="${i}">${y}</th>`).join('');
  return `${teamCrumb('nba',t,sub)}
  <div class="thead" style="${teamHead('nba',t.id)}"><div><div class="kicker">${t.conf}ern Conference, ${t.div} Division</div><h1 class="tn">${sub?t.name+' '+SUBLAB[sub].toLowerCase():t.name}</h1></div>
    <div class="chips"><span class="chip" style="--c:${TIER_COL[tr.k]}">${tr.label}</span>${hc?`<span class="chip" style="--c:#dc2626"><span>${TM('hard_cap','Hard-capped')}&nbsp;· ${hc===T.a1?'1st':'2nd'} apron</span></span>`:''}${t.rep?`<span class="chip out"><span>${TM('repeater','Repeater rates')}&nbsp;if taxed</span></span>`:''}</div></div>
  ${sub?'':`<div class="gauge">${gaugeNba(p,hc,teamCol('nba',t.id))}</div>`}
  <div class="grid g4" style="margin-top:8px">
    <div class="stat"><div class="lab">Tax payroll</div><div class="val">${fm(p)}</div><div class="sm">${ord(rank)} of 30, ${(p/T.cap*100).toFixed(0)}% of the cap</div></div>
    <div class="stat"><div class="lab">Luxury ${TM('tax','tax line')}</div><div class="val ${cls(T.tax-p)}">${fm(Math.abs(p-T.tax))}<small>${p>T.tax?' over':' under'}</small></div><div class="sm">Line: $200.428M</div></div>
    <div class="stat"><div class="lab">${hc?'Room to '+TM('hard_cap','hard cap'):'Room to '+TM('apron2','2nd apron')}</div><div class="val ${cls((hc||T.a2)-q)}">${fm((hc||T.a2)-q,2)}</div><div class="sm">Line: ${fm(hc||T.a2,3)}${t.ax>.02?`, counted on ${fm(q,2)} of ${TM('apron_salary','apron salary')}`:''}</div></div>
    <div class="stat"><div class="lab">Est. ${TM('tax','tax bill')}</div><div class="val">${tx.bill?fm(tx.bill):'$0'}</div><div class="sm">${tx.bill?'Total cost '+fm(p+tx.bill):'Not a taxpayer right now'}</div></div>
  </div>
  ${teamTabs('nba',t,sub)}`+(sub==='trade-deadline'?deadlineTeam(t):sub==='contracts'?`<p class="story">The ${nick(t.name)} have ${t.p.length} players under contract for 2026-27 totaling ${fm(yearTot[0]-deadSum)}${deadSum?`, plus ${fm(deadSum,2)} in dead money`:''}. ${exp.length} of those contracts expire after this season, and ${fm(yearTot[1])} is already committed for 2027-28.</p>

  <h2>Roster &amp; contracts</h2><p class="note">Salary by season. Blank = not under contract that season (free agent, or the deal ends). Click a column header to sort.</p>
  <div class="tablewrap"><table class="tb" id="roster"><thead><tr><th class="s" data-i="n">Player</th><th>Pos</th><th class="s" data-i="a">Age</th>${yrsHtml}<th>% of cap</th></tr></thead><tbody></tbody>
  <tfoot><tr class="tot"><td>Dead money</td><td></td><td></td><td>${fm(deadSum,2)}</td><td colspan="5" class="dim">${t.dead.length?t.dead.map(d=>esc(d[0])+' '+fm(d[1],2)).join(', '):'None'}</td></tr>
  <tr class="tot"><td>Total committed</td><td></td><td></td>${yearTot.map((v,i)=>`<td>${fm(v)}<div class="note">${yearN[i]} player${yearN[i]===1?'':'s'}</div></td>`).join('')}<td></td></tr></tfoot></table></div>
  <p class="note">Two-way contracts (don't count against the cap): ${t.tw.map(esc).join(', ')}. &nbsp;Exceptions: ${esc(t.exc)}.</p>

  <h2>Future commitments</h2><p class="note">Guaranteed and non-guaranteed salary already on the books for each season, against the salary cap (dashed). Caps after 2026-27 are projections.</p>
  <div class="chart">${barsSvg(yearTot.map((v,i)=>[NBA_YRS[i]+(i?'*':''),v,teamCol('nba',t.id),NBA_CAPS[i],i?.45:0]),{h:230})}</div>
  <p class="note">Big drops between seasons signal future cap flexibility; big totals relative to the dashed line mean the team is locked in.</p>
  `+faqList([top[0]&&[`Who has the biggest contract on the ${t.name}?`,`${esc(top[0][0])}, at ${fm(top[0][3],2)} in 2026-27 (${(top[0][3]/T.cap*100).toFixed(1)}% of the salary cap).`],
    [`How many ${t.name} contracts expire after this season?`,exp.length?`${exp.length}: ${exp.slice(0,4).map(r=>esc(r[0])).join(', ')}${exp.length>4?' and others':''}.`:`None. Every player under contract is signed beyond 2026-27.`],
    [`How much do the ${t.name} have committed for 2027-28?`,`${fm(yearTot[1])} across ${yearN[1]} player${yearN[1]===1?'':'s'}, against a projected cap of ${fm(NBA_CAPS[1])}.`]])
  :sub==='dead-money'?`<p class="story">The ${nick(t.name)} carry <b>${fm(deadSum,2)}</b> in dead money in 2026-27, ${(deadSum/T.cap*100).toFixed(1)}% of the salary cap. It counts toward the cap, the tax and the aprons just like a current player's salary.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>2026-27 dead money</th><th>% of cap</th></tr></thead><tbody>${t.dead.slice().sort((a,b)=>b[1]-a[1]).map(d=>`<tr><td>${esc(d[0])}</td><td>${fm(d[1],2)}</td><td>${(d[1]/T.cap*100).toFixed(1)}%</td></tr>`).join('')}</tbody>
  <tfoot><tr class="tot"><td>Total</td><td>${fm(deadSum,2)}</td><td>${(deadSum/T.cap*100).toFixed(1)}%</td></tr></tfoot></table></div>
  <h2>How dead money works</h2><p class="story">When a team waives a player, his remaining guaranteed salary stays on its books. The team can also use the ${TM('stretch','stretch provision')} to spread what's left over twice the remaining years plus one, which lowers each year's charge but keeps it on the books longer.</p>
  `+faqList([[`How much dead money do the ${t.name} have?`,`${fm(deadSum,2)} in 2026-27, ${(deadSum/T.cap*100).toFixed(1)}% of the salary cap.`],
    [`Who are the ${t.name} still paying?`,`${t.dead.slice().sort((a,b)=>b[1]-a[1]).slice(0,4).map(d=>esc(d[0])+' ('+fm(d[1],2)+')').join(', ')}.`],
    [`What is dead money in the NBA?`,`Salary still owed to players a team has waived. It counts against the cap, the luxury tax and the aprons until it's paid off.`]])
  :`<section class="tpanel" data-panel="">
  ${tldr(t)}
  ${writeup(t)}
  <a class="tmore" href="/nba/${slug(t.name)}/contracts">Every contract</a>
  </section>
  <section class="tpanel" data-panel="#picks" hidden>${nbaPicks(t)}</section>
  <section class="tpanel" data-panel="#options" hidden>
    <h2>What they can and can't do</h2>
  <div class="can"><div class="card"><h3>Available</h3><ul>${can.yes.map(x=>`<li class="yes">${x}</li>`).join('')}</ul></div><div class="card"><h3>Off the table</h3><ul>${can.no.map(x=>`<li class="no">${x}</li>`).join('')}${hc?`<li class="no">Can't exceed the ${hc===T.a1?'1st':'2nd'}-apron hard cap of ${fm(hc,3)}</li>`:''}</ul></div></div>
  <div class="card" style="margin-top:12px"><h3>Hard cap status</h3><p>${hc?`Hard-capped at the ${hc===T.a1?'first':'second'} apron, ${fm(hc,3)}, with ${fm(hc-q,2)} of room. ${hcWhy(t)?`How it happened: ${esc(hcWhy(t).charAt(0).toLowerCase()+hcWhy(t).slice(1))}.`:`JJNBA lists them as hard-capped but doesn't say which move did it.`}`:'Not hard-capped.'} <span class="note">(Updated ${DATA.asof}.)</span></p></div>

  <a class="tmore" href="/nba/${slug(t.name)}/trade-deadline">What they can trade for by Feb 11</a>
  </section>`);}
/* Most salary a team can take back for one outgoing salary, or for a package of n players. Follows the same rules as sideCheck. */
function maxBack(t,out,n=1){const T=NBA_T,left=apSal(t)-out,hc=hardCapLine(t)??Infinity;
  const same=Math.min(out,hc-left,n>1?T.a2-left:Infinity),more=Math.min(matchAllowed(out),T.a1-left,hc-left);
  return Math.max(0,same,more)}
function deadlineTeam(t){const T=NBA_T,nk=esc(nick(t.name)),p=t.payroll,q=apSal(t),hc=hardCapLine(t),tx=nbaTax(p,t.rep),over=q>=T.a1,done=DATA.asof>'2027-02-11',base='/nba/'+slug(t.name);
  const ps=t.p.slice().sort((a,b)=>b[3]-a[3]),f2=v=>fm(v,2),yrs=r=>r[4]==null?'Expiring':`Runs through ${NBA_YRS[r.slice(3).reduce((a,v,i)=>v!=null?i:a,0)]}`;
  const pl=r=>{const x=DATA.nbaPlayers.find(z=>z.tid===t.id&&z.n===r[0]);return x?`<a class="tl" href="/nba/player/${x.slug}">${esc(r[0])}</a>`:esc(r[0])};
  const rows=ps.filter(r=>r[3]>=2.5).slice(0,14),mid=ps.slice(2).filter(r=>r[3]>=5),exp=mid.filter(r=>r[4]==null),pair=mid.slice(0,2),pairOut=pair.reduce((a,r)=>a+r[3],0),pairIn=pair.length===2?maxBack(t,pairOut,2):0;
  const live=t.tpes.filter(x=>x[3]),dead=t.tpes.filter(x=>!x[3]),dt=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const cap=x=>Math.max(0,Math.min(x[1],(hc??Infinity)-q,x[4]?T.a1-q:Infinity)),top=live.slice().sort((a,b)=>cap(b)-cap(a))[0];
  const need=p-T.tax,dump=need>0?ps.filter(r=>r[3]>=need).slice(-1)[0]:null,ln=hc===T.a1?'first':'second',tr=(DATA.nbaTrades?DATA.nbaTrades.trades:[]).filter(x=>x.teams.some(y=>y.id===t.id));
  const rule=hc?`They're hard-capped at the ${ln} apron and have <b>${f2(hc-q)}</b> of room, so their salary can't grow by more than that in any trade.${over?` They're also over the first apron, so they can't take back more salary than they send out.`:''}`:over?`They're over the first apron, so they can't take back more salary than they send out unless the trade itself drops them below it.`:`They're ${f2(T.a1-q)} under the first apron, so they can take back more salary than they send out. Doing that would hard-cap them at the first apron for the rest of the season.`;
  const best=top&&cap(top)<1?`Their trade exceptions don't fit under that limit.`:top?`They can also add a player making up to <b>${f2(cap(top))}</b> with a ${TM('tpe','trade exception')}, without sending anyone back.`:`They have no trade exception they can use.`;
  const taxS=need>0?`They're ${f2(need)} over the tax line, with an estimated bill of ${fm(tx.bill)}.`:`They're ${f2(-need)} under the tax line.`;
  return `${done?'<p class="note"><b>The 2027 deadline has passed.</b> These numbers show where the team stands now.</p>':''}<p class="story">${done?'':`The NBA trade deadline is Thursday, February 11, 2027, at 3:00 pm ET. `}${rule} ${best} ${taxS}</p>
  <h2>What each contract can bring back</h2><p class="note">The most salary the ${nk} could take back for that player alone. Each row counts the ${over||hc?'aprons and any hard cap':'matching rules and the first apron'}, using today's payroll.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>2026-27</th><th style="text-align:left">Contract</th><th>Most they can take back</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${pl(r)}</td><td>${f2(r[3])}</td><td style="text-align:left;font-family:var(--body)">${yrs(r)}</td><td><b>${f2(maxBack(t,r[3]))}</b></td></tr>`).join('')}</tbody></table></div>
  <p class="note">Some players can't be traded yet because of when they signed, and a few can block a trade. The site doesn't mark those.</p>
  ${pair.length===2&&pairIn>0?`<h2>Combining salaries</h2><p class="story">Outside their two highest-paid players, the biggest pair is ${pl(pair[0])} and ${pl(pair[1])}: ${f2(pairOut)} together, which could bring back up to <b>${f2(pairIn)}</b>. ${hc?'':'Combining players in a trade would hard-cap them at the second apron.'}${exp.length?` Their largest expiring ${exp.length>1?'deals':'deal'} in that group: ${exp.slice(0,3).map(r=>`${pl(r)} (${f2(r[3])})`).join(', ')}.`:''}</p>`:''}
  <h2>Exceptions they can use</h2>${live.length||t.mle||t.bae?`<table class="brk exc"><tr><th>Exception</th><th>Amount</th><th>Expires</th></tr>${live.map(x=>`<tr><td>Trade exception${x[0]?` (${esc(x[0])})`:''}</td><td>${f2(x[1])}${cap(x)<x[1]-.005?`<br><span class="dim">${f2(cap(x))} fits</span>`:''}</td><td>${x[0]?dt(x[2]):'Not listed yet'}</td></tr>`).join('')}${t.mle?`<tr><td>${esc(t.mle[0])} mid-level</td><td>${f2(t.mle[1])}</td><td>End of season</td></tr>`:''}${t.bae?`<tr><td>Bi-annual</td><td>${f2(t.bae)}</td><td>End of season</td></tr>`:''}</table>`:`<p class="story">None left.</p>`}
  ${live.some(x=>x[4])?`<p class="note">Using a trade exception from last season (any that expires before July) hard-caps the team at the first apron.</p>`:''}${dead.length?`<p class="note">They also hold ${dead.map(x=>`${f2(x[1])} (${esc(x[0])})`).join(', ')} from last season, which can't be used while they're over the first apron.</p>`:''}
  <h2>The tax math</h2><p class="story">${need>0?`Getting under the line means shedding ${f2(need)} and would save about ${fm(tx.bill)} in tax. ${dump?`The smallest contract that does it alone is ${pl(dump)} at ${f2(dump[3])}, if another team takes him and sends no salary back.`:'No single contract is big enough to do it alone.'}`:need>-8?`Taking back more than ${f2(-need)} in extra salary would make them a taxpayer.`:`The tax isn't a concern: they could add ${f2(-need)} in salary before reaching the line.`}</p>
  ${tr.length?`<h2>Their trades so far</h2><ul class="story">${tr.map(x=>`<li>${dt(x.date)}: ${esc(x.title)}</li>`).join('')}</ul><a class="tmore" href="/nba/trades">What each trade did to payroll</a>`:''}
  <p style="margin:24px 0 0"><a class="btn nba" href="/trade#${t.id}">Build a ${nk} trade</a></p>
  ${faqList([[`Can the ${nk} take back more salary than they send out?`,over?`No, not while they're over the first apron. They can match dollar for dollar or take back less.`:hc?`Yes, within the matching rules, but they're hard-capped at the ${ln} apron and can't add more than ${f2(hc-q)}.`:`Yes, as long as they finish under the first apron. They have ${f2(T.a1-q)} of room below it.`],
    [`Do the ${nk} have a trade exception?`,live.length?`Yes, ${live.length}. The largest is ${f2(live[0][1])}${live[0][0]?` from the ${esc(live[0][0])} trade`:''}${cap(live[0])<live[0][1]-.005?`, though only ${f2(cap(live[0]))} fits under their hard cap or the first apron`:''}.`:dead.length?`Only from last season, and teams over the first apron can't use those.`:`No.`],
    [`When is the 2027 NBA trade deadline?`,`Thursday, February 11, 2027, at 3:00 pm ET. See <a href="/deadline">where all 30 teams stand</a>.`]])}`}
function mountNbaTeam(t){let sortI=0,dir=-1;const T=NBA_T;if(!$('#roster')){const b=$('#toTrade');if(b)b.onclick=()=>{state.tradeA=t.id;state.selA=new Set();if(state.tradeB===t.id)state.tradeB=t.id==='BKN'?'MEM':'BKN';state.selB=new Set()};return}
  const draw=()=>{const rows=t.p.slice().sort((a,b)=>{if(sortI==='n')return dir*a[0].localeCompare(b[0]);if(sortI==='a')return dir*(a[2]-b[2]);return dir*((a[3+sortI]||0)-(b[3+sortI]||0))});
    $('#roster tbody').innerHTML=rows.map(r=>`<tr><td>${PL(t.id,r[0])}${r[4]==null?' <span class="chip" style="--c:#94a3b8;font-size:9.5px">expiring</span>':''}</td><td>${r[1]}</td><td>${r[2]}</td>${[0,1,2,3,4].map(i=>`<td class="${r[3+i]==null?'dim':''}">${r[3+i]==null?'—':fm(r[3+i],2)}</td>`).join('')}<td>${(r[3]/T.cap*100).toFixed(1)}%</td></tr>`).join('');};
  draw();$$('#roster th.s').forEach(th=>th.onclick=()=>{const i=th.dataset.i;const ni=isNaN(+i)?i:+i;if(sortI===ni)dir*=-1;else{sortI=ni;dir=ni==='n'?1:-1}draw()});
  if($('#toTrade'))$('#toTrade').onclick=()=>{state.tradeA=t.id;state.selA=new Set();if(state.tradeB===t.id)state.tradeB=t.id==='BKN'?'MEM':'BKN';state.selB=new Set()};}

/* ================= NFL LEAGUE ================= */
function nflRollover(){const pos=NFL.filter(t=>t.space>0),tot=pos.reduce((a,t)=>a+t.space,0),top=NFL.slice().sort((a,b)=>b.space-a.space).slice(0,3),neg=NFL.filter(t=>t.space<=0).length;
  return `<h2 id="nfl-rollover">What happens to this year's leftover cap?</h2>
  <p class="lede" style="max-width:68ch">Nothing is wasted. Any 2026 cap space a team doesn't use can ${TM('rollover','roll over')} into 2027 and gets added to next year's cap, dollar for dollar, with no limit.</p>
  <div class="grid g3">
    <div class="card"><h3>The deadline</h3><p>The team tells the league in writing how much room it wants to carry over. The notice is due by 4:00 pm New York time on the day after its final regular-season game. Teams can carry all of it or only part, and almost every team carries all of it.</p></div>
    <div class="card"><h3>Why it shrinks before then</h3><p>Once the season starts, everyone counts against the cap, including injured reserve and the practice squad. Every injury replacement or late signing eats into the room. If a team has less room at the deadline than it asked to carry, the carryover drops to whatever's left.</p></div>
    <div class="card"><h3>Where it shows up</h3><p>Carried-over room is added to the base cap to make next year's <b>adjusted cap</b>. That's why teams start the new league year with different limits even though the base cap is the same for everyone.</p></div>
  </div>
  <div class="grid g4" style="margin-top:14px">
    <div class="stat"><div class="lab">Unused 2026 room right now</div><div class="val">${fm(tot,0)}</div><div class="sm">${neg?`Across ${pos.length} teams with space; ${neg} at or over the line`:`All ${NFL.length} teams, totaled`}</div></div>
    ${top.map(t=>`<div class="stat"><div class="lab">${t.name}</div><div class="val">${fm(t.space)}</div><div class="sm">Would add this to its 2027 cap if the season ended today</div></div>`).join('')}
  </div>
  <p class="note">The 2027 numbers on this site already count this leftover room, so don't add it again. Unspent cap isn't unspent cash: teams still must pay at least 90% of the cap in cash over each multi-year period (see the cash floor below).</p>`}
function viewNFL(){const most=NFL.slice().sort((a,b)=>b.space-a.space)[0];const dead=NFL.reduce((a,t)=>a+t.dead,0);
  return `<section class="hero"><h1>Every dollar counts,<br>just not always this year.</h1>
  <p class="lede">The NFL has a <b>hard cap</b>: no team may exceed it, ever. But because signing bonuses are spread across a contract and unused room rolls forward, the real game is <i>when</i> money hits the books.</p></section>
  <div class="ttools">${[['/nfl/cap-mechanic','Be a Cap Mechanic','Cut, trade and restructure to fix a team'],['/nfl/free-agents','2027 free agents','Every position, sortable'],['/nfl/2027-cap-space','2027 cap space','All 32 teams ranked'],['/nfl/incentives','Incentive Watch','Who can still cash in']].map(([h,a,b])=>`<a href="${h}"><b>${a}</b><span>${b}</span></a>`).join('')}</div>
  ${subnav([['nfl-board','League board'],['nfl-rollover','Leftover cap'],['nfl-learn','How it works'],['nfl-tools','Restructure simulator'],['nfl-tags','Franchise tags'],['nfl-glossary','Glossary']])}
  <div class="grid g4">
    <div class="stat"><div class="lab">2026 salary cap</div><div class="val">$301.2M</div><div class="sm">+$22.0M vs 2025</div></div>
    <div class="stat"><div class="lab">Most 2026 space</div><div class="val">${fm(most.space)}</div><div class="sm">${most.name}</div></div>
    <div class="stat"><div class="lab">League dead cap</div><div class="val">${fm(dead,0)}</div><div class="sm">For players no longer on rosters</div></div>
    <div class="stat"><div class="lab">Projected over 2027 cap</div><div class="val">${NFL.filter(t=>t.eff27<0).length} teams</div><div class="sm">Counting a full roster and draft class</div></div>
  </div>
  <h2 id="nfl-board">League board</h2><p class="note">Cap space by team, as of ${DATA.asof}. Click any team for its full page.</p>
  <div class="toolbar"><div class="seg" id="nflView">${[['2026','2026 space'],['2027','2027 effective'],['dead','Dead cap']].map(([v,l])=>`<button data-v="${v}" class="${state.nflView===v?'on':''}">${l}</button>`).join('')}</div><div class="seg" id="nflConf">${['All','AFC','NFC'].map(c=>`<button data-v="${c}" class="${state.nflConf===c?'on':''}">${c}</button>`).join('')}</div></div>
  <div class="chart" id="nflChart"></div>
  <div class="tablewrap" style="margin-top:14px"><table class="tb" id="nflTable"></table></div>
  <p class="note"><b><a href="/nfl/2027-cap-space">2027 cap space for all 32 teams</a></b>, with cut candidates, restructures and pending free agents.</p><p class="note">"Effective" 2027 space assumes a full 51-man roster plus the projected rookie class, on a $327M projected base. Both 2027 figures already include Over The Cap's estimate of the 2026 room each team will carry over. The real carryover is set after the season. ${TM('rollover','How rollover works')}.</p>
  ${nflRollover()}
  <h2 id="nfl-learn">How it works</h2>
  <div class="grid g3">
    <div class="card"><h3>The hard line</h3><p>The cap is set from projected league revenue, with players receiving roughly 48%. Teams must be under it when the league year opens and stay under all season. There's no tax option.</p></div>
    <div class="card"><h3>Adjusted cap</h3><p>A team's real limit is the base cap plus unused space rolled over from last year, plus or minus incentive adjustments. That's why many teams have more than $301.2M to work with.</p></div>
    <div class="card"><h3>Top 51, then everyone</h3><p>In the offseason only the 51 largest cap hits count. Once the season starts, everyone counts: the 53-man roster, practice squad and injured reserve.</p></div>
  </div>
  <p class="note" style="margin-top:20px"><b><a href="/nfl/how-the-cap-works">New to the cap? Follow one contract from signing to release</a></b></p><h3 style="margin-top:24px">Anatomy of a cap hit</h3>
  <div class="ladder">${[['Base salary','Paid weekly during the season and counted in the year it\'s paid. Often only partly guaranteed.'],['Signing bonus','Paid up front but prorated evenly over the contract, up to five years. A $50M bonus on a 5-year deal counts $10M a year.'],['Roster / option bonus','Due on a set date if the player is on the roster. Option bonuses can be prorated like signing bonuses.'],['Workout bonus','Paid for attending offseason workouts.'],['Incentives','"Likely to be earned" incentives count now; "not likely" don\'t. Mismatches settle against next year\'s cap.']].map(r=>`<div class="rung" style="grid-template-columns:190px 1fr"><div class="nm">${r[0]}</div><div class="ds">${r[1]}</div></div>`).join('')}</div>
  <div class="grid g3" style="margin-top:14px">
    <div class="card"><h3>Dead cap</h3><p>Cut or trade a player and his remaining prorated bonus accelerates onto the cap immediately. A post-June 1 designation splits it across this year and next.</p></div>
    <div class="card"><h3>Restructures &amp; void years</h3><p>Converting base salary into a signing bonus spreads it over the remaining years, freeing room now and pushing charges later. Void years stretch the proration; when they void, the rest becomes dead cap.</p></div>
    <div class="card"><h3>Cash floor</h3><p>Teams must actually spend: the CBA requires at least 90% of the cap in cash over multi-year periods (2024–26, then 2027–30). Shortfalls go to players.</p></div>
  </div>
  <div class="chart" style="margin-top:14px" id="nflHist"></div><p class="note">NFL salary cap per team. 2027 is Over The Cap's projection. The 2021 drop reflects pandemic revenue losses.</p>
  <h2 id="nfl-tools">Restructure simulator</h2><p class="note">How converting base salary to a signing bonus creates room now and what it costs later. Restructures usually happen in the offseason; this is illustrative.</p>
  <div class="grid g2"><div class="tool">
      <label>Team</label><select id="rsTeam">${NFL.map(t=>`<option value="${t.id}">${t.name}</option>`).join('')}</select>
      <label>Player's base salary: <span class="mono" id="rsBv"></span></label><input type="range" id="rsB" min="5" max="60" step="0.5" value="30">
      <label>Keep as base salary (≈ veteran minimum): <span class="mono" id="rsKv"></span></label><input type="range" id="rsK" min="1" max="10" step="0.1" value="1.3">
      <label>Contract years remaining incl. this one (max 5): <span class="mono" id="rsYv"></span></label><input type="range" id="rsY" min="2" max="5" step="1" value="4">
      <div class="out" id="rsOut"></div><div class="note" id="rsSub"></div></div>
    <div class="tool"><h3>Where the money lands</h3><div id="rsChart"></div><p class="note">The converted amount is paid now in cash but booked evenly across the remaining years. If the player is cut or the deal voids early, the rest accelerates into dead cap.</p></div></div>
  <h2 id="nfl-tags">2026 franchise &amp; transition tags</h2><p class="note">A one-year tender on one pending free agent per team. Non-exclusive franchise tag: other teams can sign him, but the original club can match or take two first-round picks.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Position</th><th>Franchise (non-excl.)</th><th>Transition</th><th>% of cap</th></tr></thead><tbody>${NFL_TAGS.map(r=>`<tr><td>${r[0]}</td><td>${fm(r[1],3)}</td><td>${r[2]?fm(r[2],3):'—'}</td><td>${(r[1]/NFL_CAP*100).toFixed(1)}%</td></tr>`).join('')}</tbody></table></div>
  <h2 id="nfl-glossary">Glossary</h2>
  ${[['Rollover','Unused cap space can be carried into the next league year if the team declares it.'],['Post-June 1 cut','Releasing a player after June 1 (or designating up to two before then) splits accelerated dead cap: this year\'s proration stays, and the rest hits next year.'],['Fifth-year option','First-round picks sign four-year rookie deals; teams can add a fifth year at a price tiered by playing time and Pro Bowls.'],['Guarantees','Most NFL contracts are not fully guaranteed. Guaranteed at signing, injury-only and vesting guarantees matter more than headline value.'],['Effective cap space','Cap space after filling a 51-man roster and signing draft picks; a truer measure of spendable room in the offseason.'],['Exclusive franchise tag','Pays at least the average of the top five salaries at the position (or 120% of prior salary), and the player can\'t negotiate with anyone else.'],['Transition tag','Pays the average of the top 10 salaries at the position; the original team gets a right of first refusal but no draft compensation.']].map(g=>`<details class="gl"><summary>${g[0]}</summary><div class="bd"><p>${g[1]}</p></div></details>`).join('')}`;}
function mountNFL(){drawNflHist();drawNflChart();drawNflTable();bindJumps();['rsB','rsK','rsY'].forEach(id=>$('#'+id).oninput=rsCalc);$('#rsTeam').onchange=rsCalc;rsCalc();
  $('#nflView').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.nflView=b.dataset.v;$('#nflView').querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b));drawNflChart()});
  $('#nflConf').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.nflConf=b.dataset.v;$('#nflConf').querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b));drawNflChart();drawNflTable()});}
function drawNflHist(){$('#nflHist').innerHTML=barsSvg(NFL_HIST.map(([y,v])=>[String(y)+(y===2027?'*':''),v,y===2027?'#a7f3d0':'#059669']),{h:200})}
function drawNflChart(){const v=state.nflView;const key=v==='2026'?'space':v==='2027'?'eff27':'dead';
  const teams=NFL.filter(t=>state.nflConf==='All'||t.conf===state.nflConf).sort((a,b)=>b[key]-a[key]);
  const sm=innerWidth<700,W=sm?400:1100,L=sm?104:180,R=sm?50:70,rowH=sm?24:21,top=24,H=top+teams.length*rowH+20,FN=sm?12:12.5,FV=sm?10.5:11;
  const vals=teams.map(t=>t[key]);const lo=Math.min(0,...vals),hi=Math.max(...vals);
  /* negative bars get their value label on the left, so leave room for it between the names and the bars */
  const PL=L+(lo<0?(sm?46:62):0);const x=z=>PL+(z-lo)/(hi-lo||1)*(W-PL-R);let s=`<svg viewBox="0 0 ${W} ${H}" style="min-width:0">`;
  const step=sm?(hi-lo>150?50:hi-lo>60?25:10):(hi-lo>150?25:10);for(let g=Math.ceil(lo/step)*step;g<=hi;g+=step)s+=`<line x1="${x(g)}" x2="${x(g)}" y1="${top-4}" y2="${H-14}" stroke="${g===0?'#0f172a':'#eef1f5'}"/><text x="${x(g)}" y="${H-2}" font-size="10.5" text-anchor="middle" fill="#94a3b8" font-family="Hanken Grotesk,sans-serif">${g<0?'−':''}$${Math.abs(g)}M</text>`;
  teams.forEach((t,i)=>{const y=top+i*rowH,val=t[key];const col=teamCol('nfl',t.id);
    s+=`<g class="row" data-team="#nfl-${t.id.toLowerCase()}" data-id="${t.id}"><rect class="bg" x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent"/><text x="${L-10}" y="${y+rowH/2+4.5}" font-size="${FN}" text-anchor="end" font-family="Hanken Grotesk,sans-serif" font-weight="500">${sm?nick(t.name):t.name}</text><rect x="${Math.min(x(0),x(val))}" y="${y+4}" width="${Math.max(Math.abs(x(val)-x(0)),1)}" height="${rowH-8}" rx="3" fill="${col}"/><text x="${val<0?x(val)-5:x(val)+5}" y="${y+rowH/2+4}" font-size="${FV}" text-anchor="${val<0?'end':'start'}" fill="#64748b" font-family="Hanken Grotesk,sans-serif">${fm(val)}</text></g>`});
  $('#nflChart').innerHTML=s+'</svg>';
  $('#nflChart').querySelectorAll('.row').forEach(g=>{const t=nflById[g.dataset.id];g.addEventListener('mousemove',e=>showTip(e,`<b>${t.name}</b><br>2026 space ${fm(t.space)}<br>Dead cap ${fm(t.dead)}<br>2027 eff. space ${fm(t.eff27)}`));g.addEventListener('mouseleave',hideTip);g.addEventListener('click',()=>{hideTip();go(g.dataset.team)})});}
function drawNflTable(){const cols=[['name','Team'],['space','2026 space'],['adj','Adjusted cap'],['active','Active spend'],['dead','Dead cap'],['deadPct','Dead %'],['n','Signed'],['space27','2027 space'],['eff27','2027 eff.']];
  const rows=NFL.filter(t=>state.nflConf==='All'||t.conf===state.nflConf).map(t=>({...t,deadPct:t.dead/t.adj*100}));const k=state.nflSort,d=state.nflDir;
  rows.sort((a,b)=>typeof a[k]==='string'?d*a[k].localeCompare(b[k]):d*(a[k]-b[k]));
  $('#nflTable').innerHTML=`<thead><tr>${cols.map(([c,l])=>`<th class="s ${k===c?'sorted':''}" data-k="${c}">${l}${k===c?(d>0?' ▲':' ▼'):''}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="link" data-team="#nfl-${r.id.toLowerCase()}"><td>${TL('nfl',r)}</td><td class="${cls(r.space)}">${fm(r.space)}</td><td>${fm(r.adj)}</td><td>${fm(r.active)}</td><td>${fm(r.dead)}</td><td>${r.deadPct.toFixed(1)}%</td><td>${r.n}</td><td class="${cls(r.space27)}">${fm(r.space27)}</td><td class="${cls(r.eff27)}">${fm(r.eff27)}</td></tr>`).join('')}</tbody>`;
  $('#nflTable').querySelectorAll('th').forEach(th=>th.onclick=()=>{const c=th.dataset.k;if(state.nflSort===c)state.nflDir*=-1;else{state.nflSort=c;state.nflDir=c==='name'?1:-1}drawNflTable()});
  $('#nflTable').querySelectorAll('tbody tr').forEach(tr=>tr.onclick=e=>{if(!e.target.closest('a'))go(tr.dataset.team)});}
function rsCalc(){const B=+$('#rsB').value;const K=Math.min(+$('#rsK').value,B);const Y=+$('#rsY').value;const conv=B-K,per=conv/Y,saved=conv-per;const t=nflById[$('#rsTeam').value];
  $('#rsBv').textContent=fm(B);$('#rsKv').textContent=fm(K);$('#rsYv').textContent=Y+' yrs';
  $('#rsOut').innerHTML=fs(saved)+' <span style="font-size:15px;font-weight:600">cap room this year</span>';
  $('#rsSub').innerHTML=`Converts ${fm(conv)} into a bonus booked at ${fm(per)}/yr. ${t?`${t.name}: ${fm(t.space)} → <b>${fm(t.space+saved)}</b>.`:''} Adds ${fm(per)} to each of the next ${Y-1} cap years.`;
  const W=600,H=170,bw=(W-60)/Y,max=Math.max(B,per+2);let s=`<svg viewBox="0 0 ${W} ${H}">`;
  for(let i=0;i<Y;i++){const x=40+i*bw+bw*.2,w=bw*.6,before=i===0?B:0,after=(i===0?K:0)+per,sc=v=>v/max*(H-50);
    if(i===0)s+=`<rect x="${x}" y="${H-30-sc(before)}" width="${w/2-2}" height="${sc(before)}" fill="#e2e8f0"/><text x="${x+w/4}" y="${H-34-sc(before)}" font-size="10.5" text-anchor="middle" font-family="Hanken Grotesk,sans-serif">${fm(before)}</text>`;
    const ax=i===0?x+w/2+2:x,aw=i===0?w/2-2:w;s+=`<rect x="${ax}" y="${H-30-sc(after)}" width="${aw}" height="${sc(after)}" fill="#059669"/><text x="${ax+aw/2}" y="${H-34-sc(after)}" font-size="10.5" text-anchor="middle" font-family="Hanken Grotesk,sans-serif">+${fm(after)}</text><text x="${x+w/2}" y="${H-12}" font-size="11.5" text-anchor="middle" fill="#64748b" font-family="Hanken Grotesk,sans-serif">Year ${i+1}</text>`}
  $('#rsChart').innerHTML=s+`</svg><div class="legend"><span><i style="background:#e2e8f0"></i>Cap hit before</span><span><i style="background:#059669"></i>Cap hit after restructure</span></div>`;}

/* ================= NFL TEAM ================= */
function nflFuture(t){const f=t.fut;if(!f)return '';const ys=Object.keys(f).sort();
  const bars=barsSvg(ys.map(y=>[y+(y>'2026'?'*':''),f[y][0],teamCol('nfl',t.id),NFL_FUT_CAPS[y],y>'2026'?.45:0]),{h:230});
  const C=t.cash||{};const hasC=Object.keys(C).length>0;
  const rows=ys.map(y=>{const c=NFL_FUT_CAPS[y],v=f[y][0],k=C[y]?C[y][1]:null;return `<tr><td>${y}${y>'2026'?'*':''}</td><td>${fm(v)}</td>${hasC?`<td>${k!=null?fm(k):'<span class="dim">n/a</span>'}</td>`:''}<td class="ph-hide">${f[y][1]}</td><td class="ph-hide">${c?fm(c):'<span class="dim">not projected</span>'}</td><td class="${c?cls(c-v):''}">${c?fs(c-v):'<span class="dim">n/a</span>'}</td></tr>`}).join('');
  return `<h2>Committed money by year</h2><p class="note">Every dollar already on the books for each season (signed contracts plus dead cap), against the base cap (dashed). Contracts run out to ${ys[ys.length-1]}.</p>
  <div class="chart">${bars}</div>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Season</th><th>Committed</th>${hasC?'<th>Cash due</th>':''}<th class="ph-hide">Players signed</th><th class="ph-hide">Base cap</th><th>Room vs base cap</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="note">*2027 and 2028 caps are Over The Cap projections; the league hasn't projected beyond that. Later years look roomy mostly because few players are signed that far out, not because the team has saved money. Room here is before rollover, the rookie class and filling out the roster, so it's higher than ${TM('eff_space','effective space')}.</p>
  ${hasC&&C['2026']?cashNote(t,C):''}`}
function cashNote(t,C){const cap=t.fut&&t.fut['2026']?t.fut['2026'][0]:t.adj,k=C['2026'][1],d=k-cap;
  return `<p class="note"><b>Cash due vs cap.</b> The cap counts a signing bonus a little each year; the player gets the cash up front. So cash due is what the team actually pays out in a season, including dead cap. In 2026 the ${t.name.split(' ').pop()} pay ${fm(k)} in cash against ${fm(cap)} on the cap, ${fm(Math.abs(d))} ${d>=0?'more':'less'}${d>=0?', mostly bonuses paid now and charged to later years':', because bonuses paid in earlier years still count on this year\'s cap'}.</p>`}
const SUBLAB={'':'Overview',roster:'Roster','dead-cap':'Dead cap','2027':'2027 cap',contracts:'Contracts','dead-money':'Dead money','trade-deadline':'Trade deadline'};
function teamTitle(lg,t,sub){const n=t.name;if(lg==='nfl')return sub==='2027'?n+' 2027 Cap Space, Cuts & Free Agents':sub==='roster'?n+' Roster Cap Hits 2026':sub==='dead-cap'?n+' Dead Cap 2026: Every Charge':n+' Salary Cap 2026: Space & Dead Cap';
  return sub==='contracts'?n+' Contracts & Salaries 2026-27':sub==='trade-deadline'?n+' Trade Deadline 2027':sub==='dead-money'?n+' Dead Money 2026-27':n+' Salary Cap & Payroll 2026-27'}
function teamTabs(lg,t,cur){const base='/'+lg+'/'+slug(t.name);
  const T=lg==='nfl'?[['','Overview'],['roster','Roster'],['dead-cap','Dead cap'],['2027','2027 cap'],['#picks','Draft picks']]
    :[['','Overview'],['contracts','Contracts'],['trade-deadline','Trade deadline'],...(t.dead.length?[['dead-money','Dead money']]:[]),['#picks','Draft picks'],['#options','What they can do']];
  return `<nav class="ttabs" aria-label="${esc(t.name)} sections">${T.map(([k,l])=>{const href=k.startsWith('#')?base+k:k?base+'/'+k:base;return `<a href="${href}" data-tab="${k}"${!k.startsWith('#')&&k===cur?' class="on"':''}>${l}</a>`}).join('')}</nav>`}
function teamCrumb(lg,t,sub){const base='/'+lg+'/'+slug(t.name);return `<div class="crumb"><a href="/">Home</a> / <a href="/${lg}">${lg.toUpperCase()}</a> / ${sub?`<a href="${base}">${t.name}</a> / ${SUBLAB[sub]}`:t.name}</div>`}
function setPanel(){const ps=$$('#app .tpanel');if(!ps.length)return;const h=location.hash;const want=ps.some(p=>p.dataset.panel===h)?h:'';
  ps.forEach(p=>p.hidden=p.dataset.panel!==want);$$('#app .ttabs a').forEach(a=>{const k=a.dataset.tab;if(k===''||k.startsWith('#'))a.classList.toggle('on',k===want)})}
addEventListener('hashchange',setPanel);
/* Draft picks. DATA.picks.nba rows: [year, round, text, can be traded, unlikely to convey]; .nfl rows: [year, round, original team, compensatory] */
const PKS=(lg,id)=>(((DATA.picks||{})[lg]||{}).teams||{})[id]||[];
const rdN=r=>ord(r)+'-rounder';
/* from = the team sending it, so "own" still makes sense once the pick moves */
const pkLab=(r,from)=>{const x=r[2].replace(/^(Own|Better|Worse|From|Second|Third)/,m=>m.toLowerCase()),l=`${r[0]} ${r[1]===1?'1st':'2nd'}: ${x}`.replace(': from ',' from ');return from?l.replace(/: own/,' from '+from).replace(/\bown\b/g,from):l.replace(/: own/,'')};
const pkDate=lg=>new Date(DATA.picks[lg].asof+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
function nbaPicks(t){const P=PKS('nba',t.id),nk=esc(nick(t.name));if(!P.length)return '<p class="note">No pick data yet.</p>';
  const f=P.filter(r=>r[1]===1),s2=P.filter(r=>r[1]===2),ys=[...new Set([2027,2028,2029,2030,2031,2032,2033].concat(P.map(r=>r[0])))].sort(),n=(a,w)=>a.length+' '+w+(a.length===1?'':'s');
  const cell=L=>L.length?`<ul class="pks">${L.map(r=>`<li${r[3]?'':' class="off"'}>${esc(r[2])}${r[4]?' <span class="dim">(unlikely to change hands)</span>':''}${r[3]===2?' <span class="dim">(trade status not listed)</span>':''}${r[3]?'':' <span class="dim">(can\'t be traded)</span>'}</li>`).join('')}</ul>`:'<span class="dim">None</span>';
  return `<h2>Draft picks</h2><p class="story">The ${nk} hold <b>${n(f,'first-round pick')}</b> and <b>${n(s2,'second-round pick')}</b> through 2033. ${P.some(r=>!r[3])?`They can trade ${n(f.filter(r=>r[3]),'first')} and ${n(s2.filter(r=>r[3]),'second')} of those right now.`:'All of them can be traded.'}</p>
  <p style="margin:0 0 12px"><a class="btn nba" href="/trade#${t.id}">Use them in a trade</a></p>
  <div class="tablewrap"><table class="tb pkt"><thead><tr><th>Draft</th><th>1st round</th><th>2nd round</th></tr></thead><tbody>${ys.map(y=>`<tr><td>${y}</td><td>${cell(f.filter(r=>r[0]===y))}</td><td>${cell(s2.filter(r=>r[0]===y))}</td></tr>`).join('')}</tbody></table></div>
  <p class="note"><b>Own</b> is the team's own pick. <b>Protected</b> means the original team keeps it if it lands in that range. <b>Better of</b> and <b>worse of</b> are swaps: which pick they get depends on where each one lands in the draft. Picks from <a href="https://jjnba.com/" rel="noopener">JJNBA</a>, as of ${pkDate('nba')}.</p>`}
function nflPicks(t){const P=PKS('nfl',t.id),nk=esc(nick(t.name)),T=id=>nflById[id]?nick(nflById[id].name):id;if(!DATA.picks||!DATA.picks.nfl)return '<p class="note">No pick data yet.</p>';
  const reg=P.filter(r=>!r[3]),comp=P.filter(r=>r[3]),got=reg.filter(r=>r[2]!==t.id),away=[];NFL.forEach(z=>{if(z.id!==t.id)PKS('nfl',z.id).forEach(r=>{if(r[2]===t.id&&!r[3])away.push([r[1],z.id])})});away.sort((a,b)=>a[0]-b[0]);
  const tl=id=>`<a href="/nfl/${slug(nflById[id].name)}">${esc(T(id))}</a>`;
  return `<h2>2027 draft picks</h2><p class="story">The ${nk} hold <b>${reg.length} pick${reg.length===1?'':'s'}</b> in the 2027 draft${got.length?`, including ${got.length} from other teams`:''}.${away.length?` They've traded away ${away.length} of their own.`:' They still have all seven of their own.'}</p>
  <div class="tablewrap"><table class="tb pkt"><thead><tr><th>Round</th><th>Picks they hold</th><th>Traded away</th></tr></thead><tbody>${[1,2,3,4,5,6,7].map(k=>{const L=reg.filter(r=>r[1]===k).sort((a,b)=>(b[2]===t.id)-(a[2]===t.id)),A=away.filter(r=>r[0]===k);
    return `<tr><td>${ord(k)}</td><td>${L.length?`<ul class="pks">${L.map(r=>`<li>${r[2]===t.id?'Own':'From the '+tl(r[2])}</li>`).join('')}</ul>`:'<span class="dim">None</span>'}</td><td>${A.length?`<span class="dim">To the </span>${A.map(r=>tl(r[1])).join(', ')}`:'<span class="dim">—</span>'}</td></tr>`}).join('')}</tbody></table></div>
  ${comp.length?`<p class="note"><b>Projected extra picks:</b> ${[...new Set(comp.map(r=>r[1]))].map(k=>{const c=comp.filter(r=>r[1]===k).length;return (c>1?c+' in the ':'')+ord(k)+' round'}).join(', ')}. The league gives these to teams that lost free agents and makes them official around March. They can't be traded until then.</p>`:''}
  <p class="note">Trades are closed until the new league year starts in March. Some late-round picks have conditions and could still change. Only the 2027 draft is tracked for now. Pick ownership from <a href="https://www.tankathon.com/nfl/full-draft" rel="noopener">Tankathon</a>, checked against <a href="https://overthecap.com/draft" rel="noopener">Over The Cap</a>, as of ${pkDate('nfl')}.</p>`}
/* second-level tabs inside a page; the open tab is kept in the URL so it can be shared */
const spTabs=(label,L)=>`<div class="sptabs" role="tablist" aria-label="${esc(label)}">${L.map(([k,l],i)=>`<button type="button" role="tab" data-sp="${k}" aria-selected="${!i}">${l}</button>`).join('')}</div>`;
const spPanel=(k,html,first)=>`<section class="spanel" role="tabpanel" data-spanel="${k}"${first?'':' hidden'}>${html}</section>`;
function setSp(k){const ps=$$('#app .spanel');if(!ps.length)return;if(!ps.some(p=>p.dataset.spanel===k))k=ps[0].dataset.spanel;
  ps.forEach(p=>p.hidden=p.dataset.spanel!==k);$$('#app .sptabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.sp===k))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sp]');if(!b)return;const k=b.dataset.sp;setSp(k);history.replaceState(null,'',location.pathname+(k===$$('#app .spanel')[0].dataset.spanel?'':'#'+k));
  const bar=$('#app .sptabs'),on=bar.querySelector('[aria-selected="true"]');on.scrollIntoView({block:'nearest',inline:'center'});if(!b.closest('.sptabs'))bar.scrollIntoView({block:'start'})});
const faqList=qs=>`<h2 id="questions">Common questions</h2><div class="faq">${qs.filter(Boolean).map(([q,a])=>`<div class="qa"><h3>${esc(q)}</h3><p>${a}</p></div>`).join('')}</div>`;
function viewNflTeam(t,sub=''){const rank=NFL.slice().sort((a,b)=>b.space-a.space).findIndex(z=>z.id===t.id)+1;const rank27=NFL.slice().sort((a,b)=>b.eff27-a.eff27).findIndex(z=>z.id===t.id)+1;
  const tot26=Math.max(t.adj,NFL_CAP),s27=Math.max(t.space27,0),tot27=Math.max(t.active27+t.dead27+s27,NFL_CAP27);
  const players=t.p.slice().sort((a,b)=>b[1]-a[1]);const top=players[0];
  const spikes=t.no27?[]:players.filter(r=>r[4]!=null&&r[4]-r[1]>4).sort((a,b)=>(b[4]-b[1])-(a[4]-a[1])).slice(0,6);
  const leaving=t.no27?[]:players.filter(r=>r[4]==null).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const irBig=players.filter(r=>r[5]==='IR');
  const tc=teamCol('nfl',t.id);const tag=t.eff27<0?['2027 crunch','#dc2626']:t.space>=20?['Flexible now','#059669']:['Tight now','#f59e0b'];
  const units=[['Offense',t.t.off,'#059669'],['Defense',t.t.def,'#10b981'],['Special teams',t.t.st,'#a7f3d0'],['Practice squad',t.t.ps,'#cbd5e1'],['Injured reserve',t.t.ir,'#dc2626']];const umax=Math.max(...units.map(u=>u[1]));
  const base='/nfl/'+slug(t.name),nk=nick(t.name),dl=(t.deadList||[]).slice().sort((a,b)=>b[1]-a[1]),dsum=dl.reduce((a,d)=>a+d[1],0),drest=t.dead-dsum,drank=NFL.slice().sort((a,b)=>b.dead-a.dead).findIndex(z=>z.id===t.id)+1;
  const head=`${teamCrumb('nfl',t,sub)}
  <div class="thead" style="${teamHead('nfl',t.id)}"><div><div class="kicker">${t.div}</div><h1 class="tn">${sub?t.name+' '+SUBLAB[sub].toLowerCase():t.name}</h1></div><div class="chips"><span class="chip" style="--c:${tag[1]}">${tag[0]}</span><span class="chip out">${t.n} contracts in 2026</span></div></div>
  ${sub?'':`<div class="gauge">${stackBar([['Active roster',t.active,tc],['Dead cap',t.dead,tc,'hatch'],['Space',t.space,tc,'soft']],tot26,NFL_CAP,'Base cap $301.2M')}</div>`}
  <div class="grid g4">
   <div class="stat"><div class="lab">2026 ${TM('cap_space','cap space')}</div><div class="val ${cls(t.space)}">${fm(t.space)}</div><div class="sm">${ord(rank)} of 32</div></div>
   <div class="stat"><div class="lab">${TM('adjusted','Adjusted')} 2026 cap</div><div class="val">${fm(t.adj)}</div><div class="sm">${fs(t.adj-NFL_CAP)} vs $301.2M base</div></div>
   <div class="stat"><div class="lab">${TM('dead','Dead cap')}</div><div class="val">${fm(t.dead)}</div><div class="sm">${(t.dead/t.adj*100).toFixed(1)}% of adjusted cap</div></div>
   <div class="stat"><div class="lab">2027 ${TM('eff_space','effective space')}</div><div class="val ${cls(t.eff27)}">${fm(t.eff27)}</div><div class="sm">${ord(rank27)} of 32, ${t.n27} signed</div></div>
  </div>
  ${teamTabs('nfl',t,sub)}`;
  if(sub==='roster')return head+`<p class="story">The ${nk} have ${players.filter(r=>r[5]==='A').length} players on the active roster for 2026.${t.t.ir?` Injured reserve counts ${fm(t.t.ir)} in all.`:''} ${top?`The biggest cap hit is ${PLF(t.id,top[0])} at ${fm(top[1],2)}, ${(top[1]/NFL_CAP*100).toFixed(1)}% of the base cap.`:''}</p>
  <h2>Roster cap hits</h2><p class="note">Every player on the active roster by 2026 cap number, plus injured players with cap hits of $2.5M or more. Smaller injured reserve deals aren't listed here but are in the team's total. Prorated bonus = signing and option bonus money spread over the deal.</p>
  <div class="tablewrap"><table class="tb" id="nflRoster"><thead><tr><th>Player</th><th>Status</th><th>2026 cap hit</th><th>Base salary</th><th>Prorated bonus</th><th>% of cap</th><th>2027 cap hit</th></tr></thead><tbody>
  ${players.map((r,i)=>`<tr><td>${PLF(t.id,r[0])}</td><td>${r[5]==='A'?'Active':`<span class="chip" style="--c:#dc2626">${r[5]}</span>`}</td><td><b>${fm(r[1],2)}</b></td><td class="${r[2]==null?'dim':''}">${fm(r[2],2)}</td><td class="${r[3]==null?'dim':''}">${fm(r[3],2)}</td><td>${(r[1]/NFL_CAP*100).toFixed(1)}%</td><td class="${r[4]==null?'dim':''}">${t.no27?'n/a':r[4]==null?'—':fm(r[4],2)}</td></tr>`).join('')}
  </tbody></table></div>
  ${t.no27?'<p class="note">Player-level 2027 cap hits weren\'t available for this team; team-level 2027 projections above still apply.</p>':'<p class="note">"—" in 2027 means no 2027 cap number is listed: the contract ends or the player is a pending free agent.</p>'}
  `+faqList([top&&[`Who has the biggest cap hit on the ${t.name}?`,`${esc(top[0])}, at ${fm(top[1],2)} in 2026 (${(top[1]/NFL_CAP*100).toFixed(1)}% of the $301.2M base cap).`],
    [`How much of the ${t.name}' cap goes to injured players?`,t.t.ir?`${fm(t.t.ir)} of the 2026 cap is players on injured reserve.${irBig.length?` The biggest ${irBig.length===1?'is':'are'} ${irBig.slice(0,4).map(r=>`${esc(r[0])} (${fm(r[1],2)})`).join(', ')}.`:''}`:`None right now.`],
    spikes.length&&[`Whose cap hit jumps the most in 2027?`,`${esc(spikes[0][0])}: from ${fm(spikes[0][1],2)} in 2026 to ${fm(spikes[0][4],2)} in 2027.`]]);
  if(sub==='2027'){const nFA=(DATA.nflFA||[]).filter(r=>r[1]===t.id).length;const L=(DATA.nfl27||{})[t.id]||{cut:[],rs:[],fa:[],big:[]};
  const c3=L.cut.slice(0,3).reduce((a,r)=>a+r[4],0),faVoid=L.fa.filter(r=>r[4]>0),bigFa=L.fa[0];
  const yn=(v,d=1)=>v<0?'−'+fm(-v,d):fm(v,d);
  const T7=[['overview','2027 overview'],...(t.no27?[]:[['cuts','Cut candidates'],['restructures','Restructures'],['free-agents','Free agents'],['cap-hits','Biggest cap hits']]),['years','Future years']];
  return head+spTabs('2027 cap sections',T7)+`<section class="spanel" role="tabpanel" data-spanel="overview"><p class="story">The ${nk} project to have <b>${yn(t.space27)}</b> in 2027 cap space against the projected $327M cap, with ${t.n27} players already signed. Once a full roster and the draft class are counted, that's <b>${yn(t.eff27)}</b> of ${TM('eff_space','effective space')}, ${ord(rank27)} in the NFL.${t.carry27>0.5?` Both numbers already include about ${fm(t.carry27)} of 2026 room they're expected to carry over.`:''}${t.eff27<0?` To get to zero, they'd need about ${fm(-t.eff27)} from cuts, restructures or extensions.`:''}</p>
  <div class="gauge">${stackBar([['Committed',t.active27,tc],['Dead cap',t.dead27,tc,'hatch'],['Space',s27,tc,'soft']],tot27,NFL_CAP27,'Projected cap $327M')}</div>
  ${t.space27<0?`<p class="note">Committed 2027 money already exceeds the projected cap by ${fm(-t.space27)}.</p>`:''}
  ${t.no27?'':`<h2>Where the ${esc(nk)} could find room</h2>
  <p style="margin:0 0 10px"><a class="btn nfl" href="${mechUrl(t)}">Fix the ${esc(nk)}' cap yourself</a></p>
  <p class="story" style="margin-top:4px">${L.cut.length?`Releasing their top three cut candidates would free about <b>${fm(c3)}</b> before June 1. `:''}${L.rs.length?`Restructuring ${esc(L.rs[0][0])} could create roughly ${fm(L.rs[0][5])} on its own. `:''}${bigFa?`${esc(bigFa[0])} heads the list of pending free agents${bigFa[2]!=null?` (a ${fm(bigFa[2],1)} cap hit this season)`:''}.`:''}</p>
  `}${capWalk27(t)}${faqList([[`How much cap space do the ${t.name} have in 2027?`,`${yn(t.space27)} projected against a $327M cap, or ${yn(t.eff27)} of effective space once a full roster and draft class are counted (${ord(rank27)} in the NFL).`],
    L.cut[0]&&[`Who could the ${t.name} cut to save cap space in 2027?`,`The biggest savings: ${L.cut.slice(0,3).map(r=>`${esc(r[0])} (${fm(r[4],1)})`).join(', ')}, each before June 1.`],
    bigFa&&[`Who are the ${t.name}' biggest pending free agents?`,`${L.fa.slice(0,3).map(r=>esc(r[0])).join(', ')}${nFA>3?`, among ${nFA} players with expiring deals`:''}.`],
    [`When does the 2027 NFL league year start?`,`In March 2027. Every team must be under the cap when it begins, which is why releases and restructures pile up in February and early March.`]])}${t.no27?'':`</section><section class="spanel" role="tabpanel" data-spanel="cuts" hidden><div class="card" style="margin-top:12px"><h3>Cut candidates</h3><p class="note">Players whose release would save the most 2027 cap. A post-June 1 release saves more now but pushes dead cap into 2028. Not predictions, just the math.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>2027 cap hit</th><th>Dead cap if cut</th><th>Savings</th><th class="ph-hide">Savings after June 1</th></tr></thead><tbody>
  ${L.cut.map(r=>`<tr><td>${PLF(t.id,r[0])} <span class="dim">${esc(r[1]||'')}</span></td><td>${fm(r[2],2)}</td><td>${fm(r[3],2)}</td><td class="pos"><b>${fm(r[4],2)}</b></td><td class="ph-hide">${fm(r[6],2)}</td></tr>`).join('')||'<tr><td colspan="5">No release saves $1M or more.</td></tr>'}</tbody></table></div></div>
  </section><section class="spanel" role="tabpanel" data-spanel="restructures" hidden><div class="card" style="margin-top:12px"><h3>Restructure candidates</h3><p class="note">Big 2027 base salaries that could be turned into a bonus and spread over the rest of the deal. "Rough room" assumes everything above about $1.3M converts, spread over up to five years; it pushes that money into later years.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>2027 base salary</th><th class="ph-hide">2027 cap hit</th><th class="ph-hide">Years left</th><th>Rough room</th></tr></thead><tbody>
  ${L.rs.map(r=>`<tr><td>${PLF(t.id,r[0])} <span class="dim">${esc(r[1]||'')}</span></td><td>${fm(r[2],2)}</td><td class="ph-hide">${fm(r[3],2)}</td><td class="ph-hide">${r[4]}</td><td class="pos"><b>~${fm(r[5])}</b></td></tr>`).join('')||'<tr><td colspan="5">No base salary big enough to matter.</td></tr>'}</tbody></table></div></div>
  </section><section class="spanel" role="tabpanel" data-spanel="free-agents" hidden><div class="card" style="margin-top:12px"><h3>Pending free agents</h3><p class="note">${nFA>L.fa.length?`The ${L.fa.length} biggest of ${nFA} contracts that end after this season. <a href="/nfl/free-agents">Full list</a>.`:'Contracts that end after this season.'} ${faVoid.length?'Some deals have void years: if the player leaves, his leftover bonus money lands on the 2027 cap as dead cap.':''}</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>2026 cap hit</th><th>Type</th>${faVoid.length?'<th>Dead cap if he leaves</th>':''}</tr></thead><tbody>
  ${L.fa.map(r=>`<tr><td>${PLF(t.id,r[0])} <span class="dim">${esc(r[1]||'')}</span></td><td>${r[2]!=null?fm(r[2],2):'—'}</td><td>${r[3]}</td>${faVoid.length?`<td>${r[4]?fm(r[4],2):'<span class="dim">—</span>'}</td>`:''}</tr>`).join('')||'<tr><td colspan="4">None among tracked contracts.</td></tr>'}</tbody></table></div></div>
  </section><section class="spanel" role="tabpanel" data-spanel="cap-hits" hidden><div class="card" style="margin-top:12px"><h3>Biggest 2027 cap hits</h3><table class="brk"><tr><th>Player</th><th>2026</th><th>2027</th><th>Change</th></tr>${L.big.slice(0,8).map(r=>`<tr><td>${PLF(t.id,r[0])}</td><td>${r[3]!=null?fm(r[3],1):'—'}</td><td>${fm(r[2],1)}</td><td class="${r[3]!=null&&r[2]>r[3]?'neg':''}">${r[3]!=null?(r[2]>=r[3]?'+':'−')+fm(Math.abs(r[2]-r[3]),1).slice(1):''}</td></tr>`).join('')}</table></div>`}
  </section><section class="spanel" role="tabpanel" data-spanel="years" hidden>${nflFuture(t)||'<p class="note">No future-year totals for this team yet.</p>'}</section>
  <p class="note">2027 cap ($327M) and team projections from Over The Cap; contract math from each player's Over The Cap contract page, as of ${DATA.asof}. <a href="/nfl/2027-cap-space">See all 32 teams' 2027 cap space</a>.</p>`;}
  if(sub==='dead-cap')return head+`<p class="story">The ${nk} carry <b>${fm(t.dead,2)}</b> of ${TM('dead','dead cap')} in 2026, ${(t.dead/t.adj*100).toFixed(1)}% of their ${fm(t.adj)} adjusted cap and ${drank===1?'the most':'the '+ord(drank)+' most'} in the NFL. Another ${fm(t.dead27)} is already on the 2027 books.</p>
  <h2>Every 2026 dead cap charge</h2>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>2026 dead cap</th><th>% of adjusted cap</th></tr></thead><tbody>
  ${dl.map(d=>`<tr><td>${PLF(t.id,d[0])}</td><td>${fm(d[1],2)}</td><td>${(d[1]/t.adj*100).toFixed(1)}%</td></tr>`).join('')||'<tr><td colspan="3">No itemized charges.</td></tr>'}
  ${drest>0.05?`<tr><td class="dim">Smaller charges not itemized</td><td>${fm(drest,2)}</td><td>${(drest/t.adj*100).toFixed(1)}%</td></tr>`:''}
  </tbody><tfoot><tr class="tot"><td>Total</td><td>${fm(t.dead,2)}</td><td>${(t.dead/t.adj*100).toFixed(1)}%</td></tr></tfoot></table></div>
  <h2>How dead cap works</h2><p class="story">A signing bonus is paid up front but counted on the cap a piece at a time over the contract. When a player is released or traded, every piece not yet counted lands on the cap at once, even though he's gone. Cut him before June 1 and it all hits this year; after June 1 (or with a post-June 1 designation), this year's share stays and the rest moves to next year.</p>
  `+faqList([[`How much dead cap do the ${t.name} have in 2026?`,`${fm(t.dead,2)}, ${(t.dead/t.adj*100).toFixed(1)}% of their adjusted cap, ${drank===1?'the most':'the '+ord(drank)+' most'} in the NFL.${dl[0]?` The biggest charge is ${esc(dl[0][0])} at ${fm(dl[0][1],2)}.`:''}`],
    [`How much dead cap do the ${t.name} have in 2027?`,`${fm(t.dead27)} is already on the 2027 books. Players who leave from now on can add more.`],
    [`What is dead cap?`,`Cap charges for players no longer on the team, mostly signing-bonus money that was being spread over future years and lands on the cap early when a player is cut or traded. It's also called dead money.`]]);
  return head+`<section class="tpanel" data-panel="#picks" hidden>${nflPicks(t)}</section><section class="tpanel" data-panel="">
  ${tldr(t)}
  ${writeup(t)}
  <div class="grid g2" style="margin-top:20px">
   <div class="card"><h3>Where the money goes (2026)</h3><p class="note" style="margin:0">Practice squad and injured reserve are already included in the three units above them.</p>${units.map(u=>`<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${u[0]}</span><span class="mono">${fm(u[1])}</span></div><div class="bar" style="--c:${u[2]}"><i style="width:${u[1]/umax*100}%"></i></div></div>`).join('')}</div>
   <div class="card"><h3>Biggest cap hits</h3><table class="brk">${players.slice(0,5).map(r=>`<tr><td>${PLF(t.id,r[0])}</td><td>${fm(r[1],2)}</td></tr>`).join('')}</table><a class="tmore" href="${base}/roster">Full roster</a></div>
  </div>
  <div class="card" style="margin-top:12px"><h3>Dead cap</h3><p>${fm(t.dead)} in 2026 (${(t.dead/t.adj*100).toFixed(1)}% of the adjusted cap)${dl[0]?`, led by ${esc(dl[0][0])} at ${fm(dl[0][1],2)}`:''}.</p><a class="tmore" href="${base}/dead-cap">Every charge</a></div>
  <div class="card" style="margin-top:12px"><h3>2027 outlook</h3><p>${t.space27<0?'−'+fm(-t.space27):fm(t.space27)} of projected 2027 cap space, ${t.eff27<0?'−'+fm(-t.eff27):fm(t.eff27)} effective (${ord(rank27)} in the NFL), with ${t.n27} players signed.</p><a class="tmore" href="${base}/2027">Cut candidates, restructures and free agents</a><p style="margin:12px 0 0"><a class="btn nfl" href="${mechUrl(t)}">Fix the ${esc(nick(t.name))}' cap yourself</a></p></div>
  </section>
`;}

/* ================= TRADE MACHINE ================= */
/* The rules that box a team in, in plain English, for the trade machine */
function tradeLimits(t){const T=NBA_T,f2=v=>fm(v,2),q=apSal(t),hc=hardCapLine(t),over=q>=T.a1,need=t.payroll-T.tax,x=t.tpes.filter(z=>z[3])[0],L=[];
  if(hc)L.push(`<b>${f2(hc-q)} of room.</b> They're ${TM('hard_cap','hard-capped')} at the ${hc===T.a1?'first':'second'} apron, so no trade can add more salary than that.`);
  if(over)L.push(`<b>No extra salary back.</b> They're over the ${TM('apron1','first apron')}, so they can't take back more than they send unless the trade drops them below it.`);
  else L.push(`<b>Can take back more than they send,</b> by up to about ${hc&&hc-q<MATCH.t1?f2(hc-q)+' because of the hard cap':fm(MATCH.t1)+' on most salaries'}.${hc?'':` Doing it hard-caps them at the first apron, ${f2(T.a1-q)} away.`}`);
  if(!hc)L.push(`<b>Combining players has a cost.</b> Sending out two or more together hard-caps them at the second apron, ${f2(T.a2-q)} away.`);
  L.push(need>0?`<b>${f2(need)} over the tax line.</b> Every dollar they shed lowers the bill, now about ${fm(nbaTax(t.payroll,t.rep).bill)}.`:need>-10?`<b>${f2(-need)} under the tax line.</b> Adding more than that makes them a taxpayer.`:`<b>No tax worry.</b> They're ${f2(-need)} under the line.`);
  if(x)L.push(`<b>${f2(x[1])} trade exception.</b> It's their largest, and this machine doesn't count it.`);
  return `<ul class="lim">${L.map(l=>`<li>${l}</li>`).join('')}</ul><a class="tmore" style="margin-top:4px" href="/nba/${slug(t.name)}/trade-deadline">What each ${esc(nick(t.name))} contract can bring back</a>`}
function viewTrade(){const pt=nbaById[location.hash.slice(1).toUpperCase()];return `<section class="hero"><h1>Trade machine</h1>
  <p class="lede">${pt?`Build a ${esc(nick(pt.name))} trade. Their limits are listed first. Pick who they send out, then a partner and who comes back.</p></section>`:`Pick two teams, then the players and draft picks each sends out. The machine checks salary matching, apron restrictions and hard caps for both sides, and shows how each payroll and tax bill would change.</p></section>`}
  <div class="tstat" id="tstat" role="status"></div>
  <div class="grid g2">${['A','B'].map(s=>`<div class="tool"><label>Team ${s}</label><select id="tt${s}">${NBA.map(t=>`<option value="${t.id}">${t.name}</option>`).join('')}</select><div id="info${s}" class="note" style="margin:8px 0"></div><div id="lim${s}"></div><p class="back" id="back${s}" role="status"></p><label>Players team ${s} sends out</label><div class="pl" id="pl${s}"></div><label style="margin-top:16px">Draft picks team ${s} sends out</label><div class="pl pk" id="pk${s}"></div></div>`).join('')}</div>
  <div id="tradeOut" style="margin-top:16px"></div>
  <details class="gl" style="margin-top:16px"><summary>Rules this machine applies</summary><div class="bd">
  <p><b>Salary matching</b> (for teams over the cap after the trade, below the 1st apron): sending out up to ≈$9.1M lets a team take back 200% + $250K; ≈$9.1M–$35.3M lets it take back outgoing + ≈$9.1M; above that, 125% + $250K.</p>
  <p><b>Apron teams</b>: a team above the 1st apron after the trade can take back no more than 100% of what it sends. A team above the 2nd apron after the trade can't combine two or more salaries.</p>
  <p><b>Hard caps</b>: teams hard-capped from earlier moves can't end up above their apron. Using expanded matching (taking back more than you send) also hard-caps a team at the 1st apron.</p>
  <p><b>Draft picks</b>: picks have no salary, so they don't change the matching math. A team can't trade away firsts so that it has none in two drafts in a row (the Stepien rule). The check counts every first a team holds, even protected ones, so a real deal could be stricter.</p>
  <p><b>Not modeled</b>: traded player exceptions, cash, what draft picks are worth, trade bonuses, players who recently signed and can't be traded yet, the two-month aggregation wait after acquiring a player, and the $250K/$100K cap-room cushion. Real deals need league approval.</p></div></details>`;}
function mountTrade(){if(!state.pkA){state.pkA=new Set();state.pkB=new Set()}const sA=$('#ttA'),sB=$('#ttB'),pre=location.hash.slice(1).toUpperCase();
  if(nbaById[pre]&&(state.tradePre!==pre||state.tradeA!==pre)){state.tradePre=state.tradeA=pre;if(state.tradeB===pre)state.tradeB=pre==='BKN'?'MEM':'BKN';state.selA=new Set();state.selB=new Set();state.pkA=new Set();state.pkB=new Set();state.example=false;state.tradeSeen=true}
  sA.value=state.tradeA;sB.value=state.tradeB;
  if(!state.tradeSeen&&!state.selA.size&&!state.selB.size){state.tradeSeen=true;/* open with an example that works: the biggest one-for-one swap that passes, leaving out each team's top salary */
    const A=nbaById[state.tradeA],B=nbaById[state.tradeB],ps=t=>t.p.slice().sort((a,b)=>b[3]-a[3]).slice(1);let best=null;
    for(const a of ps(A))for(const b of ps(B)){const v=a[3]+b[3];if((!best||v>best[2])&&!sideCheck(A,[a],[b]).issues.length&&!sideCheck(B,[b],[a]).issues.length)best=[a[0],b[0],v]}
    if(best){state.selA=new Set([best[0]]);state.selB=new Set([best[1]]);state.example=true}}
  const fill=s=>{const t=nbaById[s==='A'?state.tradeA:state.tradeB],sel=s==='A'?state.selA:state.selB;
    $('#info'+s).innerHTML=`${fm(t.payroll)} payroll, <span class="chip" style="--c:${TIER_COL[nbaTier(t.payroll,t.ax).k]}">${nbaTier(t.payroll,t.ax).short}</span>${hardCapLine(t)?` <span class="chip" style="--c:#dc2626">Hard cap ${fm(hardCapLine(t),1)}</span>`:''}, <a href="${P(`nba-${t.id.toLowerCase()}`)}">team page</a>`;
    $('#lim'+s).innerHTML=`<h3 style="margin:14px 0 0">What limits the ${esc(nick(t.name))}</h3>${tradeLimits(t)}`;
    $('#pl'+s).innerHTML=t.p.slice().sort((a,b)=>b[3]-a[3]).map(r=>`<label class="${sel.has(r[0])?'sel':''}"><span><input type="checkbox" data-n="${esc(r[0])}" ${sel.has(r[0])?'checked':''}> ${esc(r[0])}</span><span class="sal">${fm(r[3],2)}</span></label>`).join('');
    const pk=s==='A'?state.pkA:state.pkB,PK=PKS('nba',t.id);$('#pk'+s).innerHTML=PK.map((r,i)=>`<label class="${pk.has(i)?'sel':''}${r[3]?'':' off'}"${r[3]?'':` title="${/frozen/i.test(r[2])?'Frozen: the team finished above the second apron':'Not tradable right now'}"`}><span><input type="checkbox" data-k="${i}" ${pk.has(i)?'checked':''}${r[3]?'':' disabled'}> ${esc(pkLab(r))}${r[3]?'':" <span class=\"dim\">(can't be traded)</span>"}</span></label>`).join('')||'<p class="note">None listed.</p>';
    $('#pk'+s).querySelectorAll('input').forEach(cb=>cb.onchange=()=>{state.example=false;const k=+cb.dataset.k;cb.checked?pk.add(k):pk.delete(k);cb.closest('label').classList.toggle('sel',cb.checked);evalTrade()});
    $('#pl'+s).querySelectorAll('input').forEach(cb=>cb.onchange=()=>{state.example=false;cb.checked?sel.add(cb.dataset.n):sel.delete(cb.dataset.n);cb.closest('label').classList.toggle('sel',cb.checked);evalTrade()});};
  sA.onchange=()=>{if(sA.value===state.tradeB){sA.value=state.tradeA;return}state.tradeA=sA.value;state.selA=new Set();state.pkA=new Set();fill('A');evalTrade()};
  sB.onchange=()=>{if(sB.value===state.tradeA){sB.value=state.tradeB;return}state.tradeB=sB.value;state.selB=new Set();state.pkB=new Set();fill('B');evalTrade()};
  fill('A');fill('B');evalTrade();}
/* Stepien rule: a team can't leave itself without a first-round pick in two drafts in a row. Counts every first it holds, whoever it came from. */
function stepien(t,out,inn){const n={},b={};for(let y=2027;y<=2033;y++)n[y]=b[y]=0;PKS('nba',t.id).forEach(r=>{if(r[1]===1){b[r[0]]++;n[r[0]]++}});out.forEach(r=>{if(r[1]===1)n[r[0]]--});inn.forEach(r=>{if(r[1]===1)n[r[0]]++});
  if(!out.some(r=>r[1]===1))return '';for(let y=2027;y<2033;y++)if(!n[y]&&!n[y+1]&&(b[y]||b[y+1]))return `This would leave them without a first-round pick in ${y} and ${y+1}. Teams can't go two drafts in a row without one (the Stepien rule).`;return ''}
function sideCheck(t,outP,inP){const T=NBA_T,out=outP.reduce((a,r)=>a+r[3],0),inn=inP.reduce((a,r)=>a+r[3],0),post=t.payroll-out+inn,pa=post+(t.ax||0),issues=[],notes=[];let allowed=null,rule='';
  const hc=hardCapLine(t);
  if(!outP.length&&!inP.length)return null;
  if(post<=T.cap){rule='Ends under the cap: absorbs salary into cap room';}
  else if(pa>T.a1){allowed=out;rule='Above the 1st apron after the trade: may take back up to 100% of outgoing';if(inn>out+1e-9)issues.push(`Takes back ${fm(inn,2)} for ${fm(out,2)} out; above the 1st apron that's capped at 100%.`);
    if(pa>T.a2&&outP.length>1)issues.push('Above the 2nd apron after the trade, so it can\'t aggregate two or more salaries.');}
  else{allowed=matchAllowed(out);rule=out<=MATCH.t1?'200% + $250K tier':out<=MATCH.t2?'Outgoing + ≈$9.1M tier':'125% + $250K tier';if(inn>allowed+1e-9)issues.push(`Can take back at most ${fm(allowed,2)} for ${fm(out,2)} out; this deal brings back ${fm(inn,2)}.`);
    if(inn>out)notes.push('Using expanded matching hard-caps this team at the 1st apron for the rest of the season.');}
  if(hc&&pa>hc+1e-9)issues.push(`Hard-capped at ${fm(hc,3)}; this would put their apron salary at ${fm(pa,2)}.`);
  const roster=t.p.length-outP.length+inP.length;if(roster>15)issues.push(`Roster would be ${roster} standard contracts (max 15); they'd need to waive someone.`);if(roster<14)notes.push(`Roster drops to ${roster}; they'd have two weeks to get back to 14.`);
  const before=nbaTax(t.payroll,t.rep).bill,after=nbaTax(post,t.rep).bill;
  return{out,inn,post,issues,notes,allowed,rule,before,after,roster};}
function evalTrade(){const A=nbaById[state.tradeA],B=nbaById[state.tradeB];
  const aOut=A.p.filter(r=>state.selA.has(r[0])),bOut=B.p.filter(r=>state.selB.has(r[0]));
  const sum=a=>a.reduce((x,r)=>x+r[3],0),room=(t,o)=>Math.max(maxBack(t,sum(o),o.length),NBA_T.cap-t.payroll+sum(o));
  for(const [s,t,o,z,inP] of [['A',A,aOut,'B',bOut],['B',B,bOut,'A',aOut]]){const most=o.length?room(t,o):null,left=o.length?most-sum(inP):Infinity;
    $('#back'+s).innerHTML=o.length?`Sending ${fm(sum(o),2)}. The most they can take back is <b>${fm(most,2)}</b>.`:`Pick who the ${esc(nick(t.name))} send out to see the most they can take back.`;
    $$('#pl'+z+' label').forEach(l=>{const i=l.querySelector('input'),r=(z==='A'?A:B).p.find(r=>r[0]===i.dataset.n),big=!i.checked&&r[3]>left+1e-9;l.classList.toggle('big',big);l.title=big?`Too much salary for the ${nick(t.name)} to take back`:''})}
  const pA=[...state.pkA].map(i=>PKS('nba',A.id)[i]).filter(Boolean),pB=[...state.pkB].map(i=>PKS('nba',B.id)[i]).filter(Boolean);
  if(!aOut.length&&!bOut.length&&(pA.length||pB.length)){const bad=[[A,stepien(A,pA,pB)],[B,stepien(B,pB,pA)]].filter(x=>x[1]);$('#tstat').innerHTML='';$('#tradeOut').innerHTML=`<div class="card"><h3>Picks only</h3><p>${[[A,pA],[B,pB]].filter(x=>x[1].length).map(([t,L])=>`The ${esc(nick(t.name))} send: ${L.map(r=>esc(pkLab(r,t.id))).join('; ')}.`).join(' ')}</p>${bad.map(([t,m])=>`<p class="neg">✕ ${esc(nick(t.name))}: ${m}</p>`).join('')||'<p class="note">Picks have no salary, so there\'s nothing to match. Add players to check the cap rules.</p>'}</div>`;return}
  if(!aOut.length&&!bOut.length){$('#tstat').innerHTML='';$('#tradeOut').innerHTML='<div class="card"><p>Select at least one player on either side to evaluate a trade.</p></div>';return}
  const ra=sideCheck(A,aOut,bOut),rb=sideCheck(B,bOut,aOut);[[A,ra,pA,pB],[B,rb,pB,pA]].forEach(([t,r,o,i])=>{const m=stepien(t,o,i);if(m)r.issues.push(m)});const ok=!ra.issues.length&&!rb.issues.length,half=!ok&&(!aOut.length&&!pA.length||!bOut.length&&!pB.length),nx=nick((aOut.length?B:A).name);
  const side=(t,r,outP,inP,pO,pI)=>{const trB=nbaTier(t.payroll,t.ax),trA=nbaTier(r.post,t.ax);return `<div class="card"><h3>${t.name}</h3>
    <table class="brk"><tr><td>Sends out</td><td>${outP.map(p=>esc(p[0])).join(', ')||'—'}</td><td>${fm(r.out,2)}</td></tr><tr><td>Takes back</td><td>${inP.map(p=>esc(p[0])).join(', ')||'—'}</td><td>${fm(r.inn,2)}</td></tr>${pO.length?`<tr><td>Picks out</td><td colspan="2">${pO.map(x=>esc(pkLab(x,t.id))).join('<br>')}</td></tr>`:''}${pI.length?`<tr><td>Picks in</td><td colspan="2">${pI.map(x=>esc(pkLab(x,t===A?B.id:A.id))).join('<br>')}</td></tr>`:''}
    <tr><td>Payroll</td><td>${fm(t.payroll,2)} → <b>${fm(r.post,2)}</b></td><td class="${cls(t.payroll-r.post)}">${fs(r.post-t.payroll,2)}</td></tr>
    <tr><td>Status</td><td colspan="2"><span class="chip" style="--c:${TIER_COL[trB.k]}">${trB.short}</span> → <span class="chip" style="--c:${TIER_COL[trA.k]}">${trA.short}</span></td></tr>
    <tr><td>Est. tax</td><td colspan="2">${fm(r.before)} → <b>${fm(r.after)}</b> ${r.after!==r.before?`<span class="${r.after<r.before?'pos':'neg'}">(${fs(r.after-r.before)})</span>`:''}</td></tr>
    <tr><td>Rule</td><td colspan="2">${r.rule}${r.allowed!=null?`, max incoming ${fm(r.allowed,2)}`:''}</td></tr></table>
    ${r.issues.map(i=>`<p class="neg">✕ ${i}</p>`).join('')}${r.notes.map(i=>`<p class="note">• ${i}</p>`).join('')}${!r.issues.length?'<p class="pos">✓ Works for this side</p>':''}</div>`};
  const ts=$('#tstat');ts.style.setProperty('--c',ok?'#16a34a':half?'#64748b':'#dc2626');ts.innerHTML=half?`<b>Now pick who the ${esc(nx)} send back</b>Players marked "Too much" don't fit.`:`<b>${ok?'✓ This trade works':'✕ Doesn\'t work yet'}</b>${ok?`${A.id} ${fs(ra.post-A.payroll)}, ${B.id} ${fs(rb.post-B.payroll)} in payroll`:(()=>{const x=ra.issues.length?[A,ra]:[B,rb];return x[0].id+': '+x[1].issues[0]})()}`;
  $('#tradeOut').innerHTML=(state.example?'<p class="note" style="margin:0 0 8px">A made-up example that passes the rules, not a rumor. Pick your own players above.</p>':'')+(half?`<div class="card"><p>Now pick who the ${esc(nx)} send back.</p></div>`:`<div class="verdict" style="--c:${ok?'#16a34a':'#dc2626'}"><h3>${ok?'This trade works under the salary rules':'This trade doesn\'t work as built'}</h3><p class="note">${ok?'Both sides satisfy matching, apron and hard-cap checks (rules not modeled are listed below).':'Fix the issues flagged below, for example by adding or removing salary on one side.'}</p></div>
  <div class="grid g2" style="margin-top:12px">${side(A,ra,aOut,bOut,pA,pB)}${side(B,rb,bOut,aOut,pB,pA)}</div>`);}

/* ================= DEADLINE ================= */
function viewDeadline(){const T=NBA_T;
  const watch=NBA.filter(t=>t.payroll>T.tax-8).sort((a,b)=>b.payroll-a.payroll);
  const hcTeams=NBA.filter(t=>hardCapLine(t)).map(t=>({...t,room:hardCapLine(t)-apSal(t)})).sort((a,b)=>a.room-b.room);
  const exp=NBA.flatMap(t=>t.p.filter(r=>r[4]==null).map(r=>({n:r[0],s:r[3],t,age:r[2]}))).sort((a,b)=>b.s-a.s).slice(0,25);
  const crunch=NFL.slice().sort((a,b)=>a.eff27-b.eff27).slice(0,10);
  return `<section class="hero"><div class="kicker">Thursday, Feb 11, 2027, at 3:00 pm ET</div><h1>Deadline tracker</h1>
  <p class="lede">What's at stake before the NBA trade deadline: who's flirting with the tax line, who's boxed in by a hard cap, and which expiring contracts are likely to move. Plus the NFL's next money deadline.</p></section>
  <div class="count" id="count"></div>
  <div class="grid g3" style="margin-top:18px">
    <div class="card"><div class="kicker">Dec 15, 2026${DATA.asof>='2026-12-15'?' <span class="chip" style="--c:#64748b">Passed</span>':''}</div><p>${DATA.asof>='2026-12-15'?'Most players who signed as free agents this offseason can now be traded.':'Most players who signed as free agents this offseason become eligible to be traded.'}</p></div>
    <div class="card"><div class="kicker">Jan 10, 2027${DATA.asof>='2027-01-11'?' <span class="chip" style="--c:#64748b">Passed</span>':''}</div><p>Non-guaranteed contracts become fully guaranteed for the season; teams often waive or trade them just before.</p></div>
    <div class="card"><div class="kicker">End of regular season</div><p>Tax bills are calculated on each team's payroll on the final day of the regular season.</p></div>
  </div>
  ${DATA.nbaTrades?`<p class="story" style="margin-top:18px"><b>${DATA.nbaTrades.trades.length} trades</b> are official so far this season. <a href="/nba/trades">See what each one did to both teams' payrolls</a>.</p>`:''}
  <h2>Pick a team, build a trade</h2><p class="note">Opens the trade machine with that team loaded and its limits explained. Room is to their hard cap, or to the next apron if they don't have one.</p>
  <div class="mteam">${NBA.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(t=>`<a href="/trade#${t.id}"><span>${esc(t.name)}</span><span class="dim" style="font-weight:400">${fm((hardCapLine(t)||(apSal(t)<T.a1?T.a1:T.a2))-apSal(t),2)} of room</span></a>`).join('')}</div>
  <h2>Tax line watch</h2><p class="note">Teams within $8M below the tax line up to just past the 2nd apron. Bars show distance from the $200.428M tax line. The estimated tax is what a team saves by getting under the line; the last column is how much salary it would have to shed. <sup>R</sup> marks teams paying the higher ${TM('repeater','repeater')} rates.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Team</th><th>Payroll</th><th>vs tax line</th><th style="text-align:left;width:32%">Position</th><th>Est. tax</th><th>Cut needed to duck tax</th></tr></thead><tbody>
  ${watch.map(t=>{const d=t.payroll-T.tax,bill=nbaTax(t.payroll,t.rep).bill;const w=Math.min(Math.abs(d)/25*50,50);return `<tr class="link" data-team="#nba-${t.id.toLowerCase()}"><td>${TL('nba',t)}</td><td>${fm(t.payroll)}</td><td class="${d>0?'neg':'pos'}">${ou(d,Math.abs(d)<1?2:1)}</td><td style="text-align:left"><div style="position:relative;height:12px;background:#eef1f5"><div style="position:absolute;left:50%;top:-3px;bottom:-3px;width:2px;background:#0f172a"></div><div style="position:absolute;top:0;bottom:0;${d>0?`left:50%;width:${w}%;background:#ea580c`:`right:50%;width:${w}%;background:#2563eb`}"></div></div></td><td>${bill?fm(bill)+(t.rep?'<sup>R</sup>':''):'—'}</td><td>${d>0?fm(d,2):'—'}</td></tr>`}).join('')}</tbody></table></div>
  <h2>Hard-cap squeeze</h2><p class="note">Teams that have triggered a hard cap this season and how much room they have under it. They can't exceed it for any reason this season. Room is measured on ${TM('apron_salary','apron salary')}, which can be higher than the payroll used for the tax.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Team</th><th>Hard cap</th><th>Apron salary</th><th>Room</th><th style="text-align:left">Why</th></tr></thead><tbody>${hcTeams.map(t=>`<tr class="link" data-team="#nba-${t.id.toLowerCase()}"><td>${TL('nba',t)}</td><td>${t.hc.level==='a1'?'1st apron':'2nd apron'}</td><td>${fm(apSal(t),2)}</td><td class="${t.room<5?'neg':'pos'}">${fm(t.room,2)}</td><td style="text-align:left;white-space:normal;font-family:var(--body);font-size:12.5px;color:var(--ink2)">${esc(hcWhy(t)||'Listed by JJNBA; trigger not given')}</td></tr>`).join('')}</tbody></table></div>
  <h2>Biggest expiring contracts</h2><p class="note">The largest 2026-27 salaries with no 2027-28 salary listed. Expiring deals are the usual currency at the deadline: they match salary now and clear books next summer.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>Team</th><th>Age</th><th>2026-27 salary</th><th>Team status</th></tr></thead><tbody>${exp.map(e=>`<tr class="link" data-team="#nba-${e.t.id.toLowerCase()}"><td>${esc(e.n)}</td><td style="font-family:var(--body)">${TL('nba',e.t)}</td><td>${e.age}</td><td>${fm(e.s,2)}</td><td><span class="chip" style="--c:${TIER_COL[nbaTier(e.t.payroll,e.t.ax).k]}">${nbaTier(e.t.payroll,e.t.ax).short}</span></td></tr>`).join('')}</tbody></table></div>
  <h2>Exceptions available</h2><p class="note">Mid-level, bi-annual and traded player exceptions each team still holds; trade exceptions let a team absorb salary without matching. Expired ones are left out.</p><div class="tiles">${NBA.map(t=>`<a class="tile" href="${P(`nba-${t.id.toLowerCase()}`)}" style="--c:${nbaStatusColor(t)}"><div class="ab">${t.id}</div><div class="nm" style="font-size:13px">${t.name}</div><div class="v" style="font-family:var(--body);font-size:12px;color:var(--ink2)">${esc(t.exc)}</div></a>`).join('')}</div>
  <h2 style="color:var(--nfl)">NFL: the road to March 2027</h2><p class="lede" style="font-size:15px">The NFL trade deadline passed on November 10. The next hard date is the start of the 2027 league year in March, when every team must be under the cap. These teams have the most work to do.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Team</th><th>2027 space</th><th>2027 effective</th><th>Signed for 2027</th><th>2026 space now</th></tr></thead><tbody>${crunch.map(t=>`<tr class="link" data-team="#nfl-${t.id.toLowerCase()}"><td>${TL('nfl',t)}</td><td class="${cls(t.space27)}">${fm(t.space27)}</td><td class="${cls(t.eff27)}">${fm(t.eff27)}</td><td>${t.n27}</td><td>${fm(t.space)}</td></tr>`).join('')}</tbody></table></div>
  <p class="note">These 2027 figures already include the 2026 room each team is expected to carry over.</p>`;}

/* ================= COMPARE ================= */
const faqHtml=t=>t.faq&&t.faq.length?`<h2 id="questions">Common questions</h2><div class="faq">${t.faq.map(([q,a])=>`<div class="qa"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('')}</div>`:'';
function viewAbout(){const nP=DATA.nbaPlayers.length,fP=DATA.nflPIndex.length,ad=new Date(DATA.asof+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
  return `<section class="hero"><h1>About Cap Mechanics</h1><p class="lede">Cap Mechanics tracks the salary cap for every NBA and NFL team and explains what the numbers mean in plain English. It's built and updated daily by Ian Méndez.</p></section>
  <h2>What it covers</h2><div class="grid g3">
    <div class="card"><h3>NBA, 2026-27</h3><p>All 30 teams' payrolls against the salary cap, luxury tax line and both aprons, with hard caps, exceptions, estimated tax bills and ${nP} player contracts.</p></div>
    <div class="card"><h3>NFL, 2026</h3><p>All 32 teams' cap space, dead cap, every active-roster cap hit, 2027 projections and money committed through 2030, with ${fP} player contract pages so far.</p></div>
    <div class="card"><h3>Tools</h3><p>An NBA trade machine that checks salary matching and apron rules, a <a href="/nba/trades">trade tracker</a>, an <a href="/nfl/cap-mechanic">NFL cap simulator</a> and a <a href="/glossary">glossary</a> of cap terms.</p></div>
  </div>
  <h2>How the numbers are gathered</h2>
  <p class="story">Every morning, US Eastern time, the site re-reads team cap sheets from <a href="https://jjnba.com/">JJNBA</a> for the NBA and <a href="https://overthecap.com/">Over The Cap</a> for the NFL, plus career earnings from <a href="https://www.basketball-reference.com/">Basketball-Reference</a>. Player backgrounds come from <a href="https://github.com/nflverse">nflverse</a> (NFL) and NBA.com. League rules come from each league's collective bargaining agreement and official announcements.</p>
  <p class="story">Before anything goes live, automated checks compare the new numbers with the last published ones and hold the update if something moves in a way that doesn't add up, such as a payroll jumping $40M overnight. Every page shows the date its numbers are from. The current data is from ${ad}.</p>
  <h2>What's an estimate</h2><ul class="story">
    <li>NBA tax bills assume each payroll holds through the end of the regular season, when the tax is actually calculated.</li>
    <li>NFL caps for 2027 and 2028 are Over The Cap projections; the league sets each year's cap in late winter.</li>
    <li>Effective cap space assumes a full 51-player offseason roster plus the projected rookie class.</li>
    <li>Cap trackers count holds, incentives and dead money slightly differently, so small differences from other sites are normal.</li>
    <li>NBA salaries for later seasons include option years and money that isn't fully guaranteed. The site doesn't mark those yet.</li>
  </ul>
  <h2>Privacy</h2><p class="story">There are no accounts. If you sign up for the weekly email, your address is stored with Kit, the service that sends it, and is only used for that email. You can unsubscribe from any message. The site uses Google Analytics, which sets cookies, to count visits and see which pages get read. Your light or dark setting is saved only in your browser.</p>`}
function viewGlossary(){const E=Object.entries(DATA.glossary);
  const grp=lg=>E.filter(([k,g])=>g[1]===lg||(lg==='NBA'&&g[1]==='Both')).map(([k,g])=>`<div class="card" id="${k}"><h3>${esc(g[0])}</h3><p>${esc(g[2])}</p></div>`).join('');
  return `<section class="hero"><h1>Salary cap terms, in plain English</h1><p class="lede">Every cap term used on Cap Mechanics, explained without the jargon. On team pages, tap any <span class="term" data-term="cap_hit" tabindex="0" role="button">dotted term</span> to see its definition.</p></section>
  <h2>NBA</h2><div class="gl-grid">${grp('NBA')}</div><h2>NFL</h2><a class="mechcta" href="/nfl/how-the-cap-works" style="margin-bottom:14px"><span><b>New to the NFL cap?</b><span>Follow one contract from signing to release and see how these terms fit together.</span></span><span class="go">How the cap works</span></a><div class="gl-grid">${grp('NFL')}</div>`}
function viewCompare(){const rows=[['Cap type','<b>Soft cap.</b> Teams may exceed it using exceptions and Bird rights; the aprons act as practical ceilings.','<b>Hard cap.</b> No team may exceed its adjusted cap at any point in the league year.'],['Current number','$164.961M cap, $200.428M tax, $209.015M / $221.686M aprons (2026-27)','$301.2M base cap (2026); $327M projected for 2027'],['Roster size','15 standard + up to 3 two-way contracts','53-man roster + practice squad; top-51 rule in offseason'],['Cap per roster spot','≈ $11.0M per standard spot','≈ $5.7M per 53-man spot'],['Penalty for spending','Luxury tax by bracket; repeater rates; apron restrictions and frozen draft picks','None allowed; the cost is pushed into future years via proration'],['Guarantees','Contracts are generally fully guaranteed','Partial guarantees are the norm; cut players leave dead money'],['Keeping your stars','Bird rights let a team exceed the cap to re-sign its own players','Franchise / transition tags buy one year at a set price'],['Moving money in time','Little: salary counts the season it\'s paid; stretch provision spreads waived salary','Lots: bonus proration, restructures, void years, rollover, post-June 1 cuts'],['Floor','Minimum team salary $148.465M','90% cash-spending minimum over multi-year periods'],['Trade deadline','Feb 11, 2027','Nov 10, 2026 (passed)']];
  return `<section class="hero"><h1>Two leagues,<br>two philosophies.</h1><p class="lede">The NBA lets teams spend past the cap and punishes them for it. The NFL forbids it, and lets teams borrow from the future instead.</p></section>
  <div class="grid g2" style="margin-bottom:18px"><div class="chart">${barsSvg(NBA_HIST.map(([a,b])=>[a,b,'#ea580c']),{h:200,min:300})}<p class="note" style="margin:4px 8px">NBA salary cap ($M)</p></div><div class="chart">${barsSvg(NFL_HIST.filter(d=>d[0]>=2022).map(([a,b])=>[String(a)+(a===2027?'*':''),b,'#059669']),{h:200,min:300})}<p class="note" style="margin:4px 8px">NFL salary cap ($M), 2027 projected</p></div></div>
  <table class="cmp"><thead><tr><th></th><th style="color:var(--nba)">NBA</th><th style="color:var(--nfl)">NFL</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>`;}

/* ================= footer / sources ================= */
const SOURCES=[['NBA career earnings (through 2025-26) — Basketball-Reference','https://www.basketball-reference.com/'],['NBA sets Salary Cap for 2026-27 — NBA Communications','https://pr.nba.com/2026-27-salary-cap/'],['NBA team cap sheets and rosters, Nov 2026 — JJNBA','https://jjnba.com/'],['NBA teams with hard caps for 2026-27 — Hoops Rumors via Yardbarker','https://www.yardbarker.com/nba/articles/nba_teams_with_hard_caps_for_202627/s1_14822_44048142'],['NBA trade rules and 2026-27 salary matching — Legion Report','https://legionreport.com/nba-trade-rules-explained/'],['2027 NBA trade deadline set for Feb 11 — Hoops Rumors via Yardbarker','https://www.yardbarker.com/nba/articles/2027_nba_trade_deadline_set_for_february_11/s1_14822_44140863'],['Tax aprons glossary — Hoops Rumors','https://www.hoopsrumors.com/2025/01/hoops-rumors-glossary-tax-aprons-2.html'],['Luxury tax penalties glossary — Hoops Rumors','https://www.hoopsrumors.com/2024/11/hoops-rumors-glossary-luxury-tax-penalties-4.html'],['NFL announces 2026 salary cap of $301.2M — NFL.com','https://amp.nfl.com/news/nfl-announces-2026-salary-cap-set-at-301-2-million-per-team'],['NFL salary cap space, 2026 & 2027 — Over The Cap','https://overthecap.com/salary-cap-space'],['NFL team salary cap pages — Over The Cap','https://overthecap.com/salary-cap/detroit-lions'],['2026-27 NFL important dates — NFL.com','https://www.nfl.com/_amp/2026-27-national-football-league-important-dates'],['2026 franchise & transition tag values — NBC Sports','https://www.nbcsports.com/nfl/profootballtalk/rumor-mill/news/nfl-announces-franchise-tag-transition-tag-values-for-2026'],['NFL CBA Art. 12: minimum cash spending — Over The Cap','https://overthecap.com/collective-bargaining-agreement/article/12/section/9/(b)/']];
$('#foot').innerHTML=`<p><b>Cap Mechanics</b> is built and updated daily by Ian Méndez. <a href="/about">About the site and how the numbers are gathered</a>.</p><details><summary>About the data and sources</summary><p> NBA payrolls and rosters come from JJNBA team cap sheets as of ${DATA.asof}; tax bills are estimates assuming payroll holds through season's end. Hard-cap status comes from JJNBA's tracking and a July 2026 Hoops Rumors report. NFL team figures and player cap hits come from Over The Cap as of ${DATA.asof}; 2027 figures are projections. NFL player tables show the full active roster plus injured-reserve players at $2.5M or more; practice-squad and futures deals are left out. Trackers count holds, incentives and dead money slightly differently, so small differences from other sites are normal.</p><ol>${SOURCES.map(([t,u])=>`<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ol></details>`;

/* ================= NFL 2027: cap space vs effective cap space ================= */
function capWalk27(t){const C=NFL_CAP27,fill=t.space27-t.eff27,open=Math.max(0,51-t.n27);
  const rows=[['Projected 2027 cap',C,'start','The league-wide cap projection.'],
    ...(t.carry27>0.05?[['Carryover from 2026',t.carry27,'plus','Estimated unused 2026 room that rolls into 2027.']]:[]),
    ['Contracts already signed',-t.active27,'minus',`${t.n27} players under contract for 2027.`],
    ['Dead cap',-t.dead27,'minus','Charges for players already gone.'],
    [`${TM('cap_space','Cap space')}`,t.space27,'total','What the books show today.'],
    ['Filling the roster and signing draft picks',-fill,'minus',open?`${open} more player${open>1?'s':''} needed to reach the 51 that count in the offseason, plus the rookie class.`:'Their draft class, since they already have 51 or more signed.'],
    [`${TM('eff_space','Effective cap space')}`,t.eff27,'total','What they can actually spend in free agency.']];
  const mx=Math.max(C,1),bar=v=>`<i style="width:${Math.min(100,Math.abs(v)/mx*100).toFixed(1)}%"></i>`;
  return `<h3 style="margin-top:22px">2027: cap space vs. effective cap space</h3>
  <p class="story" style="margin-top:4px">Cap space is the projected cap plus room carried over from 2026, minus everything already on the books. ${TM('eff_space','Effective cap space')} goes one step further: in the offseason only a team's 51 biggest cap hits count, so every team has to get to 51 players and sign its draft picks before it can spend on anyone else. For the ${esc(t.name.split(' ').slice(-1)[0])}, that costs about <b>${fm(fill)}</b>, which is the gap between the two numbers.</p>
  <div class="walk">${rows.map(([l,v,k,d])=>`<div class="wr ${k}"><div class="wl"><b>${l}</b><span>${d}</span></div><div class="wb ${v<0&&k==='total'?'neg':''}">${k==='total'||k==='start'?bar(v):''}</div><div class="wv ${k==='total'?cls(v):''}">${k==='minus'?'−'+fm(-v):k==='plus'?'+'+fm(v):fm(v)}</div></div>`).join('')}</div>
  <p class="note">Projections, including the ${TM('rollover','carryover')} estimate, from Over The Cap; the 2027 cap isn't official until March.</p>`}

/* ================= NFL player pages ================= */
const NFLPI=DATA.nflPIndex||[],NFLP_BY_SLUG=Object.fromEntries(NFLPI.map(p=>[p.slug,p])),NFLP_BY_KEY=Object.fromEntries(NFLPI.map(p=>[p.tid+'|'+p.n,p]));
const PLF=(tid,name)=>{const p=NFLP_BY_KEY[tid+'|'+name];return p?`<a class="tl" href="/nfl/player/${p.slug}">${esc(name)}</a>`:esc(name)};
const NFLPD={};
function loadNflPlayers(ix){if(NFLPD[ix.tid]){return}fetch('/nfl/players/'+ix.tid+'.json').then(r=>r.json()).then(j=>{NFLPD[ix.tid]=j;
  const cur=NFLP_BY_SLUG[location.pathname.split('/').pop().replace(/\.html$/,'')];if(cur&&cur.tid===ix.tid)$('#app').innerHTML=viewNflPlayer(cur)}).catch(()=>{const el=$('#nflpBody');if(el)el.innerHTML='<p class="note">Couldn\'t load contract details. Refresh the page to try again.</p>'})}
/* plain-English versions of Over The Cap's contract labels */
function dealLabel(h){const m=/^(.*?),\s*signed (\d{4})$/.exec(h||'');if(!m)return h;const ty={'UFA':'Free-agent deal','Extension':'Extension','Drafted':'Rookie deal','Rookie':'Rookie deal','UDFA':'Undrafted rookie deal','SFA':'Street free-agent deal','Practice':'Practice-squad deal','Franchise':'Deal after a franchise tag','Transition':'Transition tag','RFA':'Restricted free-agent tender','ERFA':'Exclusive-rights tender','Other':'Reworked deal','Restructure':'Reworked deal','Waiver':'Waiver claim'}[m[1]]||m[1];return `${ty}, signed ${m[2]}`}
function faLabel(f){const m=/^(\d{4})\s*(.*)$/.exec(f||'');if(!m)return 'Free agent '+f;const k=m[2].trim();return k==='Void'?`Free agent in ${m[1]} (contract voids)`:k==='RFA'?`Restricted free agent in ${m[1]}`:k==='ERFA'?`Exclusive-rights free agent in ${m[1]}`:`Free agent in ${m[1]}`}
const INC=DATA.nflInc||null;
const fk=v=>v<1?'$'+Math.round(v*1000)+'K':fm(v,2);
const incPct=x=>x.cur!=null&&x.thr?Math.max(0,Math.min(100,x.cur/x.thr*100)):null;
const incNeed=x=>x.cur!=null&&x.thr?(x.thr-x.cur).toLocaleString('en-US',{maximumFractionDigits:1})+' to go':'';
const incWho=(tid,n)=>{const p=NFLP_BY_KEY[tid+'|'+n];return p?`<a href="/nfl/player/${p.slug}">${esc(n)}</a>`:esc(n)};
function incBox(tid,n){if(!INC)return '';const L=INC.items.filter(x=>x.tid===tid&&x.n===n),E=INC.earned.filter(x=>x.tid===tid&&x.n===n);if(!L.length&&!E.length)return '';
  const inPlay=L.filter(x=>x.status!=='earned'&&x.status!=='missed').reduce((a,x)=>a+x.amt,0),earned=E.filter(x=>!x.esc).reduce((a,x)=>a+x.amt,0);
  const row=(x,done)=>{const pct=done?100:incPct(x);return `<div class="ibr"><div>${done?`<b>Earned ${fk(x.amt)}${x.esc?' future raise':''}</b>${x.req?': '+esc(x.req):''}`:`<b>${fk(x.amt)}</b> ${x.esc?'future salary raise ':''}for ${esc(x.req)}${x.cur!=null?`: ${x.cur.toLocaleString('en-US')} so far, ${incNeed(x)}`:''}${x.note?`. ${esc(x.note)}`:''} <span class="dim">(next chance: ${esc(x.game)})</span>`}</div>${pct!=null?`<div class="ibar${done?' done':''}"><i style="width:${pct.toFixed(1)}%"></i></div>`:''}</div>`};
  return `<details class="incbox"><summary><b>Incentives, 2026 season</b><span>${earned?`${fk(earned)} earned`:''}${earned&&inPlay?' · ':''}${inPlay?`${fk(inPlay)} still in play`:''}</span></summary>
  <div class="ibody">${E.map(x=>row(x,true)).join('')}${L.map(x=>row(x,false)).join('')}<a class="tmore" href="/nfl/incentives">Every incentive in play</a></div></details>`}
function viewNbaTrades(){const D=DATA.nbaTrades;if(!D)return '<p>No trades yet.</p>';const T=NBA_T;
  const sal=(id,n)=>{const t=nbaById[id],r=t&&t.p.find(r=>r[0]===n);return r?[r[3]||0,r[4]]:[null,null]};
  const sum=a=>a.reduce((x,r)=>x+(r[1]||0),0),sum2=a=>a.reduce((x,r)=>x+(r[2]||0),0);
  const dt=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const chip=p=>{const k=nbaTier(p);return `<span class="chip" style="--c:${TIER_COL[k.k]}">${k.short}</span>`};
  const sides=tr=>tr.teams.map(x=>{const t=nbaById[x.id];const inS=x.in.map(n=>[n,...sal(x.id,n)]),outS=tr.teams.filter(y=>y!==x).flatMap(y=>y.in.map(n=>{const r=sal(y.id,n);return [n,tr.was&&tr.was[n]?tr.was[n]:r[0],r[1]]})); /* was: salary before a trade kicker */
    const after=t.payroll,before=after-sum(inS)+sum(outS),xb=nbaTax(before,t.rep).bill,xa=nbaTax(after,t.rep).bill,fut=sum2(inS)-sum2(outS);return {x,t,inS,outS,after,before,xb,xa,fut}});
  /* agreed but not official: players are still on their old teams' sheets, so work out what the payrolls will be */
  const moved=tr=>tr.teams.every(x=>x.in.every(n=>nbaById[x.id].p.some(r=>r[0]===n)));
  const pend=(D.pending||[]).map(tr=>({tr,done:moved(tr),S:moved(tr)?sides(tr):tr.teams.map(x=>{const t=nbaById[x.id],o=tr.teams.filter(y=>y!==x);
    const inS=x.in.map(n=>{const f=o.map(y=>[n,...sal(y.id,n)]).find(r=>r[1]!=null)||[n,null,null];return tr.pay&&tr.pay[n]?[n,tr.pay[n],f[2]]:f}),outS=o.flatMap(y=>y.in).map(n=>[n,...sal(x.id,n)]).filter(r=>r[1]!=null);
    const before=t.payroll,after=before-sum(outS)+sum(inS);return {x,t,inS,outS,after,before,xb:nbaTax(before,t.rep).bill,xa:nbaTax(after,t.rep).bill,fut:sum2(inS)-sum2(outS)}})}));
  const all=D.trades.map(tr=>({tr,S:sides(tr)}));const big=all.flatMap(a=>a.S).sort((a,b)=>Math.abs(b.after-b.before)-Math.abs(a.after-a.before))[0];
  const pl=r=>{const p=DATA.nbaPlayers.find(q=>q.n===r[0]);return `${p?`<a class="tl" href="/nba/player/${p.slug}">${esc(r[0])}</a>`:esc(r[0])} <span class="dim">${r[1]!=null?fm(r[1],2):''}</span>`};
  const side=s=>{const d=s.after-s.before;return `<div class="card"><h3><a href="/nba/${slug(s.t.name)}">${esc(s.t.name)}</a></h3>
    <p class="note" style="margin:2px 0 6px"><b>Get:</b> ${[...s.inS.map(pl),...s.x.other.map(esc)].join(', ')||'nothing'}<br><b>Send:</b> ${s.outS.map(pl).join(', ')||'picks only'}</p>
    <table class="brk"><tr><td>Payroll</td><td>${fm(s.before)} → <b>${fm(s.after)}</b> <span class="${d>0.05?'neg':d<-0.05?'pos':''}">(${d>=0?'+':'−'}${fm(Math.abs(d)).slice(1)})</span></td></tr>
    <tr><td>Status</td><td>${chip(s.before)} → ${chip(s.after)}</td></tr>
    ${s.xb||s.xa?`<tr><td>Est. tax bill</td><td>${s.xb?fm(s.xb):'$0'} → <b>${s.xa?fm(s.xa):'$0'}</b></td></tr>`:''}
    <tr><td>2027-28 money</td><td class="${s.fut>0.05?'neg':s.fut<-0.05?'pos':''}">${Math.abs(s.fut)<0.05?'No change':(s.fut>0?'+':'−')+fm(Math.abs(s.fut)).slice(1)+(s.fut>0?' added':' cleared')}</td></tr></table></div>`};
  return `<div class="crumb"><a href="/">Home</a> / <a href="/nba">NBA</a> / Trade tracker</div>
  <h1>NBA trade tracker 2026-27</h1>
  <p class="story"><b>${D.trades.length} trades</b> are official so far this season, ahead of the Feb 11, 2027 deadline at 3:00 pm ET.${pend.length?` ${pend.length===1?'One more is':pend.length+' more are'} agreed but not official yet.`:''} Each one below shows what it did to both teams' payrolls, luxury tax position and 2027-28 books.${big?` The biggest payroll swing: the ${esc(big.t.name)}, ${big.after>big.before?'up':'down'} ${fm(Math.abs(big.after-big.before))}.`:''}</p>
  <p class="note">Payrolls are today's, with and without each trade, so moves made since then are counted on both sides. Tax estimates use the ${fm(T.tax)} tax line and assume the payroll holds through the end of the season.</p>
  ${pend.map(({tr,S,done})=>`<h2>${esc(tr.title)}</h2><p class="note"><b>Agreed ${dt(tr.date)}, not official yet.</b> ${esc(tr.note||'')} ${done?'Our team pages already count it, like our source does.':`The numbers below are what it would do. Team pages and the trade machine change once it's official.`}</p><div class="grid g2">${S.map(side).join('')}</div>`).join('')}
  ${all.map(({tr,S})=>`<h2>${esc(tr.title)}</h2><p class="note">Official ${dt(tr.date)}</p><div class="grid g2">${S.map(side).join('')}</div>`).join('')}
  <p class="note" style="margin-top:16px">Trades from <a href="${D.source.url}" rel="noopener">${esc(D.source.name)}</a>; salaries from each team's cap sheet as of ${DATA.asof}. Try your own deal in the <a href="/trade">trade machine</a>.</p>
  `+faqList([[`When is the 2027 NBA trade deadline?`,`Thursday, Feb 11, 2027, at 3:00 pm ET.`],
    [`How many trades have been made in the 2026-27 NBA season?`,`${D.trades.length} official trades as of ${dt(D.asof)}, not counting offseason deals.`],
    [`How do NBA trades affect the luxury tax?`,`The tax is based on payroll on the last day of the regular season, so a trade before the deadline can push a team over the ${fm(T.tax)} tax line or get it under. Teams above the aprons face extra limits on how much salary they can take back.`]]);}
function viewNfl27(){const Z=DATA.nfl27||{},yn=(v,d=1)=>v<0?'−'+fm(-v,d):fm(v,d);
  const R=NFL.slice().sort((a,b)=>b.eff27-a.eff27),over=R.filter(t=>t.eff27<0),mx=Math.max(...R.map(t=>Math.abs(t.eff27)));
  const pool=k=>{const o=[];for(const t of NFL)((Z[t.id]||{})[k]||[]).forEach(r=>o.push([t,...r]));return o};
  const cuts=pool('cut').sort((a,b)=>b[5]-a[5]).slice(0,15),fas=pool('fa').sort((a,b)=>(b[3]||0)-(a[3]||0)).slice(0,20),rss=pool('rs').sort((a,b)=>b[6]-a[6]).slice(0,12);
  const tl=t=>`<a href="/nfl/${slug(t.name)}/2027">${esc(nick(t.name))}</a>`;
  return `<div class="crumb"><a href="/">Home</a> / <a href="/nfl">NFL</a> / 2027 cap space</div>
  <h1>NFL cap space 2027</h1>
  <p class="story">The 2027 salary cap is projected at <b>$327M</b>, up from $301.2M. The ${esc(R[0].name)} lead the league with <b>${yn(R[0].eff27)}</b> of ${TM('eff_space','effective space')}, while the ${esc(R[31].name)} sit at <b>${yn(R[31].eff27)}</b>. ${over.length} teams are projected over once a full roster and draft class are counted, so they'll need cuts, restructures or extensions before the league year starts in March.</p>
  <div class="grid g4">
   <div class="stat"><div class="lab">Projected 2027 cap</div><div class="val">$327M</div><div class="sm">Over The Cap projection</div></div>
   <div class="stat"><div class="lab">Most effective space</div><div class="val pos">${yn(R[0].eff27)}</div><div class="sm">${esc(R[0].name)}</div></div>
   <div class="stat"><div class="lab">Least</div><div class="val ${cls(R[31].eff27)}">${yn(R[31].eff27)}</div><div class="sm">${esc(R[31].name)}</div></div>
   <div class="stat"><div class="lab">Projected over</div><div class="val">${over.length} teams</div><div class="sm">before cuts and restructures</div></div>
  </div>
  ${spTabs('2027 cap space sections',[['teams','All 32 teams'],['cuts','Cut candidates'],['restructures','Restructures'],['free-agents','Free agents'],['questions','Questions']])}
  <section class="spanel" role="tabpanel" data-spanel="teams"><h2>All 32 teams, ranked</h2><p class="note">Effective space counts a full 51-man offseason roster and the draft class. Both columns already include the 2026 room each team is expected to carry over. Tap a team for its cut candidates and free agents.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>#</th><th style="text-align:left">Team</th><th>Effective</th><th class="ph-hide"></th><th>Cap space</th><th class="ph-hide">Carryover included</th><th class="ph-hide">Signed</th><th class="ph-hide">2027 dead cap</th></tr></thead><tbody>
  ${R.map((t,i)=>`<tr><td>${i+1}</td><td style="text-align:left"><a href="/nfl/${slug(t.name)}/2027">${esc(t.name)}</a></td><td class="${cls(t.eff27)}"><b>${yn(t.eff27)}</b></td><td class="ph-hide" style="width:22%"><div class="bar" style="--c:${t.eff27<0?'#dc2626':'#059669'}"><i style="width:${(Math.abs(t.eff27)/mx*100).toFixed(1)}%"></i></div></td><td>${yn(t.space27)}</td><td class="ph-hide">${yn(t.carry27)}</td><td class="ph-hide">${t.n27}</td><td class="ph-hide">${fm(t.dead27)}</td></tr>`).join('')}</tbody></table></div>
  </section><section class="spanel" role="tabpanel" data-spanel="cuts" hidden><h2>Biggest cut savings around the league</h2><p class="note">The releases that would free the most 2027 cap before June 1, after dead cap. The math, not predictions.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>Team</th><th>2027 cap hit</th><th class="ph-hide">Dead cap</th><th>Savings</th></tr></thead><tbody>
  ${cuts.map(r=>`<tr><td>${PLF(r[0].id,r[1])} <span class="dim">${esc(r[2]||'')}</span></td><td>${tl(r[0])}</td><td>${fm(r[3],1)}</td><td class="ph-hide">${fm(r[4],1)}</td><td class="pos"><b>${fm(r[5],1)}</b></td></tr>`).join('')}</tbody></table></div>
  </section><section class="spanel" role="tabpanel" data-spanel="restructures" hidden><h2>Biggest restructure room</h2><p class="note">Large 2027 base salaries that could be converted to a bonus and spread out. Rough estimate: everything above about $1.3M converts, spread over up to five years.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>Team</th><th>2027 base</th><th>Rough room</th></tr></thead><tbody>
  ${rss.map(r=>`<tr><td>${PLF(r[0].id,r[1])} <span class="dim">${esc(r[2]||'')}</span></td><td>${tl(r[0])}</td><td>${fm(r[3],1)}</td><td class="pos"><b>~${fm(r[6])}</b></td></tr>`).join('')}</tbody></table></div>
  </section><section class="spanel" role="tabpanel" data-spanel="free-agents" hidden><h2>Top pending free agents</h2><p class="note">The biggest 2026 cap hits on contracts that end after this season.</p>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>Team</th><th>2026 cap hit</th><th class="ph-hide">Type</th><th class="ph-hide">Dead cap if he leaves</th></tr></thead><tbody>
  ${fas.map(r=>`<tr><td>${PLF(r[0].id,r[1])} <span class="dim">${esc(r[2]||'')}</span></td><td>${tl(r[0])}</td><td>${r[3]!=null?fm(r[3],1):'—'}</td><td class="ph-hide">${r[4]}</td><td class="ph-hide">${r[5]?fm(r[5],1):'<span class="dim">—</span>'}</td></tr>`).join('')}</tbody></table></div>
  </section>`+spPanel('questions',faqList([[`What is the NFL salary cap for 2027?`,`It's projected at $327M per team, up from $301.2M in 2026. The league sets the official number shortly before the league year starts in March.`],
    [`Which NFL team has the most cap space in 2027?`,`The ${esc(R[0].name)}, with ${yn(R[0].eff27)} of effective space projected, followed by the ${esc(R[1].name)} (${yn(R[1].eff27)}) and ${esc(R[2].name)} (${yn(R[2].eff27)}).`],
    [`Which NFL teams are over the 2027 cap?`,over.length?`${over.length} teams project below zero effective space: ${over.slice().reverse().slice(0,6).map(t=>esc(nick(t.name))).join(', ')}${over.length>6?' and more':''}. They'll clear room with releases, restructures and extensions.`:'None right now.'],
    [`What is effective cap space?`,`Cap space minus the cost of filling out a 51-man offseason roster and signing the draft class. It's what a team can actually spend in free agency.`],
    [`Does unused 2026 cap space carry over?`,`Yes. Any 2026 room a team doesn't use rolls over to 2027, dollar for dollar. The numbers here already include Over The Cap's estimate; the real figure is set after the regular season.`]]))+`<p class="note">Cap and team projections from Over The Cap; player contract math from Over The Cap contract pages, as of ${DATA.asof}. Player lists cover the contracts tracked on this site.</p>`;}
/* ================= How the NFL cap works =================
   One made-up deal: 4 years, $80M, $40M signing bonus, salaries of 1, 9, 15 and 15. Each step lists, per year,
   [salary, signing bonus, restructure bonus, dead cap] on the cap and the cash paid. Both always add up to the same total. */
const HOW=[
 {k:'Sign',h:'He signs for four years and $80M',cap:[[1,10,0,0],[9,10,0,0],[15,10,0,0],[15,10,0,0],[0,0,0,0]],paid:[41,9,15,15,0],
  p:[`Half of it is a $40M signing bonus. He's paid that right away, but the cap ${TM('prorated','spreads it evenly')} over the four years, so it counts $10M a year.`,"That's why a player can be paid $41M in a year when he only counts $11M. <b>What he's paid and what he counts are two different numbers.</b>"],
  s:'Paid: $80M. Counted on the cap: $80M. It just counts later than he gets it.'},
 {k:'Restructure',h:'His team needs room in Year 3',cap:[[1,10,0,0],[9,10,0,0],[1,10,7,0],[15,10,7,0],[0,0,0,0]],paid:[41,9,15,15,0],
  p:["He's due a $15M salary in Year 3. The team pays $14M of it as a new bonus instead, and that bonus gets split across the two years left.",`This is called a ${TM('restructure','restructure')}. His Year 3 ${TM('cap_hit','cap hit')} drops from $25M to $18M. Year 4 goes up from $25M to $32M. <b>He's still paid the same. The team just moved the bill.</b>`],
  s:"$7M saved in Year 3, $7M added to Year 4."},
 {k:'Void years',h:'What if they want even more room?',cap:[[1,10,0,0],[9,10,0,0],[1,10,2.8,0],[15,10,2.8,0],[0,0,0,8.4]],paid:[41,9,15,15,0],
  p:[`The team can add three fake years, called ${TM('void','void years')}, to the end of the deal. He'll never play them. They're only there so the $14M bonus can be split five ways instead of two.`,"Year 3 drops to $13.8M. But the contract ends after Year 4, and the $8.4M that hasn't counted yet lands all at once. <b>The team is paying for a player who may be gone.</b>"],
  s:"$11.2M saved in Year 3. $8.4M of dead cap the year after he's done."},
 {k:'Cut',h:'Or they cut him after Year 2',cap:[[1,10,0,0],[9,10,0,0],[0,0,0,20],[0,0,0,0],[0,0,0,0]],paid:[41,9,0,0,0],
  p:[`Say none of that happened, and they release him after two years. Only half of his signing bonus has counted so far. The other $20M counts right away. <b>That's ${TM('dead','dead cap')}.</b>`,"It isn't a new payment. He got that money the day he signed. They skip his $15M salary, but Year 3 only gets $5M cheaper, from $25M to $20M."],
  s:'Paid: $50M. Counted on the cap: $50M. (If any salary was still guaranteed, that would count too.)'},
 {k:'June 1',h:'Same cut, but after June 1',cap:[[1,10,0,0],[9,10,0,0],[0,0,0,10],[0,0,0,10],[0,0,0,0]],paid:[41,9,0,0,0],
  p:[`If the release counts as ${TM('june1','after June 1')}, the $20M of dead cap is split over two years: $10M now and $10M next year.`,"That saves $15M in Year 3 instead of $5M. <b>Teams can cut two players a year in March and have them treated this way</b>, but they don't get the room until June, after most of free agency is over."],
  s:'Same $20M of dead cap, spread over two years.'}];
const HOWQ=[['how-teams-over-the-cap-sign-players','More on how teams afford big deals'],['what-is-a-restructure','More on restructures'],['what-are-void-years','More on void years'],['what-is-dead-cap','More on dead cap'],['post-june-1-cut','More on post-June 1 cuts']];
const HOWP='#b4bdcc';
const HOWC=[['var(--nfl)','Salary'],['var(--ink)','Signing bonus'],['var(--warn)','New bonus from the restructure'],['var(--bad)','Dead cap']];
const hm=v=>'$'+(v%1?v.toFixed(1):v)+'M';
function howReal(i){const T=id=>{const t=nflById[id];return t?`<a href="/nfl/${slug(t.name)}">${esc(nick(t.name))}</a>`:''},X=DATA.nflHow||{};
  if(i===0&&X.cash){const [n,t,c,h]=X.cash;return `The ${T(t)} are paying ${PLF(t,n)} <b>${fm(c)}</b> this season. He counts <b>${fm(h)}</b> on their cap.`}
  if(i===1){const o=[];for(const t of NFL)(((DATA.nfl27||{})[t.id]||{}).rs||[]).forEach(r=>o.push([t.id,...r]));const r=o.sort((a,b)=>b[6]-a[6])[0];
    return r?`${PLF(r[0],r[1])} is set to count <b>${fm(r[4])}</b> for the ${T(r[0])} in 2027. A restructure could clear about <b>${fm(r[6])}</b> of that and push it into later years.`:''}
  if(i===2){const r=(DATA.nflFA||[]).slice().sort((a,b)=>(b[7]||0)-(a[7]||0))[0];return r&&r[7]?`${PLF(r[1],r[0])}'s contract ends after this season. If he leaves, the ${T(r[1])} still have <b>${fm(r[7])}</b> to count in 2027.`:''}
  if(i===3){const o=[];for(const t of NFL)(t.deadList||[]).forEach(r=>{if((NFLP_BY_SLUG[slug(r[0])]||{}).tid!==t.id)o.push([t.id,...r])});const r=o.sort((a,b)=>b[2]-a[2])[0];return r?`${esc(r[1])} is no longer on the ${T(r[0])}, but he still counts <b>${fm(r[2])}</b> on their cap this season. It's the biggest dead cap charge in the league.`:''}
  if(i===4&&X.june){const [n,t,a,b]=X.june;return `If the ${T(t)} released ${PLF(t,n)} next offseason, they'd save <b>${fm(a)}</b> on the 2027 cap before June 1, or <b>${fm(b)}</b> after it.`}
  return ''}
function viewHow(){const top=NFL.slice().sort((a,b)=>b.space-a.space)[0],over=NFL.filter(t=>t.eff27<0).length;
  return `<div class="crumb"><a href="/">Home</a> / <a href="/nfl">NFL</a> / How the cap works</div>
  <h1>How the NFL salary cap works</h1>
  <p class="story">Every team gets the same limit, <b>$301.2M</b> in 2026, plus any room it ${TM('rollover','saved from last year')}. It can't go over. But when a player gets paid and when he counts on the cap are often years apart, and that's where most of the confusion comes from.</p>
  <h2>The contract</h2>
  <p>We made up a deal to show how it works: <b>four years, $80M</b>. Half is a signing bonus and half is salary.</p>
  <div class="tablewrap"><table class="tb hdeal"><thead><tr><th></th><th>Year 1</th><th>Year 2</th><th>Year 3</th><th>Year 4</th><th>Total</th></tr></thead><tbody><tr><td>Bonus</td><td>$40M</td><td>—</td><td>—</td><td>—</td><td>$40M</td></tr><tr><td>Salary</td><td>$1M</td><td>$9M</td><td>$15M</td><td>$15M</td><td>$40M</td></tr></tbody></table></div>
  <h3 style="margin-top:20px">Why is his salary $1M, then $9M, then $15M?</h3>
  <p class="hwhy"><b>Year 1 is low because of the bonus.</b> He just got $40M, so he can play for about the minimum. That keeps his first cap hit small.</p>
  <p class="hwhy"><b>Later years are higher because the team can still get out.</b> Those salaries often aren't guaranteed. If he's not worth $15M by Year 3, they can cut him and not pay it.</p>
  <p class="hwhy"><b>The cap usually goes up, too.</b> A $25M cap hit in Year 4 takes up less of the cap than it would today.</p>
  <p class="hwhy">Not every deal looks exactly like this, but a lot of the big ones start small and grow.</p>
  <h2>What can happen to it</h2>
  <div class="how"><div class="seg" role="tablist" aria-label="What happens to the contract">${HOW.map((x,i)=>`<button type="button" role="tab" data-how="${i}" aria-selected="${!i}" class="${i?'':'on'}">${x.k}</button>`).join('')}</div>
   ${HOW.map((x,i)=>`<div class="hp" role="tabpanel" data-hp="${i}"${i?' hidden':''}><h2>${x.h}</h2>${x.p.map(t=>`<p>${t}</p>`).join('')}<p class="hmore"><a href="/nfl/${HOWQ[i][0]}">${HOWQ[i][1]}</a></p></div>`).join('')}
   <p class="hcap">What he's paid vs. what he counts on the cap <span class="hmil">(in millions)</span></p><div class="hbars" id="hBars" role="group" aria-label="Cap hit by year">${[0,1,2,3,4].map(y=>`<div class="hbar" data-y="${y}" tabindex="0" role="button"><div class="hb cash"><b></b><i style="background:${HOWP}"></i></div><div class="hb cap"><b></b><i style="background:${HOWC[3][0]}"></i><i style="background:${HOWC[2][0]}"></i><i style="background:${HOWC[0][0]}"></i><i style="background:${HOWC[1][0]}"></i></div></div>`).join('')}</div>
   <div class="hrow">${['Year 1','Year 2','Year 3','Year 4','After'].map(t=>`<span>${t}</span>`).join('')}</div>
   <p class="hnote" id="hNote" aria-live="polite"></p>
   <div class="legend" id="hLeg"></div>
   <p class="hsum" id="hSum"></p>
   ${HOW.map((x,i)=>{const r=howReal(i);return r?`<div class="hreal" data-hr="${i}"${i?' hidden':''}><b>Real example:</b> ${r}</div>`:''}).join('')}
   <button type="button" class="btn nfl hnext" id="hNext"></button></div>
  ${faqList([
   [`How do teams that are over the cap keep signing players?`,`They move money into later years. Restructures turn this year's salary into a bonus that counts over several years, and new deals are built with small first-year cap hits. The bill still comes, but the cap usually goes up every year, so it takes up a smaller share.`],
   [`Is dead cap money the team still has to pay?`,`Mostly no. It's usually bonus money the player already received that hasn't counted on the cap yet. If part of his salary was still guaranteed when he was cut, the team does owe that.`],
   [`Can a team lose cap space it doesn't use?`,`No. Whatever is left at the end of the season carries over to the next one.`],
   [`What happens in March?`,`The new league year starts, and every team has to be under the new cap. ${over} teams are projected over for 2027 once a full roster is counted, so expect cuts and restructures in the weeks before.`],
   [`Is a bigger contract always a bigger cap hit?`,`No. A player on a huge new deal can count less than one on an older, smaller deal, because the first years are usually the cheapest on the cap.`]])}
  <a class="mechcta" href="/glossary" style="margin-top:24px"><span><b>See a term you don't know?</b><span>Every NFL and NBA cap term, in plain English.</span></span><span class="go">Glossary</span></a>
  <a class="mechcta" href="/nfl/cap-mechanic" style="margin-top:12px"><span><b>Now try it yourself</b><span>Pick a team and cut, trade and restructure until it's under the 2027 cap.</span></span><span class="go">Be a Cap Mechanic</span></a>
  <p class="note">The contract is made up. The real examples come from Over The Cap and update daily, as of ${DATA.asof}.</p>`}
function mountHow(){let cur=0;const YR=['Year 1','Year 2','Year 3','Year 4','After the deal'],NM=['salary','signing bonus','new bonus','dead cap'];
  const note=y=>{$('#hBars').classList.toggle('pick',y!=null);$$('#hBars .hbar').forEach((b,k)=>b.classList.toggle('on',k===y));
    if(y==null){$('#hNote').textContent=(matchMedia('(hover:hover)').matches?'Hover over':'Tap')+" a bar to see what's in it.";return}
    const pd=HOW[cur].paid[y],c=HOW[cur].cap[y],t=+c.reduce((a,v)=>a+v,0).toFixed(1),o=c.map((v,k)=>v?hm(v)+' '+NM[k]:'').filter(Boolean);
    $('#hNote').innerHTML=`<b>${YR[y]}: he's paid ${pd?hm(pd):'$0'} and counts ${t?hm(t):'$0'}</b><br>${!t?'Nothing counts on the cap.':o.length>1?'Cap hit: '+o.join(' + '):'The whole cap hit is '+NM[c.findIndex(v=>v)]+'.'}`};
  const draw=i=>{cur=i;const x=HOW[i],H=innerWidth<=600?165:200,lb=v=>hm(v).replace('M','<u>M</u>');
    $$('[data-how]').forEach(b=>{const on=+b.dataset.how===i;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
    $$('[data-hp]').forEach(e=>e.hidden=+e.dataset.hp!==i);$$('[data-hr]').forEach(e=>e.hidden=+e.dataset.hr!==i);
    $$('#hBars .hbar').forEach((b,y)=>{const c=x.cap[y],t=c.reduce((a,v)=>a+v,0);const pd=x.paid[y];b.querySelector('.cash b').innerHTML=t||pd?(pd?lb(pd):'$0'):'';b.querySelector('.cash i').style.height=pd/41*H+'px';b.querySelector('.cap b').innerHTML=t?lb(+t.toFixed(1)):'';
      const el=b.querySelectorAll('.cap i');[3,2,0,1].forEach((k,n)=>el[n].style.height=c[k]/41*H+'px')});
    $('#hBars').setAttribute('aria-label','Cap hit by year: '+x.cap.map((c,y)=>(y<4?'Year '+(y+1):'After')+' '+hm(+c.reduce((a,v)=>a+v,0).toFixed(1))).join(', '));
    $('#hLeg').innerHTML=`<span><i style="background:${HOWP}"></i>Cash he's paid</span>`+HOWC.filter((c,k)=>x.cap.some(y=>y[k])).map(c=>`<span><i style="background:${c[0]}"></i>${c[1]}</span>`).join('');
    $$('#hBars .hbar').forEach((b,y)=>b.setAttribute('aria-label',YR[y]+': cash and cap hit'));note(null);$('#hSum').textContent=x.s;$('#hNext').textContent=i<HOW.length-1?'Next: '+HOW[i+1].k.toLowerCase().replace('june','June'):'Start over'};
  $$('#hBars .hbar').forEach((b,y)=>{b.onpointerenter=e=>{if(e.pointerType==='mouse')note(y)};b.onfocus=b.onclick=()=>note(y)});$('#hBars').onpointerleave=e=>{if(e.pointerType==='mouse')note(null)};
  $$('[data-how]').forEach(b=>b.onclick=()=>draw(+b.dataset.how));$('#hNext').onclick=()=>{draw((cur+1)%HOW.length);const e=$('.how');if(e.getBoundingClientRect().top<0)scrollTo({top:e.getBoundingClientRect().top+scrollY-80})};draw(0)}
/* ================= NFL cap question pages =================
   Short answer, the matching step(s) of the explainer contract, then live examples. Titles and descriptions also live in scripts/build.py (CAPQ). */
function howChart(i,cap,d){const x=HOW[i],YR=['Year 1','Year 2','Year 3','Year 4','After the deal'],NM=['salary','signing bonus','new bonus','dead cap'],pc=v=>(v/41*86).toFixed(2)+'%',lb=v=>hm(v).replace('M','<u>M</u>');
  const tx=y=>{const c=x.cap[y],t=+c.reduce((a,v)=>a+v,0).toFixed(1),pd=x.paid[y],o=c.map((v,k)=>v?hm(v)+' '+NM[k]:'').filter(Boolean);return `<b>${YR[y]}: he's paid ${pd?hm(pd):'$0'} and counts ${t?hm(t):'$0'}</b><br>${!t?'Nothing counts on the cap.':o.length>1?'Cap hit: '+o.join(' + '):'The whole cap hit is '+NM[c.findIndex(v=>v)]+'.'}`};
  return `<div class="pb" data-d="${d}"><p class="hcap">${cap} <span class="hmil">(in millions)</span></p><div class="hbars">${x.cap.map((c,y)=>{const t=+c.reduce((a,v)=>a+v,0).toFixed(1),pd=x.paid[y];
    return `<div class="hbar" tabindex="0" role="button" aria-label="${YR[y]}: cash and cap hit" data-n="${esc(tx(y))}"><div class="hb cash"><b>${t||pd?(pd?lb(pd):'$0'):''}</b><i style="height:${pc(pd)};background:${HOWP}"></i></div><div class="hb cap"><b>${t?lb(t):''}</b>${[3,2,0,1].map(k=>c[k]?`<i style="height:${pc(c[k])};background:${HOWC[k][0]}"></i>`:'').join('')}</div></div>`}).join('')}</div>
  <div class="hrow">${['Year 1','Year 2','Year 3','Year 4','After'].map(t=>`<span>${t}</span>`).join('')}</div><p class="hnote" aria-live="polite">${tx(d)}</p>
  <div class="legend"><span><i style="background:${HOWP}"></i>Cash he's paid</span>${HOWC.filter((c,k)=>x.cap.some(y=>y[k])).map(c=>`<span><i style="background:${c[0]}"></i>${c[1]}</span>`).join('')}</div></div>`}
const TLN=id=>{const t=nflById[id];return t?`<a href="/nfl/${slug(t.name)}">${esc(nick(t.name))}</a>`:''};
const qTable=(h,rows)=>`<div class="tablewrap"><table class="tb"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const qP=(n,id)=>`${n}<br><span class="qt">${TLN(id)}</span>`;
const CAPQ={
 'what-is-dead-cap':{k:'Dead cap',t:'What is dead cap in the NFL?',ti:'What Is Dead Cap in the NFL? Meaning and Examples',
  a:()=>`Dead cap is money that counts on a team's cap for a player who's no longer there. <b>Most of it is bonus money he was already paid</b> that the team hadn't finished counting.`,
  b:()=>`<h2>How it happens</h2><p class="story">Say a player signs for four years and gets a $40M signing bonus. It counts $10M a year. If he's cut after two years, only $20M has counted, so the other $20M lands on the cap right away.</p>${howChart(3,'A four-year, $80M deal, cut after Year 2',2)}
   <p class="story">The team skips the $30M in salary he had left. But he's paid $0 in Year 3 and still counts $20M.</p>
   <h2>The biggest dead cap charges this season</h2>${qTable(['Player','Dead cap'],NFL.flatMap(t=>(t.deadList||[]).filter(r=>(NFLP_BY_SLUG[slug(r[0])]||{}).tid!==t.id).map(r=>[r[0],t.id,r[1]])).sort((a,b)=>b[2]-a[2]).slice(0,10).map(r=>{const p=NFLP_BY_SLUG[slug(r[0])];return [qP(p?PLF(p.tid,p.n):esc(r[0]),r[1]),`<b>${fm(r[2])}</b>`]}))}`,
  q:()=>[['Does the team still have to pay dead cap?',"Usually not. He already got the money. The exception is salary that was guaranteed when he was cut, which the team does still owe."],['Does a trade leave dead cap?',"Yes. The old team keeps the bonus money it already paid. The new team takes on his salary and any bonuses still to come."],['Which team has the most dead cap?',(t=>`The ${esc(t.name)}, with ${fm(t.dead)} this season.`)(NFL.slice().sort((a,b)=>b.dead-a.dead)[0])]]},
 'what-is-a-restructure':{k:'Restructures',t:'What does it mean to restructure an NFL contract?',ti:'What Is an NFL Contract Restructure? How It Works',
  a:()=>`A restructure turns part of a player's salary into a bonus, so it can be spread over the years left on his deal. <b>The team gets cap room now and pays for it later.</b> The player still gets all of his money, and usually gets it sooner.`,
  b:()=>`<h2>Before and after</h2><p class="story">This player is due a $15M salary in Year 3. The team pays him $14M of it as a bonus, which counts $7M that year and $7M the next.</p><div class="grid g2">${howChart(0,'Before',2)}${howChart(1,'After the restructure',2)}</div>
   <p class="story">Year 3 drops from $25M to $18M. Year 4 goes from $25M to $32M. The total hasn't changed.</p>
   <h2>Who could clear the most room in 2027</h2><p class="note">A rough estimate: everything above about $1.3M in salary becomes a bonus, spread over up to five years.</p>${qTable(['Player','2027 cap hit','Room'],NFL.flatMap(t=>(((DATA.nfl27||{})[t.id]||{}).rs||[]).map(r=>[t.id,...r])).sort((a,b)=>b[6]-a[6]).slice(0,10).map(r=>[qP(PLF(r[0],r[1]),r[0]),fm(r[4]),`<b>~${fm(r[6])}</b>`]))}`,
  q:()=>[['Is a restructure a pay cut?',"No. He gets the same money. When a player agrees to take less, that's a pay cut, even though people often call both a restructure."],['Does the player have to agree?',"Often not. A lot of big contracts let the team turn salary into a bonus whenever it wants, and most players are happy to be paid early."],['Why not restructure everyone?',"Because the bill comes back. Later cap hits get bigger, and there's more dead cap if he's cut."]]},
 'what-are-void-years':{k:'Void years',t:'What are void years in an NFL contract?',ti:'What Are Void Years in the NFL? With Examples',
  a:()=>`Void years are fake seasons added to the end of a contract. The player never plays them. <b>They let the team spread a bonus over more years</b>, which makes his cap hits smaller while he's there and leaves a bill for after he's gone.`,
  b:()=>`<h2>With and without them</h2><p class="story">A team turns $14M of salary into a bonus with two years left. Without void years, it counts $7M a year. With three void years, it counts $2.8M a year, and the $8.4M left over lands when the deal ends.</p><div class="grid g2">${howChart(1,'No void years',2)}${howChart(2,'Three void years added',4)}</div>
   <h2>Who's leaving a bill behind</h2><p class="note">Contracts that end after this season. This is what counts on the team's 2027 cap if he isn't re-signed first.</p>${qTable(['Player','Left on the 2027 cap'],(DATA.nflFA||[]).filter(r=>r[7]).sort((a,b)=>b[7]-a[7]).slice(0,10).map(r=>[qP(PLF(r[1],r[0]),r[1]),`<b>${fm(r[7])}</b>`]))}`,
  q:()=>[['When do void years void?',"The date is in each contract. It's usually between the Super Bowl and the start of free agency in March."],['Can a team avoid the dead cap?',"Not for good, but it can put it off. If he signs a new deal before the old one voids, the leftover bonus can keep counting year by year."],['How far can a bonus be spread?',"Five years at most. That's why you'll often see just enough void years to get to five."]]},
 'post-june-1-cut':{k:'Post-June 1 cuts',t:'What is a <span style="white-space:nowrap">post-June 1</span> cut?',ti:'What Is a Post-June 1 Cut in the NFL?',
  a:()=>`It's a release that splits a player's dead cap over two years instead of one. <b>That saves the team more room this year</b> and pushes the rest to next year. Teams can cut up to two players this way as early as March.`,
  b:()=>`<h2>Same player, two dates</h2><p class="story">He has $20M in bonus money left to count. Cut him before June 1 and all of it counts this year. After June 1, it's $10M this year and $10M next year.</p><div class="grid g2">${howChart(3,'Cut before June 1',2)}${howChart(4,'Cut after June 1',2)}</div>
   <p class="story">In Year 3 that's $5M in savings before June 1, or $15M after. The catch is timing: the team doesn't get the room until June, when most free agents have already signed.</p>
   <h2>Where waiting would help the most</h2><p class="note">2027 savings on a release before and after June 1. This is the math on each contract, not a list of players we expect to be cut.</p>${qTable(['Player','Before June 1','After June 1'],((DATA.nflHow||{}).juneL||[]).map(r=>[qP(PLF(r[1],r[0]),r[1]),fm(r[2]),`<b>${fm(r[3])}</b>`]))}`,
  q:()=>[['Is the player stuck until June?',"No. If he's cut in March with a post-June 1 designation, he can sign with a new team right away. Only the cap math waits."],['Can a trade count as post-June 1?',"Only if it really happens after June 1. Teams can't give a March trade that label."],['Why June 1?',"It's the date in the league's agreement with the players. Before it, all of a player's leftover bonus counts this year. After it, only this year's share does."]]},
 'how-teams-over-the-cap-sign-players':{k:'Over the cap',t:'How do NFL teams over the cap keep signing players?',ti:'How Do NFL Teams Over the Cap Keep Signing Players?',
  a:()=>`They clear room first. A team can't sign anyone while it's over, but <b>it can cut players, restructure deals and sign extensions to get under</b>, sometimes by tens of millions in a few days. Then it builds the new contracts with small first-year cap hits.`,
  b:()=>{const o=NFL.filter(t=>t.eff27<0).sort((a,b)=>a.eff27-b.eff27);return `<h2>A big contract can start small</h2><p class="story">This deal is worth $80M, and he's paid $41M in Year 1. He only counts $11M that year.</p>${howChart(0,'A four-year, $80M deal',0)}
   <h2>Real deals signed this year</h2><p class="note">New contracts with the biggest gap between what the player is paid in 2026 and what he counts.</p>${qTable(['Player','Paid in 2026','2026 cap hit'],((DATA.nflHow||{}).cashL||[]).map(r=>[qP(PLF(r[1],r[0]),r[1]),fm(r[2]),`<b>${fm(r[3])}</b>`]))}
   ${o.length?`<h2>Teams projected over the 2027 cap</h2><p class="note">These count a full offseason roster. Restructure room is a rough estimate of what they could clear without cutting anyone.</p>${qTable(['Team','2027 space','Restructure room'],o.map(t=>[`<a href="/nfl/${slug(t.name)}/2027">${esc(nick(t.name))}</a>`,`<span class="neg">−${fm(-t.eff27)}</span>`,`<b>~${fm((((DATA.nfl27||{})[t.id]||{}).rs||[]).reduce((a,r)=>a+r[5],0))}</b>`]))}`:''}`},
  q:()=>[['Does the bill ever come due?',"Yes. Money pushed to later years still counts, and teams that do it a lot end up with big dead cap years. A cap that keeps going up makes it easier to carry."],['When do teams have to be under?',"All year, but the big date is the start of the league year in March, when the new cap kicks in."],['Can a team just pay a fine to go over?',"No. The NFL has a hard cap. There's no luxury tax like the NBA's."]]}};
const capqKey=()=>location.pathname.toLowerCase().replace(/\.html$/,'').split('/').filter(Boolean)[1];
function viewCapQ(){const k=capqKey(),x=CAPQ[k];return `<div class="crumb"><a href="/">Home</a> / <a href="/nfl">NFL</a> / <a href="/nfl/how-the-cap-works">How the cap works</a> / ${x.k}</div>
  <h1>${x.t}</h1><p class="story">${x.a()}</p>${x.b()}${faqList(x.q())}
  <h2>Keep going</h2><div class="ttools">${[['/nfl/how-the-cap-works','How the cap works','One contract, from signing to release'],...Object.entries(CAPQ).filter(e=>e[0]!==k).map(e=>['/nfl/'+e[0],e[1].k,e[1].t]),['/glossary','Glossary','Every cap term, in plain English']].map(([h,a,b])=>`<a href="${h}"><b>${a}</b><span>${b}</span></a>`).join('')}</div>
  <p class="note">The $80M contract is made up. Everything else comes from Over The Cap and updates daily, as of ${DATA.asof}.</p>`}
/* ================= 2027 free agents ================= */
const faSeg=()=>{const x=location.pathname.toLowerCase().replace(/\.html$/,'').split('/').filter(Boolean)[2];return (DATA.faPos||[]).find(p=>p[0]===x)||null};
const faTitle=()=>{const g=faSeg();return g?`2027 NFL Free Agent ${g[0]==='specialists'?'Kickers & Punters':g[1]}: Full List`:'2027 NFL Free Agents: Full List by Position'};
const FAV={rows:[],k:4,d:-1,all:false};
const FAC=[[0,'Player',1],[1,'Team',1],[4,'Avg. pay',-1],[3,'Age',1],[9,'Snaps',-1],[6,'Type',1],[5,'2026 cap hit',-1],[7,'Dead cap',-1]];
function drawFA(){const el=$('#faBox');if(!el)return;const {k,d}=FAV,val=r=>k===1?nick(nflById[r[1]].name):k===7?(r[7]||null):r[k];
  const L=FAV.rows.slice().sort((a,b)=>{const x=val(a),y=val(b);if(x==null||y==null)return (x==null)-(y==null)||b[4]-a[4];return (typeof x==='string'?x.localeCompare(y):x-y)*d||b[4]-a[4]}),S=FAV.all?L:L.slice(0,50);
  let C=FAC;if(matchMedia('(max-width:720px)').matches&&k>2){const x=FAC.find(c=>c[0]===k);C=[FAC[0],x,...FAC.slice(1).filter(c=>c!==x)]} // phones: sorted column sits next to the name
  const hd=c=>[6,5,7].includes(c)&&c!==k?' class="ph-hide"':'',cell={0:r=>`${PLF(r[1],r[0])} <span class="dim">${esc(r[2])}</span>`,1:r=>`<a href="/nfl/${slug(nflById[r[1]].name)}/2027#free-agents">${esc(nick(nflById[r[1]].name))}</a>`,4:r=>`<b>${fm(r[4],1)}</b>`,3:r=>r[3]||'—',9:r=>r[9]!=null?Math.round(r[9])+'%':'—',6:r=>r[6],5:r=>r[5]!=null?fm(r[5],1):'—',7:r=>r[7]?fm(r[7],1):'<span class="dim">—</span>'};
  el.innerHTML=`<label class="fasort">Sort by <select id="faSel">${FAC.map(([c,l])=>`<option value="${c}"${c===k?' selected':''}>${l}</option>`).join('')}</select></label>
  <div class="tablewrap"><table class="tb"><thead><tr>${C.map(([c,l])=>`<th${hd(c)}${c===k?` aria-sort="${d>0?'ascending':'descending'}"`:''}><button type="button" class="so" data-fs="${c}">${l}${c===k?(d>0?' ▲':' ▼'):''}</button></th>`).join('')}</tr></thead><tbody>${S.map(r=>`<tr>${C.map(([c])=>`<td${hd(c)}>${cell[c](r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${S.length<L.length?`<p style="margin:14px 0"><button type="button" class="btn ghost" data-fall>Show all ${L.length} players</button></p>`:''}`}
const faSort=c=>{if(FAV.k===c)FAV.d*=-1;else{FAV.k=c;FAV.d=FAC.find(x=>x[0]===c)[2]}drawFA()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-fs]');if(b){const c=+b.dataset.fs;faSort(c);const n=$(`#faBox [data-fs="${c}"]`);if(n)n.focus({preventScroll:true});return}if(e.target.closest('[data-fall]')){FAV.all=true;drawFA()}});
document.addEventListener('change',e=>{if(e.target.id==='faSel'){FAV.k=null;faSort(+e.target.value);$('#faSel').focus()}});
function viewNflFA(){const g=faSeg(),A=DATA.nflFA,R=g?A.filter(r=>g[2].includes(r[2])):A,u=R.filter(r=>r[6]==='UFA').length,low=g?g[1].toLowerCase():'players';
  const nav=`<nav class="ttabs" aria-label="Free agents by position"><a href="/nfl/free-agents" class="${g?'':'on'}">All</a>${DATA.faPos.map(p=>`<a href="/nfl/free-agents/${p[0]}" class="${g===p?'on':''}">${p[1]}</a>`).join('')}</nav>`;
  const tl=id=>`<a href="/nfl/${slug(nflById[id].name)}/2027#free-agents">${esc(nick(nflById[id].name))}</a>`;
  const table=()=>`<div id="faBox"></div>`;FAV.rows=R;FAV.k=4;FAV.d=-1;FAV.all=!!g;
  const young=R.filter(r=>r[6]==='UFA'&&r[3]&&r[3]<=27).slice(0,3),names=L=>L.map(r=>`${esc(r[0])} (${esc(nick(nflById[r[1]].name))})`).join(', ');
  const byT=NFL.map(t=>{const L=A.filter(r=>r[1]===t.id);return [t,L.length,L.reduce((x,r)=>x+(r[5]||0),0),L[0]]}).sort((a,b)=>b[2]-a[2]);
  return `<div class="crumb"><a href="/">Home</a> / <a href="/nfl">NFL</a> / ${g?`<a href="/nfl/free-agents">2027 free agents</a> / ${esc(g[1])}`:'2027 free agents'}</div>
  <h1>2027 NFL free agent${g?' '+esc(low):'s'}</h1>
  <p class="story"><b>${R.length} ${low}</b> have contracts that end after the 2026 season, and ${u} of them would be unrestricted, free to sign anywhere in March. The highest paid right now: ${names(R.slice(0,3))}.${young.length?` The priciest who'll be 27 or younger next season: ${names(young)}.`:''}</p>
  ${nav}
  ${g?table():`${spTabs('Free agent lists',[['players','All players'],['teams','By team'],['questions','Questions']])}${spPanel('players',`<h2>All free agents</h2>`+table(),1)}${spPanel('teams',`<h2>Free agents by team</h2><p class="note">2026 cap hits on expiring contracts. A big total means a lot of money comes off the books, and a lot of roster to replace.</p><div class="tablewrap"><table class="tb"><thead><tr><th>Team</th><th>Players</th><th>2026 cap hits</th><th>Highest paid</th></tr></thead><tbody>${byT.map(([t,n,v,p])=>`<tr><td>${tl(t.id)}</td><td>${n}</td><td><b>${fm(v,1)}</b></td><td>${p?PLF(t.id,p[0]):'—'}</td></tr>`).join('')}</tbody></table></div>`)}<section class="spanel" role="tabpanel" data-spanel="questions" hidden>`}
  ${faqList([[`Who are the top 2027 NFL free agent${g?' '+low:'s'}?`,`By current average pay: ${names(R.slice(0,5))}. That's a measure of price, not a ranking of the best players.`],
    [`When does 2027 NFL free agency start?`,`In mid-March 2027, when the new league year begins. Teams can re-sign their own players any time before that.`],
    [`What's the difference between UFA, RFA and ERFA?`,`UFA is unrestricted: he can sign anywhere. RFA is restricted: his team can match another team's offer. ERFA has exclusive rights: if his team offers the minimum, he can't talk to anyone else.`],
    [`Can a team keep a free agent off the market?`,`Yes, with the franchise or transition tag on one player a year, or by signing him to an extension first. Players can come off this list at any time.`]])}${g?'':'</section>'}
  ${mailBox('Get the weekly cap email','Player bonuses for now, then the biggest signings, cuts and tags once free agency gets going.')}
  <p class="note">Tap a column to sort by it. Dead cap is what lands on the 2027 cap if he leaves. The list starts with average yearly pay on each player's current contract, so good players on rookie deals start low; sort by snaps to see who actually plays. Snaps are the share of his team's plays this season, as of ${DATA.snapsAsof} (special teams plays for kickers, punters and long snappers). Contracts from Over The Cap, as of ${DATA.asof}; covers active-roster and injured-reserve players. See what each team can spend: <a href="/nfl/2027-cap-space">2027 cap space</a>.</p>`}
/* ================= Be a Cap Mechanic ================= */
const MECH={tid:null,mv:{}};
const MIN27=.93,VET27=1.3; // rough 2027 minimums: a rookie-scale replacement, and a veteran's base after a restructure
const mechId=p=>(p.url||'').split('/').pop();
/* Each team has its own address, /nfl/cap-mechanic/<team>, with the moves after the #. Older links (/nfl/cap-mechanic#CHI-c123) still work and are rewritten to the new address. */
const mechUrl=t=>'/nfl/cap-mechanic/'+slug(t.name);
function mechParse(){const seg=location.pathname.toLowerCase().replace(/\.html$/,'').split('/').filter(Boolean)[2],pt=NFL.find(t=>slug(t.name)===seg||t.id.toLowerCase()===seg),ms=decodeURIComponent(location.hash.slice(1)).split('-').filter(Boolean),old=nflById[(ms[0]||'').toUpperCase()];if(old)ms.shift();
  const t=pt||old;MECH.tid=t?t.id:null;MECH.mv={};
  for(const x of ms){const m=x.match(/^([cptrsa])(\d+)(?:x(\d+))?$/);if(m)MECH.mv[m[2]]='sat'.includes(m[1])?[m[1],Math.min(100,(+m[3]||0)/10)]:[m[1]]}}
const mechHash=()=>{const m=Object.entries(MECH.mv).map(([id,[k,v]])=>k+id+(v?'x'+Math.round(v*10):''));return m.length?'#'+m.join('-'):''};
function mechOpts(p){const y=p.yrs.find(y=>y[0]===2027);if(!y||y[2]==null||!y[6]||/^2027/.test(p.fa||''))return null;
  const n=Math.min(5,p.yrs.filter(z=>z[0]>=2027&&z[6]).length),conv=Math.max(0,y[2]-VET27);
  return {y,c:{s:y[8][0],d:y[7][0],l:0},p:{s:y[8][1],d:y[7][1],l:Math.max(0,y[7][0]-y[7][1])},t:{s:y[8][2],d:y[7][2],l:0},r:n>=2&&conv>=1?{s:conv*(1-1/n),d:0,l:conv*(1-1/n)}:null}}
function mechCalc(){const t=nflById[MECH.tid],PL=Object.values(NFLPD[MECH.tid]||{});let eff=t.eff27,dead=t.dead27,later=0,out=0,inn=0;const log=[];
  for(const p of PL){const mv=MECH.mv[mechId(p)];if(!mv)continue;
    if(mv[0]==='s'){eff-=mv[1];inn++;log.push([p,'s',-mv[1]]);continue}
    const o=mechOpts(p),x=o&&o[mv[0]];if(!x)continue;const back=mv[0]==='t'?mv[1]||0:0;eff+=x.s-back;if(back)inn++;dead+=x.d;later+=x.l;if(mv[0]!=='r')out++;log.push([p,mv[0],x.s-back])}
  for(const [id,[k,v]] of Object.entries(MECH.mv))if(k==='a'){const r=DATA.nflFA.find(r=>r[8]===+id);if(r){eff-=v;inn++;log.push([{n:r[0],url:'/'+id},'a',-v])}}
  const open=n=>Math.max(0,51-n),fill=(open(t.n27-out+inn)-open(t.n27))*MIN27;eff-=fill;
  return {t,PL,eff,dead,later,fill,log,post:log.filter(l=>l[1]==='p').length}}
const MVN={c:'Cut',p:'Cut after June 1',t:'Trade',r:'Restructure',s:'Re-sign',a:'Sign'};
const sg=(v,d=1)=>(v<0?'−':'+')+fm(Math.abs(v),d);
function mechText(){const c=mechCalc();return `My ${nick(c.t.name)} 2027 cap plan: ${c.eff<0?'−':''}${fm(Math.abs(c.eff))} in effective space (started at ${c.t.eff27<0?'−':''}${fm(Math.abs(c.t.eff27))})\n`+c.log.map(([p,k,v])=>`- ${MVN[k]} ${p.n}: ${sg(v)}`).join('\n')}
function viewMech(){mechParse();if(MECH.tid){const u=mechUrl(nflById[MECH.tid]);if(location.pathname!==u)history.replaceState(null,'',u+mechHash())}const t=MECH.tid&&nflById[MECH.tid],R=NFL.slice().sort((a,b)=>a.eff27-b.eff27),yn=v=>v<0?'−'+fm(-v):fm(v);
  const top=`<div class="crumb"><a href="/">Home</a> / <a href="/nfl">NFL</a> / ${t?`<a href="/nfl/cap-mechanic">Be a Cap Mechanic</a> / ${esc(nick(t.name))}`:'Be a Cap Mechanic'}</div>`;
  if(t)return top+`<h1>Fix the ${esc(nick(t.name))}' 2027 cap</h1><p class="story">${t.eff27<0?`The ${esc(nick(t.name))} project to be <b>${fm(-t.eff27)}</b> short once a full roster is counted. Get them to zero or better.`:`The ${esc(nick(t.name))} project to have <b>${fm(t.eff27)}</b> to spend. Clear more, or use it to keep their own free agents.`} Tap a move to make it, tap again to undo it.</p><div id="mech"><p class="note">Loading contracts…</p></div>`;
  return top+`<h1>Be a Cap Mechanic</h1><p class="story">Pick a team and fix its 2027 salary cap. Cut, trade, restructure and re-sign players, watch the cap space change, then share your plan. <b>${R.filter(t=>t.eff27<0).length} teams</b> start in the red.</p>
  <h2>Pick your team</h2><p class="note">Sorted from the toughest job to the easiest. The number is projected 2027 ${TM('eff_space','effective space')}.</p>
  <div class="mteam">${R.map(t=>`<a href="${mechUrl(t)}"><span>${esc(t.name)}</span><span class="${cls(t.eff27)}">${yn(t.eff27)}</span></a>`).join('')}</div>
  ${mechNotes()}`}
const mechNotes=()=>faqList([[`How does the simulator work?`,`Each move uses the player's real contract from Over The Cap. The starting point is the team's projected 2027 effective space, which already counts a full 51-man roster, the draft class and leftover 2026 room.`],
  [`What does each move do?`,`<b>Cut</b> saves the player's cap hit minus the dead cap left behind. <b>Cut after June 1</b> saves more in 2027 but moves dead cap to 2028; a team gets two of those before June, and the savings don't arrive until June 2. <b>Trade</b> assumes a deal before June 1 for draft picks only: his salary leaves, and bonus money already paid stays behind as dead cap. If you'd get a player back, add that player's cap hit. <b>Restructure</b> turns most of his salary into a bonus and spreads it over up to five years.`],
  [`What's simplified?`,`When a player leaves and the roster drops below 51, a minimum-salary placeholder (about $0.9M) takes his spot, because that many players count against the cap in the offseason. It's a bookkeeping spot, not a real replacement, so re-sign or sign someone to see the true cost. Restructures leave a base salary of about $1.3M and don't add void years. No-trade clauses, extensions and guarantees that kick in on certain dates aren't modeled.`]]);
/* Share card: drawn in the browser, so nothing is uploaded */
async function mechCard(){const c=mechCalc(),t=c.t,nk=nick(t.name),W=1080,rowsN=Math.min(9,c.log.length),H=Math.max(980,506+rowsN*70+230),cv=document.createElement('canvas'),g=cv.getContext('2d'),F="'Hanken Grotesk',system-ui,sans-serif";cv.width=W;cv.height=H;
  try{await Promise.all(['400','600','800'].map(w=>document.fonts.load(w+' 40px '+F)))}catch(_){}
  const yn=v=>v<0?'−'+fm(-v):fm(v),tx=(s,x,y,sz,w,col,al='left',max=W-160)=>{g.textAlign=al;g.fillStyle=col;do{g.font=w+' '+sz+'px '+F;sz-=2}while(g.measureText(s).width>max&&sz>18);g.fillText(s,x,y)};
  const ink='#0f172a',dim='#56627a',red='#c81e1e',grn='#1d7a45',fixed=c.eff>=0&&t.eff27<0;
  g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.fillStyle=teamCol('nfl',t.id);g.fillRect(0,0,W,22);
  tx('Be a Cap Mechanic',80,104,34,'600',dim);
  tx(fixed?`I got the ${nk} under the cap`:`My ${nk} 2027 cap plan`,80,190,70,'800',ink);
  tx('Before',80,270,30,'600',dim);tx(yn(t.eff27),80,350,76,'800',t.eff27<0?red:grn,'left',420);
  tx('After',580,270,30,'600',dim);tx(yn(c.eff),580,350,76,'800',c.eff<0?red:grn,'left',420);
  tx('2027 effective cap space',80,400,28,'400',dim);
  g.fillStyle='#dfe4ec';g.fillRect(80,436,W-160,2);
  const L=c.log.slice().sort((a,b)=>Math.abs(b[2])-Math.abs(a[2])),show=L.length>9?L.slice(0,8):L;
  show.forEach(([p,k,v],i)=>{const y=506+i*70;tx(sg(v),W-80,y,38,'800',v<0?red:grn,'right',220);tx(`${MVN[k]} ${p.n}`,80,y,38,'600',ink,'left',W-400)});
  if(L.length>show.length)tx(`and ${L.length-show.length} more moves`,80,506+show.length*70,34,'400',dim);
  tx([`${c.log.length} move${c.log.length>1?'s':''}`,c.later>.05?`${fm(c.later)} pushed to later years`:'',`${fm(c.dead)} dead cap`].filter(Boolean).join('  ·  '),80,H-174,32,'600',ink);
  g.fillStyle='#0f172a';g.fillRect(0,H-130,W,130);tx('Think you can do better?',80,H-53,36,'800','#ffffff','left',430);tx('capmechanics.com'+mechUrl(t),W-80,H-53,30,'600','#ffffff','right',500);
  return new Promise(r=>cv.toBlob(r,'image/png'))}
async function mechShare(btn){const old=btn.textContent;btn.textContent='Making it…';let blob=null;try{blob=await mechCard()}catch(_){}btn.textContent=old;
  const c=mechCalc(),nk=nick(c.t.name),url=location.href,name=slug(nk)+'-2027-cap-plan.png',file=blob&&new File([blob],name,{type:'image/png'}),src=blob?URL.createObjectURL(blob):'';
  const canFile=file&&navigator.canShare&&navigator.canShare({files:[file]}),track=m=>{try{if(window.gtag)gtag('event','share',{method:m,item_id:MECH.tid})}catch(_){}};
  const d=document.createElement('dialog');d.className='mdlg';d.setAttribute('aria-label','Share your plan');
  d.innerHTML=`${src?`<img src="${src}" alt="${esc(mechText())}" width="1080">`:''}<div class="mdb">${canFile?'<button class="btn nfl" type="button" data-s="img">Share image</button>':''}${src?`<a class="btn ${canFile?'ghost':'nfl'}" href="${src}" download="${name}" data-s="save">Save image</a>`:''}<button class="btn ghost" type="button" data-s="link">Copy link</button><button class="btn ghost" type="button" data-s="text">Copy as text</button><button class="btn ghost" type="button" data-s="x">Close</button></div><p class="note">The link opens your exact plan, and anyone can try to beat it.</p>`;
  document.body.appendChild(d);d.addEventListener('close',()=>{if(src)URL.revokeObjectURL(src);d.remove()});
  d.addEventListener('click',e=>{if(e.target===d)return d.close();const b=e.target.closest('[data-s]');if(!b)return;const k=b.dataset.s;
    if(k==='x')return d.close();track('cap_mechanic_'+k);
    if(k==='img')navigator.share({files:[file],text:`My ${nk} cap plan. Beat it: ${url}`}).catch(()=>{});
    if(k==='link'||k==='text'){const o=b.textContent;navigator.clipboard.writeText(k==='link'?url:mechText()+'\n'+url).then(()=>{b.textContent='Copied'},()=>{b.textContent='Couldn\'t copy'}).then(()=>setTimeout(()=>b.textContent=o,1800))}});
  d.showModal()}
function mechDraw(){const el=$('#mech');if(!el||!MECH.tid||!NFLPD[MECH.tid])return;const c=mechCalc(),t=c.t,yn=v=>v<0?'−'+fm(-v):fm(v),n=c.log.length;
  $('#mbar').innerHTML=`<div class="mrow"><div><div class="mk">2027 effective space</div><div class="mv ${cls(c.eff)}">${yn(c.eff)}</div><div class="mk">${n?`${n} move${n>1?'s':''}, from <b>${yn(t.eff27)}</b>`:c.eff<0?'Over the cap':'Under the cap'}</div></div>
    <div class="mbtns"><button class="btn nfl" type="button" data-mx="share"${n?'':' disabled style="opacity:.45"'}>Share</button><button class="btn ghost" type="button" data-mx="reset"${n?'':' disabled style="opacity:.45"'}>Reset</button></div></div>
    ${n?`<p class="mk2">${c.eff>=0&&t.eff27<0?`<b>Fixed.</b> The ${esc(nick(t.name))} are under the 2027 cap. `:''}2027 dead cap: ${fm(c.dead)}.${c.later>.05?` Pushed into 2028 and later: <b>${fm(c.later)}</b>.`:''}${c.fill>.05?` Replacing departed players: ${fm(c.fill)}.`:''}${c.post?' Post-June 1 savings don\'t arrive until June 2.':''}</p>`:''}${MECH.goal&&MECH.goal.tid===t.id?(()=>{const G=MECH.goal,w=n&&c.eff>=G.eff-.05&&n<=G.n&&(c.eff>G.eff+.05||n<G.n);return `<p class="mk2">${w?'<b>You beat it.</b> ':''}Plan to beat: <b>${yn(G.eff)}</b> in ${G.n} move${G.n>1?'s':''}.${w?'':' Finish with more space in no more moves, or the same space in fewer.'}</p>`})():''}`;
  $('#mlog').innerHTML=n?`<h2>Your plan</h2><table class="brk">${c.log.map(([p,k,v])=>`<tr><td><b>${MVN[k]}</b> ${esc(p.n)}</td><td class="${v<0?'neg':'pos'}">${sg(v)}</td></tr>`).join('')}</table>`:'';
  $$('#mech [data-mv]').forEach(b=>{const m=MECH.mv[b.dataset.id];b.setAttribute('aria-pressed',!!m&&m[0]===b.dataset.mv)});
  $$('#mech .mp').forEach(d=>d.classList.toggle('on',!!MECH.mv[d.dataset.p]));$$('#mech [data-back]').forEach(d=>d.hidden=(MECH.mv[d.dataset.back]||[])[0]!=='t');
  const ad=$('#madds');if(ad)ad.innerHTML=Object.entries(MECH.mv).filter(([,m])=>m[0]==='a').map(([id,m])=>{const r=DATA.nflFA.find(r=>r[8]===+id);return r?`<div class="mp on"><div class="mh"><div><b>${esc(r[0])}</b> <span class="dim">${esc(r[2])}, ${esc(nick(nflById[r[1]].name))}</span></div><div><b>${fm(m[1])}</b> <button type="button" class="btn ghost" style="padding:7px 11px;font-size:13px" data-rm="${id}">Remove</button></div></div></div>`:''}).join('')}
function mechBuild(){const el=$('#mech');if(!el)return;const PL=Object.values(NFLPD[MECH.tid]),A=PL.map(p=>[p,mechOpts(p)]).filter(x=>x[1]).sort((a,b)=>b[1].y[6]-a[1].y[6]),F=PL.filter(p=>/^2027/.test(p.fa||'')).sort((a,b)=>(b.apy||0)-(a.apy||0)).slice(0,20);
  const nm=p=>`<a class="tl" href="/nfl/player/${p.slug}"><b>${esc(p.n)}</b></a> <span class="dim">${esc(p.pos||'')}</span>`;
  const bt=(p,k,x)=>x?`<button type="button" data-mv="${k}" data-id="${mechId(p)}" aria-pressed="false">${MVN[k]}<span>${x.s>=0?'Saves '+fm(x.s):'Costs '+fm(-x.s)}</span></button>`:'';
  const row=([p,o])=>`<div class="mp" data-p="${mechId(p)}"><div class="mh"><div>${nm(p)}</div><div><b>${fm(o.y[6])}</b></div></div><div class="ma">${bt(p,'c',o.c)}${o.p.l>.05?bt(p,'p',o.p):''}${bt(p,'t',o.t)}${bt(p,'r',o.r)}</div><div class="mx2" data-back="${mechId(p)}" hidden><label for="mb${mechId(p)}">Traded for draft picks. Getting a player back? Add his 2027 cap hit, $M</label><input id="mb${mechId(p)}" type="number" inputmode="decimal" min="0" max="80" step="0.5" value="${(MECH.mv[mechId(p)]||[])[1]||0}" data-amt="${mechId(p)}"></div></div>`;
  const big=A.slice(0,18),rest=A.slice(18);
  const sh=!MECH.built&&Object.keys(MECH.mv).length?mechCalc():null;MECH.built=true;
  el.innerHTML=`${sh?`<div class="card" id="mshared"><h3>You're looking at a shared plan</h3><p>${sh.log.length} move${sh.log.length>1?'s':''}, finishing at <b>${sh.eff<0?'−':''}${fm(Math.abs(sh.eff))}</b> in effective space. Change it below, or start from scratch and try to beat it.</p><p style="margin:12px 0 0"><button class="btn nfl" type="button" data-mx="beat">Try to beat it</button></p></div>`:''}<div class="mstat" id="mbar" aria-live="polite"></div>
  <h2>Players under contract</h2><p class="note">Biggest 2027 cap hits first.</p>${big.map(row).join('')}${rest.length?`<details class="gl"><summary>Show ${rest.length} more players</summary><div class="bd">${rest.map(row).join('')}</div></details>`:''}
  <h2>Keep your own free agents</h2><p class="note">Set a first-year cap hit in $M. The default is his current average pay; long deals often start lower.</p>
  ${F.map(p=>{const id=mechId(p),m=MECH.mv[id];return `<div class="mp" data-p="${id}"><div class="mh"><div>${nm(p)}</div><div style="display:flex;gap:8px;align-items:center"><label class="dim" for="ms${id}">$M</label><input id="ms${id}" type="number" inputmode="decimal" min="0.9" max="80" step="0.5" value="${m&&m[0]==='s'?m[1]:Math.max(1,p.apy||1).toFixed(1)}" data-amt="${id}"></div></div><div class="ma"><button type="button" data-mv="s" data-id="${id}" aria-pressed="false">Re-sign<span>${esc(faLabel(p.fa))}</span></button></div></div>`}).join('')}
  <h2>Sign someone else's free agent</h2><p class="note">Pick anyone from the <a href="/nfl/free-agents">2027 free agent list</a> and set his first-year cap hit in $M. Filling a spot yourself replaces the $0.9M placeholder.</p>
  <div class="madd"><input id="maName" list="maList" placeholder="Player name" aria-label="Free agent's name" autocomplete="off"><datalist id="maList">${DATA.nflFA.filter(r=>r[1]!==MECH.tid).map(r=>`<option value="${esc(r[0])} (${esc(r[2])}, ${esc(nick(nflById[r[1]].name))})">`).join('')}</datalist><label class="dim" for="maAmt">$M</label><input id="maAmt" type="number" inputmode="decimal" min="0.9" max="80" step="0.5" value="5"><button type="button" class="btn nfl" data-add>Sign</button></div><p class="note neg" id="maErr" role="alert"></p><div id="madds"></div>
  <div id="mlog"></div>${mechNotes()}`;
  if(rest.some(([p])=>MECH.mv[mechId(p)]))el.querySelector('details').open=true;mechDraw()}
function mountMech(){if(!MECH.tid)return;const T=MECH.tid;if(NFLPD[T])return mechBuild();
  fetch('/nfl/players/'+T+'.json').then(r=>r.json()).then(j=>{NFLPD[T]=j;if(MECH.tid===T)mechBuild()}).catch(()=>{const el=$('#mech');if(el)el.innerHTML='<p class="note">Couldn\'t load the contracts. Refresh the page to try again.</p>'})}
const mechSave=()=>{history.replaceState(null,'',location.pathname+mechHash());mechDraw()};
document.addEventListener('click',e=>{const b=e.target.closest('#mech [data-mv]');
  if(b){const id=b.dataset.id,k=b.dataset.mv,cur=MECH.mv[id];if(cur&&cur[0]===k)delete MECH.mv[id];else MECH.mv[id]=k==='s'?['s',Math.max(0,Math.min(100,+$('#ms'+id).value||0))]:k==='t'?['t',Math.max(0,Math.min(100,+$('#mb'+id).value||0))]:[k];mechSave();return}
  const rm=e.target.closest('#mech [data-rm]');if(rm){delete MECH.mv[rm.dataset.rm];mechSave();return}
  if(e.target.closest('#mech [data-add]')){const q=$('#maName').value.trim(),lab=r=>`${r[0]} (${r[2]}, ${nick(nflById[r[1]].name)})`,O=DATA.nflFA.filter(r=>r[1]!==MECH.tid),h=O.filter(r=>lab(r)===q),n=h.length?h:O.filter(r=>r[0].toLowerCase()===q.toLowerCase());
    $('#maErr').textContent=n.length===1?'':n.length?'Two free agents share that name. Pick one from the list.':'Pick a player from the free agent list.';if(n.length===1){MECH.mv[n[0][8]]=['a',Math.max(0,Math.min(100,+$('#maAmt').value||0))];$('#maName').value='';mechSave()}return}
  const x=e.target.closest('#mech [data-mx]');if(!x)return;
  if(x.dataset.mx==='beat'){const c=mechCalc();MECH.goal={tid:MECH.tid,eff:c.eff,n:c.log.length};MECH.mv={};$('#mshared').remove();mechSave();return}
  if(x.dataset.mx==='share'){mechShare(x);return}
  if(x.dataset.mx==='reset'){MECH.mv={};mechSave();return}});
document.addEventListener('input',e=>{const i=e.target.closest('#mech [data-amt]');if(!i)return;const m=MECH.mv[i.dataset.amt];if(m&&(m[0]==='s'||m[0]==='t')){m[1]=Math.max(0,Math.min(100,+i.value||0));mechSave()}});
/* Email signup box. Posts to Ian's Kit form; people confirm by email. Closed or signed up = hidden on this device. */
const KIT='https://app.kit.com/forms/10430255/subscriptions';
const mailOff=()=>{try{return localStorage.getItem('cm-mail')}catch(_){return null}},mailHide=v=>{try{localStorage.setItem('cm-mail',v)}catch(_){}};
const mailBox=(h,p)=>mailOff()?'':`<aside class="mail" aria-label="Email signup"><button class="x" type="button" data-mailx aria-label="Close email signup">×</button><h3>${h}</h3><p>${p}</p><form action="${KIT}" method="post" target="_blank"><input type="email" name="email_address" required autocomplete="email" placeholder="Your email" aria-label="Your email"><button class="btn" type="submit">Sign up</button></form><p class="fine" role="status">Free, once a week. Unsubscribe anytime.</p></aside>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-mailx]');if(b){mailHide('closed');b.closest('.mail').remove()}});
document.addEventListener('submit',async e=>{const f=e.target.closest('.mail form');if(!f)return;e.preventDefault();const box=f.closest('.mail'),msg=box.querySelector('.fine'),b=f.querySelector('button');b.disabled=true;msg.textContent='Signing you up...';
  try{const r=await fetch(KIT,{method:'POST',headers:{Accept:'application/json'},body:new FormData(f)}),j=await r.json();
    if(j.status==='quarantined'&&/^https:\/\/[a-z.-]*(kit|convertkit)\.com\//.test(j.url||'')){location.href=j.url;return}
    if(!r.ok||j.status==='failed')throw 0;
    f.remove();box.querySelector('h3').textContent='Check your email';box.querySelector('p').textContent='We sent you a link. Click it to confirm and you\'re on the list.';msg.textContent='Nothing there? Look in your spam folder.';mailHide('signed-up');try{if(window.gtag)gtag('event','sign_up',{method:'email'})}catch(_){}
  }catch(_){b.disabled=false;msg.textContent='That didn\'t go through. Check the address and try again.'}});
function viewNflInc(){if(!INC)return '<p>No incentive data yet.</p>';
  const open=INC.items.filter(x=>x.status!=='earned'&&x.status!=='missed'),tot=open.filter(x=>!x.esc).reduce((a,x)=>a+x.amt,0),escT=open.filter(x=>x.esc).reduce((a,x)=>a+x.amt,0),etot=INC.earned.filter(x=>!x.esc).reduce((a,x)=>a+x.amt,0),np=L=>{const n=new Set(L.map(x=>x.tid+x.n)).size;return n+' player'+(n===1?'':'s')},wk=+(/\d+/.exec(INC.week)||[0])[0],mid=open.some(x=>+((/^Week (\d+)$/.exec(x.game)||[])[1]||0)>wk);
  const games=[...new Set(open.map(x=>x.game))].sort((a,b)=>(a.startsWith('Weeks')?1:0)-(b.startsWith('Weeks')?1:0));
  const card=x=>{const pct=incPct(x),col=teamCol('nfl',x.tid),t=nflById[x.tid];return `<div class="inc" style="--team:${col}"><div class="who">${incWho(x.tid,x.n)} <span>${t?`<a href="/nfl/${slug(t.name)}">${esc(nick(t.name))}</a>`:x.tid}</span></div>
    <div class="amt">${fk(x.amt)}</div><div class="req">${x.esc?'future salary raise ':''}for ${esc(x.req)}</div>
    ${pct!=null?`<div class="bar" role="img" aria-label="${x.cur} of ${x.thr}"><i style="width:${pct.toFixed(1)}%"></i></div><div class="meta">${x.cur.toLocaleString('en-US')} of ${x.thr.toLocaleString('en-US')} · <span class="need">${incNeed(x)}</span></div>`:''}
    ${x.note?`<div class="meta" style="margin-top:4px">${esc(x.note)}</div>`:''}${x.src?`<div class="meta" style="margin-top:4px">Terms via ${esc(x.src)}</div>`:''}${x.status==='pending'?'<div class="meta" style="margin-top:4px">Game played; result being checked</div>':''}</div>`};
  return `<div class="crumb"><a href="/">Home</a> / <a href="/nfl">NFL</a> / Incentive Watch</div>
  <h1>NFL incentive watch</h1>
  <p class="story"><b>${fm(tot,2)}</b> in contract incentives is still in play for ${np(open.filter(x=>!x.esc))} ${mid?'partway through':'heading into'} ${INC.week}, and ${fm(etot,2)} has already been earned this season. ${escT?`Another ${fm(escT,2)} for ${np(open.filter(x=>x.esc))} is in escalators, which raise a player's future salary instead of paying a bonus now. `:''}Each card shows how close a player is and what he still needs.</p>
  <p class="note">Most incentives are season totals: anything not reached in one game carries over to the next, through the end of the regular season. The heading shows each player's next chance.</p>
  ${spTabs('Incentive Watch sections',[['in-play','Still in play'],['leaderboard','Leaderboard'],['earned','Already earned'],['how','How it works']])}
  <section class="spanel" role="tabpanel" data-spanel="in-play">${games.map(g=>`<h2>Next chance: ${esc(g)}</h2><p class="note">Closest to cashing in first.</p><div class="incg">${open.filter(x=>x.game===g).sort((a,b)=>(incPct(b)||0)-(incPct(a)||0)||b.amt-a.amt).map(card).join('')}</div>`).join('')}</section>
  <section class="spanel" role="tabpanel" data-spanel="leaderboard" hidden>
  ${(()=>{const byP={},byT={};INC.earned.filter(x=>!x.esc).forEach(x=>{const k=x.tid+'|'+x.n;byP[k]=(byP[k]||0)+x.amt;byT[x.tid]=(byT[x.tid]||0)+x.amt});
    const P=Object.entries(byP).sort((a,b)=>b[1]-a[1]).slice(0,8),T=Object.entries(byT).sort((a,b)=>b[1]-a[1]).slice(0,8);
    return `<h2>Season leaderboard</h2><div class="grid g2"><div class="card"><h3>Top earners</h3><table class="brk">${P.map(([k,v])=>{const [tid,n]=k.split('|');return `<tr><td>${incWho(tid,n)} <span class="dim">${esc(nick((nflById[tid]||{name:tid}).name))}</span></td><td>${fk(v)}</td></tr>`}).join('')}</table></div>
    <div class="card"><h3>Teams paying out the most</h3><table class="brk">${T.map(([tid,v])=>{const t=nflById[tid];return `<tr><td>${t?`<a href="/nfl/${slug(t.name)}">${esc(t.name)}</a>`:tid}</td><td>${fk(v)}</td></tr>`}).join('')}</table></div></div>`})()}
  </section><section class="spanel" role="tabpanel" data-spanel="earned" hidden><h2>Already earned in 2026</h2>
  <div class="tablewrap"><table class="tb"><thead><tr><th>Player</th><th>Team</th><th>Earned</th><th>For</th></tr></thead><tbody>${INC.earned.slice().sort((a,b)=>b.amt-a.amt).map(x=>`<tr><td>${incWho(x.tid,x.n)}</td><td>${esc(nick((nflById[x.tid]||{name:x.tid}).name))}</td><td>${fk(x.amt)}${x.esc?'<br><span class="dim">future raise</span>':''}</td><td>${esc(x.req)||'<span class="dim">Not reported</span>'}</td></tr>`).join('')}</tbody></table></div>
  </section><section class="spanel" role="tabpanel" data-spanel="how" hidden><h2>How incentives hit the cap</h2><p class="story">Every incentive is labeled likely or not likely to be earned, based on whether the player reached the mark last season. Likely ones already count on this year's cap. If a not-likely incentive is earned, it's paid now and charged to the team's 2027 cap; if a likely one is missed, the team gets that money back as 2027 cap space.</p><p class="story">An escalator is different: hitting the mark raises the player's salary in a future season instead of paying a bonus now.</p></section>
  ${mailBox('Get this list every Tuesday','Who got paid over the weekend and who\'s one play away. After the season, it turns into the week\'s biggest cap moves.')}
  <p class="note">Incentive details from <a href="${INC.source.url}" rel="noopener">${esc(INC.source.name)}</a> (${INC.source.date})${INC.source2?` and <a href="${INC.source2.url}" rel="noopener">${esc(INC.source2.name)}</a> (${INC.source2.date}), which we also use to double-check progress`:''}; stats as of ${INC.asof}${INC.source.stats?', '+esc(INC.source.stats).toLowerCase().replace(/^game stats/,'game stats'):''}. Only incentives reported publicly are listed.</p>`}
/* Cash next to cap hit for each year of an NFL deal, with what makes up each cap hit. Yearly row: [year, age, salary, spread bonus, other bonuses, guaranteed, cap hit] */
const PBC=[['var(--nfl)','Salary','salary'],['var(--ink)','Bonus spread over the deal','spread-out bonus'],['var(--warn)','Other bonuses (roster, option, workout)','other bonuses'],['var(--bad)','Dead cap','dead cap']];
function payParts(y){const h=Math.max(y[6]||0,0);if(y[2]==null)return [0,0,0,h];const b=Math.min(Math.max(y[3]||0,0),h),sal=Math.min(Math.max(y[2]||0,0),h-b),o=h-b-sal;return o<.005?[sal,b,0,0]:[sal,b,o,0]}
/* 2026 salary bigger than the cap hit itself: 'vet' = veteran minimum (only $1.075M of it counts), 'part' = on the roster for part of the season, so the listed cash is a full-season figure */
function payShort(y){if(!y||y[0]!==2026||y[2]==null||y[2]<=(y[6]||0)-(y[3]||0)+.03)return '';return Math.abs((y[6]||0)-(y[3]||0)-(y[4]||0)-1.075)<.03||Math.abs((y[6]||0)-(y[3]||0)-1.075)<.03?'vet':'part'}
function payYears(pl){const c=pl.cash||{};return pl.yrs.filter(y=>y[2]!=null||(y[6]||0)>.05||(c[y[0]]||0)>.05)}
function payWhy(pl){const y=pl.yrs[0],c=(pl.cash||{})['2026'],h=y[6]||0,hs=pl.hist||[],a=hs[hs.length-1],b=hs[hs.length-2];
  const moved=a&&b&&a[0]!==b[0]&&a[2]===b[2]&&a[3]===b[3]&&a[4]===b[4]?b[0]:null,sy=+((/signed (\d{4})/.exec(pl.hdr||'')||[])[1]||0),sh=payShort(y);let t='';
  if(sh==='part')t=`He counts <b>${fm(h)}</b> on the 2026 cap. A full season on this deal is worth ${fm(y[2])}, but only the weeks he's on the roster count.`;
  else if(c==null)t=`He counts <b>${fm(h)}</b> on the 2026 cap.`;
  else if(sh==='vet')t=`In 2026 he's paid <b>${fm(c)}</b> and counts <b>${fm(h)}</b> on the cap. He's on a veteran minimum deal, and the league covers part of those so older players aren't more expensive to sign.`;
  else{const g=c-h,near=Math.abs(g)<Math.max(.15,h*.06);t=near?`In 2026 he's paid <b>${fm(c)}</b> and counts <b>${fm(h)}</b> on the cap, so there's not much of a gap.`:`In 2026 he's paid <b>${fm(c)}</b> and counts <b>${fm(h)}</b> on the cap.`;
    if(!near&&!moved&&g>0&&(y[3]||0)>.05)t+=` Some of that is bonus money, which he gets now and the team counts over several years.`;
    if(!near&&!moved&&g<0&&(y[3]||0)>.05&&(y[3]||0)+(y[4]||0)>=-g*.8)t+=` The difference is bonus money he already got${sy&&sy<2026?' in an earlier year':''}. It's still being counted.`}
  if(moved)t+=` He came over from the ${esc(moved)} on this deal, so any bonus they paid him counts on their cap instead.`;
  return `<p class="story" style="margin-top:4px">${t.trim()}</p>`}
function payBars(pl){const Y=payYears(pl),C={...(pl.cash||{})};if(payShort(pl.yrs[0])==='part')delete C['2026'];if(!Y.length)return '';const mx=Math.max(...Y.map(y=>Math.max(y[6]||0,C[y[0]]||0)),.1),pc=v=>(v/mx*86).toFixed(2)+'%';
  const lb=v=>`<s>${fm(v).replace(/M$/,'<u>M</u>')}</s>`+(Y.length>5?`<em>${v<1?fm(v).replace('M',''):'$'+Math.round(v)}</em>`:'');
  const tx=y=>{const P=payParts(y),c=C[y[0]],v=y[2]==null,o=P.map((x,k)=>x>=.05?fm(x)+' '+PBC[k][2]:'').filter(Boolean);
    return `<b>${y[0]}: ${c&&v||c!=null&&!v?`he's paid ${fm(c)} and counts ${fm(y[6])}`:v?`counts ${fm(y[6])} after the deal ends`:`he counts ${fm(y[6])}`}</b><br>${v&&c?`The deal voids, but he's still owed this money.`:v?`This is a void year. If he isn't re-signed, what's left of his bonus becomes dead cap.`:o.length>1?'Cap hit: '+o.join(' + '):o.length?`The whole cap hit is ${PBC[P.indexOf(Math.max(...P))][2]}.`:''}`};
  const used=PBC.map((_,k)=>Y.some(y=>payParts(y)[k]>=.05)),many=Y.length>5;
  return `<div class="pb${many?' many':''}"><p class="hcap">Cash paid vs. cap hit, by year <span class="hmil">(in millions)</span></p>
  <div class="hbars" style="grid-template-columns:repeat(${Y.length},minmax(0,1fr));max-width:${Math.max(Y.length*210,260)}px">${Y.map(y=>{const P=payParts(y),c=C[y[0]];
    return `<div class="hbar" tabindex="0" role="button" aria-label="${y[0]}: cash and cap hit" data-n="${esc(tx(y))}"><div class="hb cash">${c!=null?`<b>${c?lb(c):'$0'}</b><i style="height:${pc(c)};background:${HOWP}"></i>`:''}</div><div class="hb cap"><b>${lb(y[6]||0)}</b>${[3,2,0,1].map(k=>P[k]>0?`<i style="height:${pc(P[k])};background:${PBC[k][0]}"></i>`:'').join('')}</div></div>`}).join('')}</div>
  <div class="hrow" style="grid-template-columns:repeat(${Y.length},minmax(0,1fr));max-width:${Math.max(Y.length*210,260)}px">${Y.map(y=>`<span>${y[0]}${y[2]==null?'<small>void</small>':''}</span>`).join('')}</div>
  <p class="hnote" aria-live="polite">${tx(Y[0])}</p>
  <div class="legend">${Object.keys(C).length?`<span><i style="background:${HOWP}"></i>Cash he's paid</span>`:''}${PBC.filter((_,k)=>used[k]).map(c=>`<span><i style="background:${c[0]}"></i>${c[1]}</span>`).join('')}</div>
  <p class="note">${Y.length>1?"Hover over or tap a year to see what's in it. ":''}New to this? <a href="/nfl/how-the-cap-works">See how the cap works</a></p></div>`}
{const pick=(b,on)=>{const w=b.closest('.pb');if(!w)return;const a=w.querySelectorAll('.hbar');if(a.length<2)return;w.querySelector('.hbars').classList.toggle('pick',on);a.forEach(x=>x.classList.toggle('on',on&&x===b));w.querySelector('.hnote').innerHTML=(on?b:a[+w.dataset.d||0]).dataset.n};
 document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||!e.target.closest)return;const b=e.target.closest('.pb .hbar');if(b)pick(b,true);else{const o=$('.pb .hbars.pick .hbar');if(o&&!e.target.closest('.pb .hbars'))pick(o,false)}});
 ['click','focusin'].forEach(v=>document.addEventListener(v,e=>{const b=e.target.closest&&e.target.closest('.pb .hbar');if(b)pick(b,true)}))}
function viewNflPlayer(ix){const t=nflById[ix.tid],col=teamCol('nfl',t.id),pl=NFLPD[ix.tid]&&NFLPD[ix.tid][ix.slug];
  const head=`<div class="crumb"><a href="/">Home</a> / <a href="/nfl">NFL</a> / <a href="${P('nfl-'+t.id.toLowerCase())}">${t.name}</a> / ${esc(ix.n)}</div>
  <div class="thead" style="${teamHead('nfl',t.id)}"><div><div class="kicker">${esc(ix.pos||'Player')} for the <a href="${P('nfl-'+t.id.toLowerCase())}">${t.name}</a>${pl&&pl.acc!=null?`, ${pl.acc} accrued season${pl.acc===1?'':'s'}`:''}</div><h1 class="tn">${esc(ix.n)}</h1></div>
  ${pl?`<div class="chips">${pl.hdr?`<span class="chip out">${esc(dealLabel(pl.hdr))}</span>`:''}${pl.fa?`<span class="chip out">${esc(faLabel(pl.fa))}</span>`:''}${pl.st&&pl.st!=='A'?`<span class="chip" style="--c:#dc2626">${esc(pl.st)}</span>`:''}</div>`:''}</div>`;
  const incB=(ix.same?`<p class="note">Looking for a different ${esc(ix.n)}? See ${ix.same.map(([sl,tid,pos])=>`<a href="/nfl/player/${sl}">${esc(ix.n)}, ${esc(nick(nflById[tid].name))}${pos?' '+esc(pos):''}</a>`).join(' or ')}.</p>`:'')+incBox(t.id,ix.n);
  if(!pl)return head+incB+`<div id="nflpBody"><p class="note">Loading contract…</p></div>`;
  const Y=pl.yrs,cur=Y[0],real=Y.filter(y=>y[2]!=null),CA=pl.cash&&Object.keys(pl.cash).length?pl.cash:null;
  const f2=v=>v==null?'<span class="dim">Void</span>':fm(v,2);
  const sv=v=>`<span class="${v>0.05?'pos':v<-0.05?'neg':''}">${v<0?'−'+fm(-v,2):fm(v,2)}</span>`;
  const mates=NFLPI.filter(p=>p.tid===t.id&&p!==ix);
  return head+bioB(pl.bio,'nfl')+incB+`${moneyBar(Y.map(y=>[String(y[0]),y[6],y[2]==null]),col)}${tldr({sum:pl.sum})}
  <div class="grid g4">
    <div class="stat"><div class="lab">2026 ${TM('cap_hit','cap hit')}</div><div class="val">${fm(cur[6])}</div><div class="sm">${(cur[6]/NFL_CAP*100).toFixed(1)}% of the cap</div></div>
    <div class="stat"><div class="lab">Contract</div><div class="val">${fm(pl.tv)}</div><div class="sm">${fm(pl.apy)} a year</div></div>
    <div class="stat"><div class="lab">Fully guaranteed</div><div class="val">${fm(pl.fg)}</div><div class="sm">${pl.fg>pl.tv*1.005?'includes years already on his deal':(pl.tv?(pl.fg/pl.tv*100).toFixed(0):0)+'% of the deal'}</div></div>
    <div class="stat"><div class="lab">Career earnings</div><div class="val">${pl.car!=null?fm(pl.car):'—'}</div><div class="sm">${pl.pot!=null?fm(pl.pot)+' if he plays out this deal':''}</div></div>
  </div>
  ${noteB(pl.note)}
  <h2>What he's paid and what he counts</h2>${payWhy(pl)}
  ${payBars(pl,ix)}
  <div class="tablewrap" style="margin-top:12px"><table class="tb"><thead><tr><th>Season</th><th class="ph-hide">Age</th><th class="ph-hide">Base salary</th><th class="ph-hide">${TM('prorated','Prorated bonus')}</th><th class="ph-hide">Other bonuses</th><th class="ph-hide">Guaranteed salary</th><th>Cap hit</th>${CA?'<th>Cash due</th>':''}</tr></thead><tbody>
  ${Y.map(y=>`<tr><td>${y[0]}${y[2]==null?' <span class="dim">(void)</span>':''}</td><td class="ph-hide">${y[1]??''}</td><td class="ph-hide">${f2(y[2])}</td><td class="ph-hide">${fm(y[3],2)}</td><td class="ph-hide">${y[4]==null?'<span class="dim">—</span>':fm(y[4],2)}</td><td class="ph-hide">${y[5]==null?'<span class="dim">—</span>':fm(y[5],2)}</td><td><b>${fm(y[6],2)}</b></td>${CA?`<td>${CA[y[0]]!=null?fm(CA[y[0]],2):'<span class="dim">—</span>'}</td>`:''}</tr>`).join('')}
  <tr class="tot"><td>Total</td><td class="ph-hide"></td><td class="ph-hide">${fm(real.reduce((a,y)=>a+(y[2]||0),0),2)}</td><td class="ph-hide">${fm(Y.reduce((a,y)=>a+y[3],0),2)}</td><td class="ph-hide">${fm(Y.reduce((a,y)=>a+(y[4]||0),0),2)}</td><td class="ph-hide">${fm(Y.reduce((a,y)=>a+(y[5]||0),0),2)}</td><td>${fm(Y.reduce((a,y)=>a+y[6],0),2)}</td>${CA?`<td>${fm(Object.values(CA).reduce((a,v)=>a+v,0),2)}</td>`:''}</tr></tbody></table></div>
  <p class="note">${Y.some(y=>y[2]==null)?TM('void','Void years')+' exist only to spread bonus money and are never played. ':''}${CA?"Cash due covers only the part of a season he's under contract, if he signed or was claimed midseason.":''}</p>
  <h2>If he's cut or traded</h2><p class="story" style="margin-top:4px">Releasing or trading a player speeds up his remaining bonus money as ${TM('dead','dead cap')}. Before June 1 it all lands on that year's cap; after June 1 (a ${TM('june1','post-June 1')} move), only that year's share does and the rest shifts to the next year. "Cap savings" is how much room the move frees up that year; a negative number means it costs room.</p>
  <div class="tablewrap" style="margin-top:10px"><table class="tb"><thead><tr><th>League year</th><th>Cut before June 1<br><span class="dim">dead / savings</span></th><th>Cut after June 1<br><span class="dim">dead / savings</span></th><th>Trade before June 1<br><span class="dim">dead / savings</span></th><th>Trade after June 1<br><span class="dim">dead / savings</span></th></tr></thead><tbody>
  ${Y.filter(y=>y[7]).map(y=>`<tr><td>${y[0]}</td>${[0,1,2,3].map(i=>`<td>${fm(y[7][i],2)} / ${sv(y[8][i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="note">The 2026 row assumes a move during the 2026 league year, which ends in March; most real decisions happen at the start of the 2027 league year.</p>
  ${pl.hist&&pl.hist.length?`<h2>Contract history</h2><div class="tablewrap" style="margin-top:10px"><table class="tb"><thead><tr><th>Team</th><th>Type</th><th>Signed</th><th>Years</th><th>Total value</th><th>Per year</th><th>Guarantees</th></tr></thead><tbody>${pl.hist.slice().reverse().map(h=>`<tr><td>${esc(h[0])}</td><td>${esc(h[1])}</td><td>${h[2]}</td><td>${h[3]}</td><td>${fm(h[4],2)}</td><td>${fm(h[5],2)}</td><td>${fm(h[6],2)}</td></tr>`).join('')}</tbody></table></div>`:''}
  ${clsB(pl.cls,{...ix,v:pl.apy},'nfl')}
  <p class="note" style="margin-top:12px">Contract data from <a href="${pl.url}" rel="nofollow noopener" target="_blank">Over The Cap</a>.${pl.bio?' Background from <a href="https://github.com/nflverse" rel="noopener" target="_blank">nflverse</a>.':''}</p>
  ${mates.length?`<h2>${t.name} teammates</h2><div class="tiles" style="margin-top:12px">${mates.map(p=>`<a class="tile" href="/nfl/player/${p.slug}" style="--c:${col};--tc:${col}"><div class="ab">${esc(p.pos||'')}</div><div class="nm">${esc(p.n)}</div></a>`).join('')}</div>`:''}`}

/* ================= NBA player pages ================= */
const NBAP=DATA.nbaPlayers,NBAP_BY_SLUG=Object.fromEntries(NBAP.map(p=>[p.slug,p])),NBAP_BY_KEY=Object.fromEntries(NBAP.map(p=>[p.tid+'|'+p.n,p]));
const PL=(tid,name)=>{const p=NBAP_BY_KEY[tid+'|'+name];return p?`<a class="tl" href="/nba/player/${p.slug}">${esc(name)}</a>`:esc(name)};
let PSUM=null;
/* Player background: draft, college, age, size, and where his pay ranks in his draft class */
const DTEAM=(id,yr)=>id==='LA'?(yr<2016?'St. Louis Rams':'Los Angeles Rams'):id==='LV'&&yr<2020?'Oakland Raiders':id==='LAC'&&yr<2017?'San Diego Chargers':id==='WAS'&&yr<2022?'Washington':(nflById[id==='LA'?'LAR':id]||{name:id}).name;
function bioB(b,lg){if(!b)return '';const out=[],c=(l,v)=>out.push(`<div><dt>${l}</dt><dd>${v}</dd></div>`);
  const by=b.by?b.by==='WAS'&&b.yr<2022?'Washington':nick(DTEAM(b.by,b.yr)):'';
  if(b.yr)c('Drafted',`${b.yr}, round ${b.rd}, pick ${b.pk}${by?` (${esc(by)})`:''}`);else if(b.first)c('Drafted',`Undrafted, ${b.first}`);
  if(lg==='nfl')c('College',esc(b.col.join(', ')||'None listed'));
  else if(b.from)c(b.kind==='hs'?'High school':b.kind==='pro'?'Came from':'College',esc(b.from.replace(/ HS$/,''))+(b.ctry&&b.ctry!=='USA'?` (${esc(b.ctry==='DRC'?'DR Congo':b.ctry)})`:''));
  else if(b.ctry)c('Country',esc(b.ctry));
  if(b.dob){const d=new Date(b.dob+'T12:00:00'),n=new Date(DATA.asof+'T12:00:00');let a=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))a--;c('Age',`${a} (${d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})})`)}
  if(lg==='nba'&&b.first)c('First season',`${b.first}-${String(b.first+1).slice(-2)}`);
  const ht=typeof b.ht==='number'?`${Math.floor(b.ht/12)}'${b.ht%12}"`:b.ht?b.ht.replace('-',"'")+'"':'';if(ht)c('Size',ht+(b.wt?`, ${b.wt} lb`:''));
  return `<section class="biob"><h2 class="bioh">Bio</h2><dl class="bio">${out.join('')}</dl></section>`}
function noteB(n){return n?`<h2>${esc(n[0])}</h2>${n[1].map(x=>`<p class="story">${esc(x)}</p>`).join('')}<p class="note">Written ${new Date(n[2]+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}; dollar figures update daily.</p>`:''}
function clsB(c,pl,lg){if(!c)return '';const [yr,g,rk,n,top]=c,per=lg==='nba'?'2026-27 salary':'yearly pay',me=top.some(r=>r[1]===pl.slug);
  const row=(r,i)=>`<tr${r[1]===pl.slug?' class="tot"':''}><td>${i}</td><td>${r[1]===pl.slug?`<b>${esc(r[0])}</b>`:`<a class="tl" href="/${lg}/player/${r[1]}">${esc(r[0])}</a>`} <span class="dim">${r[2]}</span></td><td>${fm(r[3])}</td></tr>`;
  return `<h2>How his pay compares with his class</h2><p class="story">${esc(pl.n)} ranks <b>${ord(rk)} of ${n}</b> ${g} from the ${yr} class in ${per}. That counts everyone on a current roster who entered the ${lg==='nba'?'NBA':'NFL'} that year, drafted or not.</p>
  <table class="brk"><tr><th>Rank</th><th>Player</th><th>${lg==='nba'?'Salary':'Per year'}</th></tr>${top.map((r,i)=>row(r,top.filter(z=>z[3]>r[3]).length+1)).join('')}${me?'':row([pl.n,pl.slug,pl.tid,pl.v],rk)}</table>`}
function nbaBio(slug){const x=PSUM&&PSUM[slug],pl=NBAP_BY_SLUG[slug];if(!x||!pl||!$('#plBio'))return;$('#plBio').innerHTML=bioB(x.bio,'nba');$('#plNote').innerHTML=noteB(x.note);$('#plCls').innerHTML=clsB(x.cls,{...pl,v:pl.s[0]},'nba')}
function loadPlayerSummaries(slug){if(PSUM)nbaBio(slug);if(PSUM)return;fetch('/nba/player-summaries.json').then(r=>r.json()).then(j=>{PSUM=j;const el=$('#plSum');if(el&&j[slug])el.innerHTML=tldr(j[slug]);nbaBio(slug)}).catch(()=>{})}
function minOut(S){let lo=0,hi=S;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(matchAllowed(m)>=S)hi=m;else lo=m}return hi}
function viewNbaPlayer(pl){const T=NBA_T,t=nbaById[pl.tid],S=pl.s[0];
  const yrs=pl.s.map((v,i)=>[NBA_YRS[i],v,NBA_CAPS[i]]).filter(r=>r[1]!=null);
  const total=yrs.reduce((a,r)=>a+r[1],0),faYear=2027+pl.s.map(v=>v!=null).lastIndexOf(true);
  const col=teamCol('nba',t.id);
  const faTxt=pl.fa==='RFA'?TM('rfa','RFA'):pl.fa==='UFA'?TM('ufa','UFA'):'Free agent';
  /* trade scenarios */
  const after=t.payroll-S,billNow=nbaTax(t.payroll,t.rep).bill,billAfter=nbaTax(after,t.rep).bill;
  const o=minOut(S);
  const trade=`<div class="grid g3" style="margin-top:12px">
    <div class="card"><h3>Team over the cap, below the ${TM('apron1','first apron')}</h3><p>Must send out at least <b>${fm(o)}</b> in salary to take him in under the ${TM('salary_match','salary-matching')} rules.</p></div>
    <div class="card"><h3>Team above the first apron</h3><p>Dollar for dollar: at least <b>${fm(S)}</b> going back.${S>=3?` Above the ${TM('apron2','second apron')}, it has to be a single player making that much, since salaries can't be combined.`:''}</p></div>
    <div class="card"><h3>What the ${t.name.split(' ').slice(-1)[0]} save</h3><p>Moving him for no salary back would cut their payroll to <b>${fm(after)}</b>${billNow>0?(billAfter<.05?`, wiping out their estimated ${fm(billNow)} tax bill`:` and their estimated tax bill from ${fm(billNow)} to <b>${fm(billAfter)}</b>`):''}.</p></div></div>
    ${pl.kick?`<p class="note" style="margin-top:10px">He has a ${pl.kick}% ${TM('trade_kicker','trade kicker')}, so a trade could raise his salary and the matching numbers above.</p>`:''}`;
  /* waiver scenarios (in-season: this year stays, later years can be stretched over 2N+1 seasons) */
  const fut=yrs.slice(1),N=fut.length,futTot=fut.reduce((a,r)=>a+r[1],0),per=N?futTot/(2*N+1):0;
  const wRows=[];for(let i=0;i<Math.max(yrs.length,N?2*N+2:1);i++){const lab=i<5?NBA_YRS[i]:`${2026+i}-${String(27+i).slice(-2)}`;
    const keep=i<yrs.length?yrs[i][1]:null,str=i===0?yrs[0][1]:(N&&i<=2*N+1?per:null);wRows.push([lab,keep,str])}
  const capLim=.15*T.cap;
  const waive=N?`<p class="story" style="margin-top:8px">If he's waived this season, his ${fm(S)} for 2026-27 stays on the books either way. The ${fm(futTot)} owed after this season can stay on its normal schedule, or be ${TM('stretch','stretched')} into ${fm(per,2)} a year over ${2*N+1} seasons.</p>
    <div class="tablewrap" style="margin-top:10px"><table class="tb"><thead><tr><th>Season</th><th>Waived, not stretched</th><th>Waived and stretched</th></tr></thead><tbody>${wRows.map(([l,k,s2])=>`<tr><td>${l}</td><td class="${k==null?'dim':''}">${k==null?'—':fm(k,2)}</td><td class="${s2==null?'dim':''}">${s2==null?'—':fm(s2,2)}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Assumes every remaining season is fully guaranteed; options or non-guaranteed money would lower these figures.${per>capLim?` At ${fm(per)} a year, stretching him alone would go past the 15% limit on stretched money (${fm(capLim)}).`:''}</p>`
    :`<p class="story" style="margin-top:8px">He's on an expiring deal, so waiving him now would simply leave his ${fm(S)} on this season's books. Expiring contracts can't be ${TM('stretch','stretched')} once the season starts.</p>`;
  const mates=NBAP.filter(p=>p.tid===t.id&&p!==pl).sort((a,b)=>b.s[0]-a.s[0]);
  return `<div class="crumb"><a href="/">Home</a> / <a href="/nba">NBA</a> / <a href="${P('nba-'+t.id.toLowerCase())}">${t.name}</a> / ${esc(pl.n)}</div>
  <div class="thead" style="${teamHead('nba',t.id)}"><div><div class="kicker">${pl.pos} for the <a href="${P('nba-'+t.id.toLowerCase())}">${t.name}</a>, age ${pl.age}</div><h1 class="tn">${esc(pl.n)}</h1></div>
    <div class="chips"><span class="chip out">No. ${pl.rank} salary in the NBA</span>${yrs.length===1?`<span class="chip out">${TM('expiring','Expiring')}</span>`:''}${pl.kick?`<span class="chip out">${TM('trade_kicker','Trade kicker')}&nbsp;${pl.kick}%</span>`:''}</div></div>
  <div id="plBio">${PSUM&&PSUM[pl.slug]?bioB(PSUM[pl.slug].bio,'nba'):''}</div>
  ${moneyBar(yrs.map(r=>[String(r[0]).slice(-5),r[1]]),col)}
  <div id="plSum">${PSUM&&PSUM[pl.slug]?tldr(PSUM[pl.slug]):''}</div>
  <div class="grid g4">
    <div class="stat"><div class="lab">2026-27 ${TM('cap_hit','cap hit')}</div><div class="val">${fm(S)}</div><div class="sm">No. ${pl.rank} of ${NBAP.length} in the NBA</div></div>
    <div class="stat"><div class="lab">Share of the cap</div><div class="val">${(S/T.cap*100).toFixed(1)}%</div><div class="sm">${(S/t.payroll*100).toFixed(1)}% of team payroll</div></div>
    <div class="stat"><div class="lab">Owed from here</div><div class="val">${fm(total)}</div><div class="sm">${yrs.length} season${yrs.length>1?'s':''}, through ${yrs[yrs.length-1][0]}</div></div>
    <div class="stat"><div class="lab">Free agency</div><div class="val">${faYear}</div><div class="sm">${faTxt} in summer ${faYear}</div></div>
  </div>
  <div id="plNote"></div>
  <h2>Contract by season</h2><p class="note">Salary each season. Caps after 2026-27 (marked *) are league projections.</p>
  <div class="chart">${barsSvg(yrs.map(([y,v,c],i)=>[y,v,col,0,i?.6:0]),{h:220,min:420})}</div>
  <div class="tablewrap" style="margin-top:12px"><table class="tb"><thead><tr><th>Season</th><th>Salary</th><th>Projected cap</th><th>% of cap</th></tr></thead><tbody>${yrs.map(([y,v,c],i)=>`<tr><td>${y}</td><td>${fm(v,2)}</td><td>${fm(c,1)}${i?'*':''}</td><td>${(v/c*100).toFixed(1)}%</td></tr>`).join('')}<tr class="tot"><td>Total</td><td>${fm(total,2)}</td><td></td><td></td></tr></tbody></table></div>
  ${pl.car?(()=>{const past=pl.car,now=S,fut=total-S,all=past+total,W=1000,x=v=>v/all*W;
    return `<h2>Career earnings</h2><p class="note">NBA salary only, not endorsements. Earnings through 2025-26 are from Basketball-Reference.</p>
    <div class="grid g3"><div class="stat"><div class="lab">Earned through last season</div><div class="val">${fm(past)}</div><div class="sm">2025-26 and earlier</div></div>
    <div class="stat"><div class="lab">After this season</div><div class="val">${fm(past+now)}</div><div class="sm">+${fm(now)} in 2026-27</div></div>
    <div class="stat"><div class="lab">By the end of this deal</div><div class="val">${fm(all)}</div><div class="sm">if he plays it out through ${yrs[yrs.length-1][0]}</div></div></div>
    <div class="gauge" style="margin-top:12px"><svg viewBox="0 0 ${W} 54"><rect x="0" y="6" width="${x(past)}" height="22" rx="4" fill="${col}"/><rect x="${x(past)}" y="6" width="${x(now)}" height="22" fill="${col}" opacity=".6"/>${fut>0?`<rect x="${x(past+now)}" y="6" width="${x(fut)}" height="22" rx="4" fill="${col}" opacity=".28"/>`:''}
      <text x="4" y="46" font-size="13" fill="#64748b" font-family="Hanken Grotesk,sans-serif">Earned ${fm(past,0)}</text><text x="${Math.min(x(past)+4,W-260)}" y="46" font-size="13" fill="#64748b" font-family="Hanken Grotesk,sans-serif">This season ${fm(now,0)}${fut>0?`, Still to come ${fm(fut,0)}`:''}</text></svg></div>`})():''}
  <h2>If he's traded</h2><p class="note">What another team has to send back to take on his ${fm(S)} salary this season.</p>${trade}
  <h2>If he's waived</h2>${waive}
  <div id="plCls"></div>
  <h2>${t.name} teammates</h2><div class="tiles" style="margin-top:12px">${mates.map(p=>`<a class="tile" href="/nba/player/${p.slug}" style="--c:${col};--tc:${col}"><div class="ab">${p.pos}, No. ${p.rank} in NBA</div><div class="nm">${esc(p.n)}</div><div class="v">${fm(p.s[0],2)}${p.s[1]==null?', expiring':''}</div></a>`).join('')}</div>`}

/* ================= night mode ================= */
function syncThemeBtn(){const d=isDark(),b=$('#themeBtn');b.setAttribute('aria-label',d?'Switch to day mode':'Switch to night mode');b.title=d?'Day mode':'Night mode';$('#nightBtn').setAttribute('aria-label',d?'Switch to day mode':'Switch to night mode');$('#menuTheme').textContent=d?'Day mode':'Night mode'}
$('#themeBtn').onclick=()=>{const d=!isDark();document.documentElement.dataset.theme=d?'dark':'light';try{localStorage.setItem('cm-theme',d?'dark':'light')}catch(e){}
  syncThemeBtn();const y=scrollY;route();scrollTo(0,y)};
syncThemeBtn();

/* ================= router ================= */
/* ================= search ================= */
const fold=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.'’]/g,'');
const SIDX=[
  ...NBA.map(t=>({k:'team',lg:'nba',n:t.name,meta:'NBA team',key:'nba-'+t.id.toLowerCase(),c:teamCol('nba',t.id),x:t.id})),
  ...NFL.map(t=>({k:'team',lg:'nfl',n:t.name,meta:'NFL team',key:'nfl-'+t.id.toLowerCase(),c:teamCol('nfl',t.id),x:t.id})),
  ...NBAP.map(p=>({k:'player',lg:'nba',n:p.n,meta:`NBA, ${p.tid}, ${fm(p.s[0])}`,key:'nbap-'+p.slug,c:teamCol('nba',p.tid),v:p.s[0]})),
  ...NFL.flatMap(t=>t.p.map(r=>({k:'player',lg:'nfl',n:r[0],meta:`NFL, ${t.id}, ${fm(r[1])}`,key:NFLP_BY_KEY[t.id+'|'+r[0]]?'nflp-'+NFLP_BY_KEY[t.id+'|'+r[0]].slug:'nfl-'+t.id.toLowerCase(),c:teamCol('nfl',t.id),v:r[1]})))
].map(e=>({...e,f:fold(e.n),w:fold(e.n).split(/[\s-]+/)}));
function searchFor(q){q=fold(q.trim());if(!q)return[];const parts=q.split(/\s+/);
  return SIDX.map(e=>{let sc=0;
    if(e.k==='team'&&(e.x.toLowerCase()===q))sc=100;
    else if(e.f.startsWith(q))sc=85;
    else if(e.w.some(w=>w.startsWith(q)))sc=84;
    else if(parts.every(p=>e.w.some(w=>w.startsWith(p))))sc=70;
    else if(q.length>=4&&e.f.includes(q))sc=50;
    if(!sc)return null;return {e,sc:sc+(e.k==='team'?5:0)+(e.v?Math.min(e.v,60)/30:0)}})
    .filter(Boolean).sort((a,b)=>b.sc-a.sc).slice(0,10).map(r=>r.e)}
const qi=$('#q'),qr=$('#qres');let qsel=0,qhits=[];
function qclose(){qr.hidden=true;qi.setAttribute('aria-expanded','false')}
function qrender(){const q=qi.value;qhits=searchFor(q);qsel=0;
  if(!q.trim()){qclose();return}
  qr.innerHTML=qhits.length?qhits.map((e,i)=>`${i===0||qhits[i-1].k!==e.k?`<div class="qg">${e.k==='team'?'Teams':'Players'}</div>`:''}<a href="${P(e.key)}" role="option" id="qo${i}" class="${i===qsel?'on':''}" data-i="${i}"><i class="dot" style="background:${e.c}"></i><span class="qn">${esc(e.n)}</span><span class="qm">${e.meta}</span></a>`).join('')
    :`<div class="qe">No team or player matches “${esc(q)}”.</div>`;
  qr.hidden=false;qi.setAttribute('aria-expanded','true');qi.setAttribute('aria-activedescendant',qhits.length?'qo0':'')}
function qmove(d){if(!qhits.length)return;qsel=(qsel+d+qhits.length)%qhits.length;qr.querySelectorAll('a').forEach((a,i)=>a.classList.toggle('on',i===qsel));const el=$('#qo'+qsel);el.scrollIntoView({block:'nearest'});qi.setAttribute('aria-activedescendant','qo'+qsel)}
function qgo(i){const e=qhits[i];if(!e)return;qi.value='';qclose();qi.blur();HDR.classList.remove('searching');go(e.key)}
qi.addEventListener('input',qrender);
function teamDD(){for(const lg of ['nba','nfl']){const L=(lg==='nba'?NBA:NFL).slice();const key=t=>lg==='nba'?t.conf+' '+t.div:t.div;
    L.sort((a,b)=>key(a).localeCompare(key(b))||a.name.localeCompare(b.name));const groups=[];L.forEach(t=>{const k=key(t);if(!groups.length||groups[groups.length-1][0]!==k)groups.push([k,[]]);groups[groups.length-1][1].push(t)});
    const lab=k=>lg==='nba'?k.replace(/^(\w+) /,''):k;
    const html=groups.map(([k,ts])=>`<div><div class="ddg">${esc(lab(k))}</div>${ts.map(t=>`<a href="/${lg}/${slug(t.name)}">${esc(t.name)}</a>`).join('')}</div>`).join('');
    const d=$('#dd'+lg);if(d)d.innerHTML=(lg==='nba'&&DATA.nbaTrades?'<div class="ddf"><a href="/nba/trades">Trade tracker</a><span>Every 2026-27 trade and what it did to each payroll</span></div>':'')+(lg==='nfl'&&DATA.nflInc?'<div class="ddf"><a href="/nfl/incentives">Incentive Watch</a><span>Who can still cash in on contract bonuses this week</span></div><div class="ddf"><a href="/nfl/how-the-cap-works">How the cap works</a><span>Follow one contract from signing to release</span></div><div class="ddf"><a href="/nfl/cap-mechanic">Be a Cap Mechanic</a><span>Cut, trade and restructure to fix a 2027 salary cap</span></div><div class="ddf"><a href="/nfl/free-agents">2027 free agents</a><span>Expiring contracts by position, sortable</span></div><div class="ddf"><a href="/nfl/2027-cap-space">2027 cap space</a><span>Every team ranked, plus cut candidates and restructures</span></div>':'')+html;const m=$('#m'+lg);if(m)m.innerHTML=L.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(t=>`<a href="/${lg}/${slug(t.name)}">${esc(t.name)}</a>`).join('')}}
teamDD();
const HDR=document.querySelector('header.top'),MENU=$('#menu'),MB=$('#menuBtn');
function closeMenu(){MENU.hidden=true;MB.setAttribute('aria-expanded','false')}
function closeSearch(){HDR.classList.remove('searching')}
$('#qBtn').onclick=()=>{closeMenu();HDR.classList.add('searching');qi.focus()};
$('#qClose').onclick=()=>{qi.value='';qclose();closeSearch()};
MB.onclick=()=>{closeSearch();const open=MENU.hidden;MENU.hidden=!open;MB.setAttribute('aria-expanded',String(open))};
MENU.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
$('#menuTheme').onclick=$('#nightBtn').onclick=()=>$('#themeBtn').click();
qi.addEventListener('focus',()=>{if(qi.value.trim())qrender()});
qi.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();qmove(1)}else if(e.key==='ArrowUp'){e.preventDefault();qmove(-1)}
  else if(e.key==='Enter'){e.preventDefault();qgo(qsel)}else if(e.key==='Escape'){qi.value='';qclose();qi.blur()}});
qr.addEventListener('mousedown',e=>{const a=e.target.closest('a[data-i]');if(a){e.preventDefault();if(e.metaKey||e.ctrlKey||e.button===1)return;qgo(+a.dataset.i)}});
qr.addEventListener('click',e=>{const a=e.target.closest('a[data-i]');if(a&&!(e.metaKey||e.ctrlKey))e.preventDefault()});
document.addEventListener('click',e=>{if(!e.target.closest('.srch'))qclose()});
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/input|textarea|select/i.test(document.activeElement.tagName)){e.preventDefault();qi.focus()}});

const fitT=(full,short)=>full.length<=60?full:short;
let ROUTED=false;
function route(){if(timer){clearInterval(timer);timer=null}{const ae=document.activeElement;if(ae&&ae.closest&&ae.closest('.ddp'))ae.blur()}hideTip();closeTerm();if(typeof closeMenu==='function'){closeMenu();closeSearch()}
  const h=keyFromPath();let view='home',team=null,lg=null;
  const m=h.match(/^(nba|nfl)-([a-z]+)(?:~([a-z0-9-]+))?$/);let player=null,sub='';
  if(h.startsWith('nbap-')){player=NBAP_BY_SLUG[h.slice(5)];view=player?'nbaplayer':'nba'}
  else if(h.startsWith('nflp-')){player=NFLP_BY_SLUG[h.slice(5)];view=player?'nflplayer':'nfl'}
  else if(m){lg=m[1];team=(lg==='nba'?nbaById:nflById)[m[2].toUpperCase()];sub=m[3]||'';if(team&&sub==='dead-money'&&!team.dead.length)sub='';if(team&&lg==='nfl'&&!sub&&location.hash==='#outlook'){sub='2027';history.replaceState(null,'','/nfl/'+slug(team.name)+'/2027')}view=team?lg+'team':'home'}
  else if(['nba','nfl','trade','deadline','compare','glossary','about','home','nflinc','nfl27','nbatrades','nflmech','nflfa','nflhow','nflq'].includes(h))view=h;
  document.body.className=view.startsWith('nba')||view==='trade'?'nba':view.startsWith('nfl')?'nfl':'';
  const navKey=view==='nflplayer'||view==='nflinc'||view==='nfl27'||view==='nflfa'||view==='nflhow'||view==='nflq'?'nfl':view==='nbateam'||view==='nbaplayer'||view==='nbatrades'?'nba':view==='nflteam'?'nfl':view;$$('nav.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===navKey));

  const app=$('#app');
  if(view==='home'){app.innerHTML=viewHome();mountHome()}
  else if(view==='nba'){app.innerHTML=viewNBA();mountNBA()}
  else if(view==='nfl'){app.innerHTML=viewNFL();mountNFL()}
  else if(view==='nbateam'){app.innerHTML=viewNbaTeam(team,sub)+(sub?'':faqHtml(team));mountNbaTeam(team);document.title=teamTitle('nba',team,sub);setPanel()}
  else if(view==='nbaplayer'){app.innerHTML=viewNbaPlayer(player);loadPlayerSummaries(player.slug);document.title=fitT(player.n+' Contract & Salary 2026-27 | '+nick(nbaById[player.tid].name),player.n+' Contract & Salary 2026-27')}
  else if(view==='nflplayer'){app.innerHTML=viewNflPlayer(player);document.title=fitT(player.n+' Contract & Cap Hit 2026 | '+nick(nflById[player.tid].name),player.n+' Contract & Cap Hit 2026');loadNflPlayers(player)}
  else if(view==='nflteam'){app.innerHTML=viewNflTeam(team,sub)+(sub?'':faqHtml(team));document.title=teamTitle('nfl',team,sub);setPanel()}
  else if(view==='trade'){app.innerHTML=viewTrade();mountTrade()}
  else if(view==='deadline'){app.innerHTML=viewDeadline();startCountdown()}
  else if(view==='compare'){app.innerHTML=viewCompare()}
  else if(view==='glossary'){app.innerHTML=viewGlossary()}
  else if(view==='about'){app.innerHTML=viewAbout()}
  else if(view==='nflinc'){app.innerHTML=viewNflInc()}
  else if(view==='nfl27'){app.innerHTML=viewNfl27()}
  else if(view==='nflq'){app.innerHTML=viewCapQ()}
  else if(view==='nflhow'){app.innerHTML=viewHow();mountHow()}
  else if(view==='nbatrades'){app.innerHTML=viewNbaTrades()}
  else if(view==='nflmech'){app.innerHTML=viewMech();mountMech()}
  else if(view==='nflfa'){app.innerHTML=viewNflFA();drawFA();const on=$('#app .ttabs a.on');if(on)on.parentElement.scrollLeft=on.offsetLeft-on.parentElement.offsetLeft-40}
  if(!team&&!player)document.title=({nba:'NBA Salary Cap 2026-27: All 30 Team Payrolls — Cap Mechanics',nfl:"NFL Salary Cap 2026: All 32 Teams' Cap Space — Cap Mechanics",trade:'NBA Trade Machine 2026-27 — Cap Mechanics',deadline:'NBA Trade Deadline Tracker 2027 — Cap Mechanics',nflinc:'NFL Contract Incentives 2026: Who Can Cash In',nfl27:'NFL Cap Space 2027: All 32 Teams Ranked — Cap Mechanics',nbatrades:"NBA Trade Tracker 2026-27: Every Trade's Cap Impact",nflmech:MECH.tid?`Fix the ${nick(nflById[MECH.tid].name)}' 2027 Cap: Be a Cap Mechanic`:"Be a Cap Mechanic: Fix Your NFL Team's 2027 Cap",nflfa:faTitle(),nflq:(CAPQ[capqKey()]||{}).ti,nflhow:'How the NFL Salary Cap Works, in Plain English',compare:'NBA vs NFL Salary Cap Compared — Cap Mechanics',glossary:'Salary Cap Glossary: NBA & NFL Terms | Cap Mechanics',about:'About Cap Mechanics: Who Runs It and Our Sources'})[view]||'Cap Mechanics — NBA & NFL Salary Cap Explorer';
  setSp(location.hash.slice(1));
  $$('#app tr[data-team]').forEach(el=>el.onclick=e=>{if(!e.target.closest('a'))go(el.dataset.team)});
  scrollTo(0,0);
  /* Google's tag counts the first page view itself; the app reports only in-site navigation after that. */
  {const tc=(view==='nbateam'||view==='nflteam')&&team?teamCol(view.slice(0,3),team.id):player&&(view==='nbaplayer'||view==='nflplayer')?teamCol(view.slice(0,3),player.tid):'';if(tc)app.style.setProperty('--team',tc);else app.style.removeProperty('--team')}
  try{if(window.gtag&&ROUTED)gtag('event','page_view',{page_location:location.href,page_path:location.pathname,page_title:document.title})}catch(e){}
  ROUTED=true;}
if(/^#(home|nba|nfl|trade|deadline|compare|glossary|about|(nba|nfl)-[a-z]+)$/i.test(location.hash))history.replaceState(null,'',P(location.hash.slice(1)));
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="/"]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;e.preventDefault();const u=a.getAttribute('href');if(u!==location.pathname)history.pushState(null,'',u);route()});
addEventListener('popstate',route);route();try{sessionStorage.removeItem('cm-fix')}catch(e){}
