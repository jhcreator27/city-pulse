// City Pulse · Una produzione JH STUDIOS
// Modulo caricato in ordine da index.html: le dichiarazioni sono condivise tra i file (script classici).
/* ---------- il profilo come un gioco: punti, livelli, medaglie e serie ---------- */

/* ---- storico demo: serate già vissute (in produzione: i biglietti usati o di eventi passati) ---- */
const HIST0=[['Notte di Santa Rosalia','feste','La Cala',220,'22:30'],['Jazz al Teatro di Verdura','musica','Libertà',190,'21:30'],['Mostra di fotografia a Palazzo Riso','mostre','Cassaro',160,'18:00'],['Street food a Ballarò','food','Ballarò',130,'19:30'],['Rock sotto il Castello','musica','La Cala',100,'22:00'],['Commedia al Teatro Biondo','teatro','Politeama',75,'21:00'],['Festa d\'estate a Mondello','feste','Mondello',62,'23:00'],['Indie night alla Vucciria','movida','Vucciria',41,'23:30'],['Corsa al Foro Italico','sport','Foro Italico',30,'09:00'],['Elettronica ai Cantieri della Zisa','musica','Zisa',12,'22:30']];
Object.assign(S,{hist:store.get('hist',HIST0.map(([t,cat,zone,d,time])=>({t,cat,zone,time,at:new Date(Date.now()-d*864e5).toISOString()}))),lvlSeen:store.get('lvlseen',-1),bdgSeen:new Set(store.get('bdgseen',[]))});

/* ---- livelli e punti ---- */
const LEVELS=[[0,'Turista','luggage'],[300,'Curioso','travel_explore'],[800,'Esploratore urbano','explore'],[1600,'Habitué','local_activity'],[3000,'Anima della città','favorite'],[5000,'Leggenda di Palermo','workspace_premium']];
const XP={lived:100,ticket:25,saved:10,review:40,friend:15,artist:5,badge:50};

// tutte le serate vissute: storico + biglietti di eventi già passati o già usati all'ingresso
function livedList(){const L=(window.CPB?.enabled?[]:S.hist).map(h=>({...h,src:'hist'}));
 for(const t of S.tickets){const e=E(t.ev);if(!e||t.refund||t.gift||isOff(e))continue;if(e.past||t.used)L.push({t:e.t,cat:e.cat,zone:e.zone,time:e.time,at:e.date?new Date(e.date).toISOString():new Date().toISOString(),ev:e.id})}
 return L.sort((a,b)=>b.at.localeCompare(a.at))}
function gameData(){const lived=livedList();const active=ACTIVE().length;const saved=S.fav.size;
 const reviews=Object.values(S.reviews||{}).flat().filter(r=>r.me).length;
 const friends=(DQ.people()||[]).filter(p=>p.i).length;const artists=(S.follow?.size??0);
 const by=k=>lived.reduce((m,x)=>(m[x[k]]=(m[x[k]]||0)+1,m),{});const cats=by('cat'),zones=Object.keys(by('zone')).filter(Boolean);
 const night=lived.filter(x=>{const h=+String(x.time||'0').split(':')[0];return h>=22||h<5}).length;
 // serie: mesi consecutivi (fino a questo o al mese scorso) con almeno una serata
 const months=new Set(lived.map(x=>x.at.slice(0,7)));let streak=0;const d=new Date();d.setDate(1);if(!months.has(d.toISOString().slice(0,7)))d.setMonth(d.getMonth()-1);
 while(months.has(d.toISOString().slice(0,7))){streak++;d.setMonth(d.getMonth()-1)}
 const B=BADGES.map(b=>{const v=b.v({lived,cats,zones,night,reviews,saved,friends,artists,streak});return{...b,val:Math.min(v,b.goal),done:v>=b.goal}});
 const won=B.filter(b=>b.done).length;
 const parts=[['Serate vissute',lived.length,XP.lived],['Biglietti in arrivo',active,XP.ticket],['Salvati',saved,XP.saved],['Recensioni',reviews,XP.review],['Amici',friends,XP.friend],['Artisti seguiti',artists,XP.artist],['Foto pubblicate',typeof myPhotoCount==='function'?myPhotoCount():0,XP.photo||20],['Medaglie',won,XP.badge]];
 const xp=parts.reduce((a,[,n,p])=>a+n*p,0);
 let li=0;LEVELS.forEach((l,i)=>{if(xp>=l[0])li=i});const cur=LEVELS[li],nxt=LEVELS[li+1];
 const pct=nxt?Math.round((xp-cur[0])/(nxt[0]-cur[0])*100):100;
 return{lived,active,saved,reviews,friends,artists,streak,zones,B,won,xp,parts,li,cur,nxt,pct}}

