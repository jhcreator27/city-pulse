// City Pulse · Una produzione JH STUDIOS
// Modulo caricato in ordine da index.html: le dichiarazioni sono condivise tra i file (script classici).
/* ---------- Esplora più viva: copertina con il battito, in primo piano, umori, timeline di stasera, quartieri ---------- */

const MOODS=[
 ['ballare','nightlife','Ballare','m1',e=>['movida','musica'].includes(e.cat)&&(toMin(e.time)>=21*60||toMin(e.time)<5*60)],
 ['ridere','sentiment_very_satisfied','Ridere','m2',e=>/comedy|cabaret|comic|ride/i.test(e.t)],
 ['cultura','museum','Cultura','m3',e=>['mostre','teatro'].includes(e.cat)],
 ['mangiare','restaurant','Mangiare','m4',e=>e.cat==='food'||/aperitiv|food|sagra/i.test(e.t)],
 ['aperto','park','All\'aperto','m5',e=>!!e.outdoor],
 ['gratis','redeem','Gratis','m6',e=>!e.price]];
S.mood=null;
// l'umore scelto filtra i risultati come gli altri filtri
const _filt=filt;filt=function(){const L=_filt();const m=MOODS.find(x=>x[0]===S.mood);return m?L.filter(m[4]):L};

const greet=()=>{const h=new Date().getHours();return h<5?'Buonanotte':h<13?'Buongiorno':h<18?'Buon pomeriggio':'Buonasera'};
const firstName=()=>((window.CPB?.enabled?(CPB.user?CPB.displayName():''):(S.sess?.name||''))||'').split(' ')[0];
function startsIn(e){if(isOff(e))return 'Annullato';if(liveNow(e))return 'In corso';if(e.off!==0)return e.day;const n=new Date(),m=toMin(e.time)-(n.getHours()*60+n.getMinutes());
 if(m<=0)return 'Stasera';const h=Math.floor(m/60),mm=m%60;return h?`Tra ${h} h ${mm} min`:`Tra ${mm} min`}
function spotlight(){const L=UP().filter(e=>!isOff(e));const sc=e=>isFeat(e)*1000+(e.trend?300:0)+(e.off===0?200:0)+(e.ppl||0)/10-(e.off||0)*20;return [...L].sort((a,b)=>sc(b)-sc(a)).slice(0,4)}
const beat=`<svg class="beat" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34 H120 l10 -4 l8 8 l10 -34 l12 52 l10 -30 l8 8 H260 l8 -6 l8 6 H400"/></svg>`;

function xHero(){const t=UP().filter(e=>e.off===0&&!isOff(e));const ppl=t.reduce((a,e)=>a+(e.ppl||0),0);const S4=spotlight();const nm=firstName();
 return `<section class="xhero">${beat}<div class="xin">
 <p class="xgreet">${greet()}${nm?`, <span data-notr>${esc(nm)}</span>`:''}</p>
 <h2 class="xtitle">${t.length?`<span>Stasera a Palermo</span> <em>${t.length===1?'1 evento':t.length+' eventi'}</em>`:'<span>Cosa succede a Palermo</span>'}</h2>
 ${ppl?`<p class="xsub"><span class="livedot"></span><span>${ppl.toLocaleString('it-IT')} persone ci vanno</span></p>`:''}
 <div class="row xsearch"><label class="input search sp">${ic('search')}<input id="q" type="search" placeholder="Cerca concerti, mostre, locali…" value="${esc(S.q)}" aria-label="Cerca eventi"></label><button class="btn fbtn" data-act="filters" aria-label="Filtri">${ic('tune')}${fcount()?`<span class="dot">${fcount()}</span>`:''}</button></div></div>
 <div class="spotrail" role="region" aria-label="In primo piano">${S4.map((e,i)=>`<a class="spot" href="#evento-${e.id}" aria-label="${esc(e.t)}, ${esc(startsIn(e))}"><span class="spimg">${pic(e)}</span><span class="spov"></span>
  <span class="sptop"><span class="tag ${i===0?'y':'r'}">${isFeat(e)?'★ In evidenza':e.off===0?'Stasera':e.trend?'Di tendenza':'Da non perdere'}</span><span class="cd">${ic(liveNow(e)?'radio_button_checked':'schedule')}<span>${startsIn(e)}</span></span></span>
  <span class="spbody"><span class="spcat"><span>${catName(e.cat)}</span> · ${e.time}</span><b class="sptitle">${esc(e.t)}</b><span class="spmeta">${ic('location_on')}${esc(e.zone)} · ${esc(e.venue)}</span>
  <span class="spfoot">${friendsAt(e).length?`<span class="fr">${fdots(friendsAt(e).slice(0,3),22)}</span>`:''}<span>${(e.ppl||0)} ci vanno</span><span class="sp"></span><span class="price ${e.price?'':'free'}">${pr(e.price)}</span></span></span></a>`).join('')}</div>
 <div class="spdots" aria-hidden="true">${S4.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div></section>`}