/* ---- medaglie ---- */
const BADGES=[
 {id:'prima',ic:'celebration',n:'Prima volta',d:'Vivi il tuo primo evento',goal:1,v:g=>g.lived.length},
 {id:'notte',ic:'dark_mode',n:'Nottambulo',d:'3 serate che iniziano dalle 22 in poi',goal:3,v:g=>g.night},
 {id:'quartieri',ic:'map',n:'Giro dei quartieri',d:'Eventi in 5 quartieri diversi',goal:5,v:g=>g.zones.length},
 {id:'musica',ic:'music_note',n:'Melomane',d:'5 concerti o serate di musica',goal:5,v:g=>g.cats.musica||0},
 {id:'cultura',ic:'theater_comedy',n:'Anima colta',d:'3 tra teatro e mostre',goal:3,v:g=>(g.cats.teatro||0)+(g.cats.mostre||0)},
 {id:'gusto',ic:'restaurant',n:'Buongustaio',d:'2 sagre o serate di street food',goal:2,v:g=>g.cats.food||0},
 {id:'mare',ic:'beach_access',n:'Brezza di Mondello',d:'Un evento a Mondello',goal:1,v:g=>g.lived.filter(x=>x.zone==='Mondello').length},
 {id:'serie',ic:'local_fire_department',n:'Sempre in giro',d:'3 mesi di fila con almeno un evento',goal:3,v:g=>g.streak},
 {id:'critico',ic:'rate_review',n:'Critico',d:'Scrivi 3 recensioni',goal:3,v:g=>g.reviews},
 {id:'collez',ic:'bookmark',n:'Collezionista',d:'Salva 10 eventi o luoghi',goal:10,v:g=>g.saved},
 {id:'squadra',ic:'group',n:'Compagnia giusta',d:'Segui 5 amici',goal:5,v:g=>g.friends},
 {id:'fan',ic:'mic_external_on',n:'Prima fila',d:'Segui 3 artisti',goal:3,v:g=>g.artists},
 {id:'veterano',ic:'military_tech',n:'Veterano',d:'25 serate vissute',goal:25,v:g=>g.lived.length}];

/* ---- profilo: anello del livello, statistiche animate, prossimo traguardo ---- */
function gameHero(name){const g=gameData();const next=g.B.filter(b=>!b.done).sort((a,b)=>b.val/b.goal-a.val/a.goal)[0];
 return `<a class="ring lvring" href="#traguardi" style="--p:${g.pct}" aria-label="Livello ${g.li+1}: ${g.cur[1]}, ${g.pct}% verso il prossimo. Apri i traguardi"><img src="img/profilo.jpg" alt=""><span class="lvchip">${ic(g.cur[2],'fill')}<span>Liv. ${g.li+1}</span></span></a>
 <h1 style="margin-top:14px">${esc(name)}</h1><div class="lvname">${esc(g.cur[1])} · Palermo</div>
 <a class="xpbar" href="#traguardi" aria-label="Punti: ${g.xp}"><div class="row"><b><span data-count="${g.xp}">${g.xp}</span> punti</b><span class="sp"></span><span class="xs">${g.nxt?`<span>Ancora</span> ${g.nxt[0]-g.xp} <span>per</span> “${g.nxt[1]}”`:'Livello massimo!'}</span></div><div class="bar"><i style="width:${g.pct}%"></i></div></a>
 <div class="stats game">
  <a href="#traguardi" class="st"><span class="sti">${ic('local_activity','fill')}</span><b data-count="${g.lived.length}">${g.lived.length}</b><span class="xs">Eventi vissuti</span><small>+${XP.lived} pt l'uno</small></a>
  <a href="#biglietti" class="st"><span class="sti">${ic('confirmation_number','fill')}</span><b data-count="${g.active}">${g.active}</b><span class="xs">Biglietti attivi</span><small>+${XP.ticket} pt l'uno</small></a>
  <a href="#preferiti" class="st"><span class="sti">${ic('bookmark','fill')}</span><b data-count="${g.saved}">${g.saved}</b><span class="xs">Luoghi salvati</span><small>+${XP.saved} pt l'uno</small></a></div>
 <div class="gamerow">${g.streak?`<span class="streak">${ic('local_fire_department','fill')}<span>${g.streak===1?'1 mese di fila':g.streak+' mesi di fila'}</span></span>`:''}<a class="medals" href="#traguardi">${g.B.filter(b=>b.done).slice(-4).map(b=>`<span class="md on" title="${esc(b.n)}">${ic(b.ic,'fill')}</span>`).join('')}<span><span>Medaglie</span> ${g.won}/${g.B.length}</span>${ic('chevron_right')}</a></div>
 ${next?`<a class="nextgoal" href="#traguardi">${ic(next.ic)}<div class="sp"><div class="xs mut b">Prossimo traguardo</div><b>${esc(next.n)}</b><div class="sm">${esc(next.d)}</div><div class="bar sm"><i style="width:${Math.round(next.val/next.goal*100)}%"></i></div></div><span class="cnt">${next.val}/${next.goal}</span></a>`:''}`}

/* ---- pagina traguardi ---- */
function vTraguardi(){if(!window.CPB?.enabled&&!S.sess)return vEntra('Traguardi');const g=gameData();
 const days=x=>{const d=Math.round((Date.now()-new Date(x.at))/864e5);return d<=0?'Oggi':d===1?'Ieri':d<31?`${d} giorni fa`:new Date(x.at).toLocaleDateString(LANG==='en'?'en-GB':'it-IT',{month:'long',year:'numeric'})};
 const cat=k=>(CATS.find(c=>c[0]===k)||['','event',''])[1];
 return sub('Traguardi','profilo')+`<div class="wrap">
 <section class="card pad sec lvcard"><div class="row"><span class="lvbig">${ic(g.cur[2],'fill')}</span><div class="sp"><div class="xs b" style="opacity:.85">Livello ${g.li+1} di ${LEVELS.length}</div><h2 style="margin:2px 0">${esc(g.cur[1])}</h2><div class="sm"><span data-count="${g.xp}">${g.xp}</span> punti</div></div></div>
 <div class="bar lg"><i style="width:${g.pct}%"></i></div><div class="row xs" style="margin-top:6px"><span>${esc(g.cur[1])}</span><span class="sp"></span><span>${g.nxt?esc(g.nxt[1])+' · '+g.nxt[0]+' pt':'Livello massimo'}</span></div></section>
 <section class="sec"><div class="sechd"><h3 class="row">${ic('route','fill')}I livelli</h3></div><div class="lvpath">${LEVELS.map((l,i)=>`<div class="lvstep ${i<=g.li?'on':''} ${i===g.li?'cur':''}"><span>${ic(l[2],i<=g.li?'fill':'')}</span><small>${esc(l[1])}</small></div>`).join('')}</div></section>
 <section class="sec"><div class="sechd"><h3 class="row">${ic('military_tech','fill')}Medaglie</h3><span class="xs mut b">${g.won} su ${g.B.length}</span></div><div class="mdgrid">${g.B.map(b=>`<div class="mdc ${b.done?'on':''}"><span class="md ${b.done?'on':''}">${ic(b.done?b.ic:'lock',b.done?'fill':'')}</span><b>${esc(b.n)}</b><small>${esc(b.d)}</small>${b.done?`<span class="xs ok b">${ic('check')}+${XP.badge} pt</span>`:`<div class="bar sm"><i style="width:${Math.round(b.val/b.goal*100)}%"></i></div><span class="xs mut">${b.val}/${b.goal}</span>`}</div>`).join('')}</div></section>
 <section class="sec"><div class="sechd"><h3 class="row">${ic('bolt','fill')}Come guadagni punti</h3></div><div class="card pad">${g.parts.map(([l,n,p])=>`<div class="set"><div class="sp"><b>${l}</b><small>+${p} punti ${p===XP.lived?'per ogni serata':'ciascuno'}</small></div><span class="b">${n} × ${p} = ${n*p}</span></div>`).join('')}<div class="set"><div class="sp"><b>Totale</b></div><b style="color:var(--redtx)">${g.xp} punti</b></div></div></section>
 <section class="sec"><div class="sechd"><h3 class="row">${ic('history','fill')}Le tue serate</h3><span class="xs mut b">${g.lived.length}</span></div><div class="lst">${g.lived.slice(0,12).map(x=>`<div class="card pad row">${ic(cat(x.cat),'fill')}<div class="sp"><b>${esc(x.t)}</b><div class="xs mut">${esc(x.zone||'')} · ${days(x)}</div></div><span class="xs b ok">+${XP.lived}</span></div>`).join('')||'<div class="empty card">Ancora nessuna serata: il primo evento vale 100 punti e una medaglia.</div>'}</div></section>
 ${window.CPB?.enabled?'':'<p class="xs mut" style="text-align:center">Le serate più vecchie sono di esempio.</p>'}</div>`+nav('profilo')}