function catRow(){const t=new Set(UP().filter(e=>e.off===0).map(e=>e.cat));
 return `<div class="catrow" role="group" aria-label="Categoria">${CATS.map(([k,i,l])=>`<button class="catb ${S.cat===k?'on':''} ${k!=='tutti'&&t.has(k)?'tn':''}" data-act="cat" data-k="${k}" aria-pressed="${S.cat===k}"><span class="cc">${ic(i)}</span><span class="cl">${l}</span></button>`).join('')}</div>`}
function moodGrid(){return `<section class="sec"><div class="sechd"><h2>Che serata vuoi?</h2>${S.mood?`<button class="link" data-act="mood" data-k="">Togli${ic('close')}</button>`:''}</div>
 <div class="moods">${MOODS.map(([k,i,l,c,f])=>{const n=UP().filter(e=>!isOff(e)&&f(e)).length;return `<button class="xmood ${c} ${S.mood===k?'on':''}" data-act="mood" data-k="${k}" aria-pressed="${S.mood===k}">${ic(i,'fill')}<b>${l}</b><small>${n===1?'1 evento':n+' eventi'}</small></button>`}).join('')}</div></section>`}
function gameNudge(){if(!isIn()||typeof gameData!=='function')return '';const g=gameData();const next=g.B.filter(b=>!b.done).sort((a,b)=>b.val/b.goal-a.val/a.goal)[0];
 return `<a class="nudge sec" href="#traguardi"><span class="lvbig sm">${ic(g.cur[2],'fill')}</span><div class="sp"><div class="xs b">Liv. ${g.li+1} · ${esc(g.cur[1])}${g.streak?` · <span class="fire">${ic('local_fire_department','fill')}${g.streak}</span>`:''}</div><div class="sm">${next?`<span>Ti manca poco per</span> “${esc(next.n)}”: ${next.val}/${next.goal}`:'Hai tutte le medaglie!'}</div><div class="bar sm"><i style="width:${next?Math.round(next.val/next.goal*100):100}%"></i></div></div>${ic('chevron_right')}</a>`}

function timeline(L){const by={};L.forEach(e=>(by[e.time]=by[e.time]||[]).push(e));const T=Object.keys(by).sort((a,b)=>((toMin(a)+1440-300)%1440)-((toMin(b)+1440-300)%1440));
 return `<div class="tline">${T.map(t=>`<div class="tslot"><div class="tt"><b>${t}</b></div><div class="tev">${by[t].map(rowCard).join('')}</div></div>`).join('')}</div>`}
function lastSeats(L){return L.filter(e=>e.last||soldOut(e)).slice(0,6)}
function zonesRail(){const z={};UP().filter(e=>!isOff(e)).forEach(e=>{z[e.zone]=(z[e.zone]||0)+1});const Z=Object.entries(z).sort((a,b)=>b[1]-a[1]).slice(0,8);if(!Z.length)return '';
 return `<section class="sec"><div class="sechd"><h2>Quartieri</h2><span class="xs mut b">Dove si esce</span></div><div class="car zones">${Z.map(([n,c],i)=>`<button class="zone z${i%6}" data-act="zone" data-z="${esc(n)}"><b data-notr>${esc(n)}</b><small>${c===1?'1 evento':c+' eventi'}</small>${ic('arrow_outward')}</button>`).join('')}</div></section>`}

// risultati: con una ricerca o un filtro attivo, un elenco unico; altrimenti le sezioni curate
const _resEsplora=resEsplora;resEsplora=function(){const L=filt();const active=S.q.trim()||S.mood||S.cat!=='tutti'||S.when!=='tutti'||fcount();
 if(!L.length)return _resEsplora();
 if(active)return `<section class="sec"><div class="sechd"><h2>${L.length===1?'1 risultato':L.length+' risultati'}</h2><button class="link" data-act="reset">Azzera${ic('close')}</button></div><div class="lst">${L.map(rowCard).join('')}</div></section>`;
 const tonight=L.filter(e=>e.off===0),week=L.filter(e=>e.off!==0),fr=L.filter(e=>friendsAt(e).length),last=lastSeats(L);
 return (tonight.length?`<section class="sec"><div class="sechd"><h2 class="row"><span class="livedot"></span>Stasera in città</h2><a class="link" href="#mappa">Mappa${ic('map')}</a></div>${timeline(tonight)}</section>`:'')+
  (fr.length?`<section class="sec"><div class="sechd"><h2>I tuoi amici ci vanno</h2><a class="link" href="#amici">Amici${ic('arrow_forward')}</a></div><div class="car">${fr.map(e=>`<a class="frcard" href="#evento-${e.id}"><span class="fri">${pic(e)}</span><span class="frb">${fdots(friendsAt(e).slice(0,4),26)}<b>${esc(e.t)}</b><small>${friendsAt(e).map(f=>f.n.split(' ')[0]).slice(0,2).join(', ')}${friendsAt(e).length>2?` +${friendsAt(e).length-2}`:''} · ${e.off===0?e.time:e.day}</small></span></a>`).join('')}</div></section>`:'')+
  (week.length?`<section class="sec"><div class="sechd"><h2>In evidenza questa settimana</h2><a class="link" href="#calendario">Calendario${ic('arrow_forward')}</a></div><div class="car">${week.map(featCard).join('')}</div></section>`:'')+
  (last.length?`<section class="sec"><div class="sechd"><h2 class="row">${ic('local_fire_department','fill')}Ultimi posti</h2></div><div class="lst">${last.map(e=>`<a class="li hot" href="#evento-${e.id}">${pic(e)}<div class="tx"><div class="k">${e.day} • ${e.time}</div><b>${esc(e.t)}</b><div class="seatbar"><i style="width:${soldOut(e)?100:88}%"></i></div><div class="meta">${soldOut(e)?'Esaurito: lista d\'attesa e rivendita':'Quasi esaurito'}</div></div><span class="price ${e.price?'':'free'}">${pr(e.price)}</span></a>`).join('')}</div></section>`:'')};