/* ---- numeri che salgono, festa quando sali di livello o vinci una medaglia ---- */
function countUp(root){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;root.querySelectorAll('[data-count]').forEach(el=>{const to=+el.dataset.count;if(!to)return;const t0=performance.now(),dur=900;
 const step=t=>{const k=Math.min(1,(t-t0)/dur);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)};el.textContent='0';requestAnimationFrame(step)})}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('div');c.className='confetti';c.setAttribute('aria-hidden','true');
 const col=['#D00000','#FFC107','#ffffff','#171717'];c.innerHTML=Array.from({length:40},(_,i)=>`<i style="left:${Math.random()*100}%;background:${col[i%4]};animation-delay:${Math.random()*.4}s;transform:rotate(${Math.random()*360}deg)"></i>`).join('');document.body.append(c);setTimeout(()=>c.remove(),2600)}
function gameCheck(){if(!isIn())return;const g=gameData();
 const nb=g.B.filter(b=>b.done&&!S.bdgSeen.has(b.id));const first=S.lvlSeen<0;
 if(!first&&g.li>S.lvlSeen){confetti();sheet(`<div class="grab"></div><div style="text-align:center"><div class="lvbig big">${ic(g.cur[2],'fill')}</div><div class="xs b mut" style="margin-top:10px">NUOVO LIVELLO</div><h2 style="margin:4px 0">${esc(g.cur[1])}</h2><p class="sm mut"><span>Sei al livello ${g.li+1} con ${g.xp} punti.</span> <span>${g.nxt?`Prossimo: “${esc(g.nxt[1])}” a ${g.nxt[0]} punti.`:'Sei una leggenda!'}</span></p><a class="btn w" href="#traguardi" data-act="close">Vedi i traguardi</a></div>`)}
 else if(!first&&nb.length){confetti();toast(T_(`Nuova medaglia: ${nb[0].n}! +${XP.badge} punti`,`New medal: ${nb[0].n}! +${XP.badge} points`),'military_tech')}
 S.lvlSeen=g.li;nb.forEach(b=>S.bdgSeen.add(b.id));if(first)g.B.filter(b=>b.done).forEach(b=>S.bdgSeen.add(b.id));store.set('lvlseen',S.lvlSeen);store.set('bdgseen',[...S.bdgSeen])}
// dopo ogni pagina: anima i numeri e controlla i traguardi
new MutationObserver(()=>{const a=$('#app');if(a.querySelector('.stats.game,.lvcard')&&!a.dataset.gm){a.dataset.gm=1;countUp(a);setTimeout(gameCheck,700)}else if(!a.querySelector('.stats.game,.lvcard'))delete a.dataset.gm}).observe(document.getElementById('app'),{childList:true});
// dopo un acquisto, i punti guadagnati compaiono nella conferma
const _vConferma=vConferma;vConferma=function(){const h=_vConferma();if(!isIn())return h;const t=S.tickets[0];if(!t)return h;const n=t.items.filter(i=>!/Token/.test(i[0])).reduce((a,i)=>a+i[1],0)||1;
 return h.replace('<div class="grid2" style="margin-top:12px">',`<a class="card pad row sec xpwin" href="#traguardi">${ic('bolt','fill')}<div class="sp"><b>+${n*XP.ticket} punti guadagnati</b><div class="sm">Dopo l'evento ne arrivano altri ${XP.lived} per la serata vissuta.</div></div>${ic('chevron_right')}</a><div class="grid2" style="margin-top:12px">`)};