vEsplora=function(){return header('Esplora')+xHero()+`<div class="wrap">
 <div class="chips" style="margin-top:14px" role="group" aria-label="Quando">${WHEN.map(([k,l])=>`<button class="chip g dk ${S.when===k?'on':''}" data-act="when" data-k="${k}" aria-pressed="${S.when===k}">${l}</button>`).join('')}</div>
 ${catRow()}${fchips()}
 ${moodGrid()}
 ${gameNudge()}
 ${perTe()}
 <div id="res">${resEsplora()}</div>
 ${zonesRail()}
 <section class="sec"><div class="sechd"><h2>Luoghi da scoprire</h2><a class="link" href="#luoghi">Tutti${ic('arrow_forward')}</a></div><div class="car">${VEN.filter(v=>vEvents(v).some(e=>!e.past)).map(venueCard).join('')}</div></section>
 <div class="hero sec"><img src="img/logo.jpg" alt="Logo City Pulse"><div><b>Vivi il battito della tua città.</b><p>Concerti, spettacoli, feste, sagre, cultura e movida: tutta Palermo in tasca.</p><a class="btn gold sm" href="#gusti" style="margin-top:10px">${ic('tune')}Personalizza feed</a></div></div>
 <p class="xs mut" style="text-align:center;margin-top:18px">Una produzione <b>JH STUDIOS</b>${window.CPB?.enabled?'':' · Eventi dimostrativi'}</p></div>`+nav('esplora')};

const AE={
 mood(el){const k=el.dataset.k||null;S.mood=S.mood===k?null:k;rr();if(S.mood)setTimeout(()=>document.getElementById('res')?.scrollIntoView({behavior:'smooth',block:'start'}),60)},
 zone(el){S.q=el.dataset.z;S.mood=null;rr();setTimeout(()=>document.getElementById('res')?.scrollIntoView({behavior:'smooth',block:'start'}),60)}
};
// "Azzera" toglie anche l'umore
document.addEventListener('click',ev=>{if(ev.target.closest('[data-act=reset]'))S.mood=null},true);
// pallini del carosello in primo piano
document.addEventListener('scroll',ev=>{const r=ev.target;if(!(r instanceof Element)||!r.classList.contains('spotrail'))return;const w=r.firstElementChild?.offsetWidth||1;const i=Math.round(r.scrollLeft/(w+12));r.parentElement.querySelectorAll('.spdots i').forEach((d,j)=>d.classList.toggle('on',j===i))},true);

/* ---- traduzioni ---- */
Object.assign(D,{"Buonanotte":"Good night","Buongiorno":"Good morning","Buon pomeriggio":"Good afternoon","Buonasera":"Good evening","Stasera a Palermo":"Tonight in Palermo","Cosa succede a Palermo":"What's on in Palermo","In primo piano":"Spotlight","Annullato":"Cancelled","In corso":"Happening now","Stasera":"Tonight","Di tendenza":"Trending","Da non perdere":"Don't miss","★ In evidenza":"★ Featured","Che serata vuoi?":"What kind of night?","Togli":"Clear","Ballare":"Dance","Ridere":"Laugh","Cultura":"Culture","Mangiare":"Eat","All'aperto":"Outdoors","Gratis":"Free","Ti manca poco per":"You're close to","Hai tutte le medaglie!":"You have every medal!","Quartieri":"Neighbourhoods","Dove si esce":"Where people go out","Stasera in città":"Tonight in town","Mappa":"Map","I tuoi amici ci vanno":"Your friends are going","In evidenza questa settimana":"Featured this week","Calendario":"Calendar","Ultimi posti":"Last tickets","Quasi esaurito":"Almost sold out","Esaurito: lista d'attesa e rivendita":"Sold out: waiting list and resale","Azzera":"Reset","1 risultato":"1 result","1 evento":"1 event"});
RX.push(...[["^Tra (\\d+) h (\\d+) min$","In $1 h $2 min"],["^Tra (\\d+) min$","In $1 min"],["^(\\d[\\d.]*) persone ci vanno$","$1 people going"],["^(\\d+) ci vanno$","$1 going"],["^(\\d+) eventi$","$1 events"],["^(\\d+) risultati$","$1 results"]].map(([r,f])=>[new RegExp(r),f]));