/* ---- traduzioni ---- */
Object.assign(D,{"Turista":"Tourist","Curioso":"Curious","Esploratore urbano":"Urban explorer","Habitué":"Regular","Anima della città":"Soul of the city","Leggenda di Palermo":"Palermo legend","punti":"points","Ancora":"Another","per":"to","Livello massimo!":"Max level!","Eventi vissuti":"Events attended","Biglietti attivi":"Active tickets","Luoghi salvati":"Saved places","Medaglie":"Medals","Prossimo traguardo":"Next goal","Traguardi":"Achievements","I livelli":"Levels","Come guadagni punti":"How you earn points","Le tue serate":"Your nights out","Totale":"Total","Serate vissute":"Nights attended","Biglietti in arrivo":"Upcoming tickets","Salvati":"Saved","Recensioni":"Reviews","Amici":"Friends","Artisti seguiti":"Artists followed","Foto pubblicate":"Photos published","Prima volta":"First time","Vivi il tuo primo evento":"Attend your first event","Nottambulo":"Night owl","3 serate che iniziano dalle 22 in poi":"3 nights starting at 10pm or later","Giro dei quartieri":"Neighbourhood tour","Eventi in 5 quartieri diversi":"Events in 5 different neighbourhoods","Melomane":"Music lover","5 concerti o serate di musica":"5 concerts or music nights","Anima colta":"Culture vulture","3 tra teatro e mostre":"3 theatre shows or exhibitions","Buongustaio":"Foodie","2 sagre o serate di street food":"2 food festivals or street-food nights","Brezza di Mondello":"Mondello breeze","Un evento a Mondello":"An event in Mondello","Sempre in giro":"Always out","3 mesi di fila con almeno un evento":"3 months in a row with at least one event","Critico":"Critic","Scrivi 3 recensioni":"Write 3 reviews","Collezionista":"Collector","Salva 10 eventi o luoghi":"Save 10 events or places","Compagnia giusta":"The right crew","Segui 5 amici":"Follow 5 friends","Prima fila":"Front row","Segui 3 artisti":"Follow 3 artists","Veterano":"Veteran","25 serate vissute":"25 nights attended","Oggi":"Today","Ieri":"Yesterday","NUOVO LIVELLO":"NEW LEVEL","Vedi i traguardi":"See achievements","Le serate più vecchie sono di esempio.":"Older nights are sample data.","Ancora nessuna serata: il primo evento vale 100 punti e una medaglia.":"No nights yet: your first event is worth 100 points and a medal.","1 mese di fila":"1 month in a row","Sei una leggenda!":"You are a legend!","Gestisci":"Manage"});
XR.traguardi=vTraguardi;
RX.push(...[["^Liv\\. (\\d+)$","Lv. $1"],["^Livello (\\d+) di (\\d+)$","Level $1 of $2"],["^\\+(\\d+) pt l'uno$","+$1 pts each"],["^(\\d+) mesi di fila$","$1 months in a row"],["^(\\d+) giorni fa$","$1 days ago"],["^\\+(\\d+) punti guadagnati$","+$1 points earned"],["^Dopo l'evento ne arrivano altri (\\d+) per la serata vissuta\\.$","After the event you'll get $1 more for attending."],["^\\+(\\d+) punti per ogni serata$","+$1 points per night"],["^\\+(\\d+) punti ciascuno$","+$1 points each"],["^(\\d+) su (\\d+)$","$1 of $2"],["^Sei al livello (\\d+) con (\\d+) punti\\.$","You are level $1 with $2 points."],["^Prossimo: “(.+)” a (\\d+) punti\\.$","Next: “$1” at $2 points."]].map(([r,f])=>[new RegExp(r),f]));
