// City Pulse · Una produzione JH STUDIOS
// Modulo caricato in ordine da index.html: le dichiarazioni sono condivise tra i file (script classici).
/* ---------- quartieri: pagina con eventi, luoghi e una galleria di foto caricate dalla gente ---------- */

const ZINFO={
 'Kalsa':['Antico quartiere arabo affacciato sul mare: piazze, palazzi nobiliari e serate all\'aperto.','piazza'],
 'Vucciria':['Lo storico mercato che di sera diventa uno dei cuori della movida palermitana.','mercato'],
 'La Cala':['Il porticciolo antico: passeggiate sul mare, barche e locali con vista.','porto'],
 'Ballarò':['Il mercato più antico della città: colori, voci e street food.','mercato'],
 'Zisa':['Il quartiere del castello normanno e dei Cantieri Culturali, tra arte e festival.','zisa'],
 'Mondello':['La spiaggia dei palermitani, tra mare, lungomare e serate d\'estate.','mare'],
 'Politeama':['Il salotto della città: teatri, vie dello shopping e grandi piazze.','teatro'],
 'Libertà':['Viale elegante tra ville liberty, giardini e teatri all\'aperto.','piazza'],
 'Cassaro':['L\'antica via principale, tra chiese barocche, palazzi e musei.','teatro'],
 'Centro Storico':['Quattro Canti, teatri e vicoli: il cuore storico di Palermo.','teatro'],
 'Foro Italico':['Il lungomare verde per correre, passeggiare e fare festa all\'aperto.','porto']};
function allZones(){const s=new Set([...EV.filter(e=>!e.draft).map(e=>e.zone),...VEN.map(v=>v.zone)].filter(Boolean));return [...s].sort((a,b)=>a.localeCompare(b,'it'))}
const zoneBySlug=z=>allZones().find(n=>slug(n)===z);
const zoneKind=n=>ZINFO[n]?.[1]||VEN.find(v=>v.zone===n)?.k||'piazza';

/* ---- foto: demo nel browser (illustrazioni di esempio + le tue), sostituita dal backend in produzione ---- */
const ZP_SEED={kalsa:[['Giulia R.','Tramonto in piazza Magione',23],['Salvo M.','Musica sotto le mura',11]],vucciria:[['Martina L.','Sabato sera in piazza Garraffello',31],['Totò P.','',8]],'la-cala':[['Chiara D.','Barche al porticciolo',19]],ballaro:[['Andrea F.','Arancine appena fritte',27]],zisa:[['Giulia R.','Festival ai Cantieri',14]],mondello:[['Salvo M.','Ultimo bagno di stagione',40]],'foro-italico':[['Martina L.','',6]]};
Object.assign(S,{zp:store.get('zp',[]),zpLikes:new Set(store.get('zplikes',[])),zpSort:'new',zpSel:[]});
const saveZP=()=>{try{store.set('zp',S.zp);store.set('zplikes',[...S.zpLikes])}catch(e){toast(T_('Memoria del browser piena: elimina qualche foto','Browser storage full: delete some photos'),'error')}};
const ZP={
 list(z){const seed=(ZP_SEED[z]||[]).map(([a,c,l],i)=>({id:`s-${z}-${i}`,zone:z,author:a,caption:c,likes:l+(S.zpLikes.has(`s-${z}-${i}`)?1:0),liked:S.zpLikes.has(`s-${z}-${i}`),mine:false,demo:true,at:Date.now()-(i+2)*864e5*3,seed:hash(z)+i*7}));
  const mine=S.zp.filter(p=>p.zone===z).map(p=>({...p,likes:(p.likes||0)+(S.zpLikes.has(p.id)?1:0),liked:S.zpLikes.has(p.id),mine:true}));
  return [...mine,...seed].filter(p=>!S.hidden?.has('ph:'+p.id))},
 counts(){const c={};allZones().forEach(n=>{c[slug(n)]=ZP.list(slug(n)).length});return c},
 cover(z){const l=ZP.list(z).filter(p=>p.url).sort((a,b)=>b.likes-a.likes);return l[0]?.url||null},
 async upload(z,files,caption){const out=[];for(const f of files){const img=await shrink(f,900,.72);out.push({id:'u'+Date.now()+Math.random().toString(36).slice(2,6),zone:z,url:img.url,w:img.w,h:img.h,caption,author:DQ.account().name,at:Date.now(),likes:0})}
  S.zp.unshift(...out);if(S.zp.length>24)S.zp=S.zp.slice(0,24);saveZP();return out.length},
 like(p,on){on?S.zpLikes.add(p.id):S.zpLikes.delete(p.id);saveZP();return Promise.resolve()},
 remove(p){S.zp=S.zp.filter(x=>x.id!==p.id);saveZP();return Promise.resolve()},
 mineCount:()=>S.zp.length,
 load:()=>{}
};
const myPhotoCount=()=>ZP.mineCount();

// riduce e ricomprime l'immagine nel browser: file più leggeri e niente dati nascosti (come la posizione GPS)
async function shrink(file,max,q){if(!/^image\//.test(file.type))throw new Error(T_('Puoi caricare solo immagini','Images only'));if(file.size>15e6)throw new Error(T_('Foto troppo grande (massimo 15 MB)','Photo too large (max 15 MB)'));
 let bmp;try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){bmp=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ko(new Error(T_('Formato non supportato','Unsupported format')));i.src=URL.createObjectURL(file)})}
 const k=Math.min(1,max/Math.max(bmp.width,bmp.height));const w=Math.round(bmp.width*k),h=Math.round(bmp.height*k);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bmp,0,0,w,h);
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q));return{url:c.toDataURL('image/jpeg',q),blob,w,h}}

/* ---- viste ---- */
const zAgo=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<=0?'Oggi':d===1?'Ieri':d<30?`${d} giorni fa`:new Date(t).toLocaleDateString(LANG==='en'?'en-GB':'it-IT',{day:'numeric',month:'short'})};
const zThumb=p=>p.url?`<img src="${esc(p.url)}" alt="${esc(p.caption||'Foto del quartiere')}" loading="lazy">`:scene(zoneKind(zoneBySlug(p.zone)||''),{night:p.seed%2===0,seed:p.seed});
function zoneTile(n,c){const z=slug(n);const cov=ZP.cover(z);const ev=UP().filter(e=>e.zone===n&&!isOff(e)).length;
 return `<a class="ztile" href="#quartiere-${z}"><span class="zimg">${cov?`<img src="${esc(cov)}" alt="" loading="lazy">`:scene(zoneKind(n),{night:true,seed:hash(z)})}</span><span class="zov"></span><span class="zt"><b data-notr>${esc(n)}</b><small>${ev===1?'1 evento':ev+' eventi'} · ${c===1?'1 foto':(c||0)+' foto'}</small></span></a>`}
function vQuartieri(){ZP.load();const c=ZP.counts();const Z=allZones().sort((a,b)=>(UP().filter(e=>e.zone===b).length-UP().filter(e=>e.zone===a).length)||a.localeCompare(b));
 return sub('Quartieri','esplora')+`<div class="wrap"><p class="mut" style="margin:14px 0 0">Ogni quartiere ha la sua anima. Scopri cosa succede e guarda le foto scattate da chi ci vive e ci esce.</p><div class="zgrid sec">${Z.map(n=>zoneTile(n,c[slug(n)])).join('')}</div></div>`+nav('esplora')}
function vQuartiere(z){const n=zoneBySlug(z);if(!n)return sub('Quartiere','quartieri')+`<div class="wrap"><div class="empty card sec">${ic('location_off')}<b>Quartiere non trovato</b><a class="btn sm" href="#quartieri">Tutti i quartieri</a></div></div>`+nav('esplora');
 ZP.load(z);const P=ZP.list(z).sort((a,b)=>S.zpSort==='top'?b.likes-a.likes:b.at-a.at);const evs=UP().filter(e=>e.zone===n&&!isOff(e));const vens=VEN.filter(v=>v.zone===n);const cov=ZP.cover(z);
 return sub(n,'quartieri')+`<div class="vhero ill zhero">${cov?`<img src="${esc(cov)}" alt="">`:scene(zoneKind(n),{night:true,seed:hash(z)})}<div class="cap"><div class="xs b" style="color:#FFC107">QUARTIERE</div><h1 data-notr>${esc(n)}</h1><div class="sm">${evs.length===1?'1 evento':evs.length+' eventi'} · ${P.length===1?'1 foto':P.length+' foto'}</div></div></div>
 <div class="wrap">${ZINFO[n]?`<p style="margin:14px 0 0">${ZINFO[n][0]}</p>`:''}
 <section class="sec"><div class="sechd"><h2 class="row">${ic('photo_library','fill')}Le foto della gente</h2><span class="xs mut b">${P.length}</span></div>
  <button class="btn w zadd" data-act="zpadd" data-z="${z}">${ic('add_a_photo')}Aggiungi le tue foto</button>
  ${P.length>1?`<div class="tabs" style="margin-top:12px" role="tablist"><button role="tab" aria-selected="${S.zpSort!=='top'}" class="${S.zpSort!=='top'?'on':''}" data-act="zpsort" data-k="new">Più recenti</button><button role="tab" aria-selected="${S.zpSort==='top'}" class="${S.zpSort==='top'?'on':''}" data-act="zpsort" data-k="top">Più amate</button></div>`:''}
  ${P.length?`<div class="zgal">${P.map((p,i)=>`<button class="zph ${i===0&&P.length>4?'big':''}" data-act="zpopen" data-z="${z}" data-id="${esc(p.id)}" aria-label="${esc(p.caption||'Foto')}, ${esc(p.author)}">${zThumb(p)}<span class="zlk">${ic('favorite',p.liked?'fill':'')}${p.likes}</span></button>`).join('')}</div>`
  :`<div class="empty card" style="margin-top:12px">${ic('photo_camera')}<b>Ancora nessuna foto</b><p class="sm">Sii il primo a far vedere com'è ${esc(n)}.</p></div>`}
  ${P.some(p=>p.demo)?'<p class="xs mut" style="margin-top:8px">Le foto senza immagine reale sono illustrazioni di esempio.</p>':''}</section>
 ${evs.length?`<section class="sec"><div class="sechd"><h2>Eventi nel quartiere</h2></div><div class="lst">${evs.map(rowCard).join('')}</div></section>`:''}
 ${vens.length?`<section class="sec"><div class="sechd"><h2>Luoghi</h2></div><div class="car">${vens.map(venueCard).join('')}</div></section>`:''}
 <section class="sec"><div class="sechd"><h2>Altri quartieri</h2><a class="link" href="#quartieri">Tutti${ic('arrow_forward')}</a></div><div class="car">${allZones().filter(x=>x!==n).slice(0,6).map(x=>zoneTile(x,ZP.counts()[slug(x)])).join('')}</div></section></div>`+nav('esplora')}

/* ---- caricamento e foto a schermo intero ---- */
function zpAddSheet(z){const n=zoneBySlug(z);S.zpSel=[];
 sheet(`<div class="grab"></div><h2>Foto di ${esc(n)}</h2><p class="mut sm" style="margin:4px 0 12px">Fino a 6 foto alla volta. Le ridimensioniamo e togliamo i dati nascosti, come la posizione.</p>
 <form id="zpf" data-z="${z}"><label class="zpick" for="zp-in">${ic('add_photo_alternate')}<b>Scegli o scatta le foto</b><small>JPG, PNG o HEIC dal telefono</small><input id="zp-in" type="file" accept="image/*" multiple class="sr-only"></label>
 <div class="zprev" id="zp-prev" aria-live="polite"></div>
 <label class="lb" for="zp-c">Didascalia (facoltativa)</label><div class="input"><input id="zp-c" maxlength="140" placeholder="Es. Tramonto sul mare"></div>
 <label class="ck"><input type="checkbox" id="zp-ok" required><span>Le foto sono mie e non mostrano persone riconoscibili senza il loro permesso.</span></label>
 <div class="grid2" style="margin-top:14px"><button type="button" class="btn sec2" data-act="close">Annulla</button><button class="btn" type="submit" id="zp-go" disabled>${ic('cloud_upload')}Pubblica</button></div></form>`)}
function zpPreview(){const box=$('#zp-prev');if(!box)return;box.innerHTML=S.zpSel.map((f,i)=>`<span class="zpv"><img src="${URL.createObjectURL(f)}" alt=""><button type="button" data-act="zprm" data-i="${i}" aria-label="Togli questa foto">${ic('close')}</button></span>`).join('');const b=$('#zp-go');if(b){b.disabled=!S.zpSel.length;b.innerHTML=`${ic('cloud_upload')}${S.zpSel.length>1?`Pubblica ${S.zpSel.length} foto`:'Pubblica'}`}}
function zpView(z,id){const p=ZP.list(z).find(x=>String(x.id)===String(id));if(!p)return;
 sheet(`<div class="grab"></div><div class="zfull">${p.url?`<img src="${esc(p.url)}" alt="${esc(p.caption||'Foto del quartiere')}">`:zThumb(p)}</div>
 <div class="row" style="margin-top:12px"><span class="fav-i" style="background:#D00000;width:36px;height:36px;margin:0;font-size:12px">${ini(p.author||'?')}</span><div class="sp"><b data-notr>${esc(p.author||'')}</b><div class="xs mut">${zAgo(p.at)}${p.demo?' · illustrazione di esempio':''}</div></div>
 <button class="btn sm ${p.liked?'':'sec2'}" data-act="zplike" data-z="${z}" data-id="${esc(p.id)}" aria-pressed="${!!p.liked}" aria-label="Mi piace">${ic('favorite',p.liked?'fill':'')}${p.likes}</button></div>
 ${p.caption?`<p style="margin:10px 0 0" data-notr>${esc(p.caption)}</p>`:''}
 <div class="row" style="margin-top:14px;gap:8px">${p.mine?`<button class="btn out sm" style="color:var(--redtx)" data-act="zpdel" data-z="${z}" data-id="${esc(p.id)}">${ic('delete')}Elimina</button>`:`<button class="link sm" data-act="report" data-type="photo" data-target="${esc(p.id)}" data-label="${esc('Foto di '+(p.author||'')+' · '+(zoneBySlug(z)||''))}">${ic('flag')}Segnala</button>`}<span class="sp"></span><button class="btn sec2 sm" data-act="close">Chiudi</button></div>`)}

/* ---- rotte e azioni ---- */
XR.quartieri=vQuartieri;
const AZ={
 zpadd(el){if(!isIn()){authSheet('quartiere-'+el.dataset.z,'up');return}zpAddSheet(el.dataset.z)},
 zprm(el){S.zpSel.splice(+el.dataset.i,1);zpPreview()},
 zpsort(el){S.zpSort=el.dataset.k;rr()},
 zpopen(el){zpView(el.dataset.z,el.dataset.id)},
 zplike(el){if(!isIn()){authSheet('quartiere-'+el.dataset.z,'in');return}const p=ZP.list(el.dataset.z).find(x=>String(x.id)===el.dataset.id);if(!p)return;Promise.resolve(ZP.like(p,!p.liked)).then(()=>{zpView(el.dataset.z,el.dataset.id);rr()}).catch(err=>toast(err.message,'error'))},
 zpdel(el){const p=ZP.list(el.dataset.z).find(x=>String(x.id)===el.dataset.id);if(!p)return;Promise.resolve(ZP.remove(p)).then(()=>{closeSheet();toast(T_('Foto eliminata','Photo deleted'),'delete');rr()}).catch(err=>toast(err.message,'error'))}
};
document.addEventListener('change',ev=>{if(ev.target.id!=='zp-in')return;const f=[...ev.target.files].filter(x=>/^image\//.test(x.type));if(f.length<ev.target.files.length)toast(T_('Alcuni file non sono immagini','Some files are not images'),'error');S.zpSel=[...S.zpSel,...f].slice(0,6);ev.target.value='';zpPreview()});
function onZoneSubmit(f){if(f.id!=='zpf')return false;const z=f.dataset.z;if(!S.zpSel.length){toast(T_('Scegli almeno una foto','Pick at least one photo'),'error');return true}
 if(!$('#zp-ok').checked){toast(T_('Conferma che le foto sono tue','Confirm the photos are yours'),'error');return true}
 const b=$('#zp-go');b.disabled=true;b.innerHTML=`${ic('progress_activity')}${T_('Caricamento…','Uploading…')}`;
 Promise.resolve(ZP.upload(z,S.zpSel,$('#zp-c').value.trim())).then(n=>{closeSheet();S.zpSel=[];S.zpSort='new';toast(T_(n===1?'Foto pubblicata: grazie!':`${n} foto pubblicate: grazie!`,n===1?'Photo published: thank you!':`${n} photos published: thank you!`),'photo_library');rr()}).catch(err=>{b.disabled=false;zpPreview();toast(err.message,'error')});return true}

// in Esplora i quartieri aprono la loro pagina (con la copertina dalle foto più amate)
zonesRail=function(){const c=ZP.counts();const z={};UP().filter(e=>!isOff(e)).forEach(e=>{z[e.zone]=(z[e.zone]||0)+1});const Z=Object.entries(z).sort((a,b)=>b[1]-a[1]).slice(0,8);if(!Z.length)return '';
 return `<section class="sec"><div class="sechd"><h2>Quartieri</h2><a class="link" href="#quartieri">Tutti${ic('arrow_forward')}</a></div><div class="car zones">${Z.map(([n])=>zoneTile(n,c[slug(n)])).join('')}</div></section>`};

// il gioco: punti e una medaglia per chi carica foto
XP.photo=20;BADGES.push({id:'foto',ic:'photo_camera',n:'Fotografo di quartiere',d:'Pubblica 3 foto dei quartieri',goal:3,v:()=>myPhotoCount()});

/* ---- traduzioni ---- */
Object.assign(D,{"Quartieri":"Neighbourhoods","Quartiere":"Neighbourhood","QUARTIERE":"NEIGHBOURHOOD","Ogni quartiere ha la sua anima. Scopri cosa succede e guarda le foto scattate da chi ci vive e ci esce.":"Every neighbourhood has its own soul. See what's on and browse photos taken by the people who live and go out there.","Le foto della gente":"People's photos","Aggiungi le tue foto":"Add your photos","Più recenti":"Newest","Più amate":"Most loved","Ancora nessuna foto":"No photos yet","Le foto senza immagine reale sono illustrazioni di esempio.":"Photos without a real image are sample illustrations.","Eventi nel quartiere":"Events in the neighbourhood","Luoghi":"Places","Altri quartieri":"Other neighbourhoods","Tutti i quartieri":"All neighbourhoods","Quartiere non trovato":"Neighbourhood not found","Fino a 6 foto alla volta. Le ridimensioniamo e togliamo i dati nascosti, come la posizione.":"Up to 6 photos at a time. We resize them and strip hidden data such as location.","Scegli o scatta le foto":"Choose or take photos","JPG, PNG o HEIC dal telefono":"JPG, PNG or HEIC from your phone","Didascalia (facoltativa)":"Caption (optional)","Es. Tramonto sul mare":"E.g. Sunset by the sea","Le foto sono mie e non mostrano persone riconoscibili senza il loro permesso.":"These photos are mine and don't show recognisable people without their permission.","Pubblica":"Publish","Togli questa foto":"Remove this photo","Mi piace":"Like","Elimina":"Delete","Chiudi":"Close","Fotografo di quartiere":"Neighbourhood photographer","Pubblica 3 foto dei quartieri":"Publish 3 neighbourhood photos","Foto del quartiere":"Neighbourhood photo",
 "Antico quartiere arabo affacciato sul mare: piazze, palazzi nobiliari e serate all'aperto.":"The old Arab quarter by the sea: squares, noble palaces and evenings outdoors.","Lo storico mercato che di sera diventa uno dei cuori della movida palermitana.":"The historic market that turns into one of the hearts of Palermo's nightlife after dark.","Il porticciolo antico: passeggiate sul mare, barche e locali con vista.":"The old harbour: seaside walks, boats and bars with a view.","Il mercato più antico della città: colori, voci e street food.":"The city's oldest market: colours, voices and street food.","Il quartiere del castello normanno e dei Cantieri Culturali, tra arte e festival.":"Home of the Norman castle and the Cantieri Culturali, full of art and festivals.","La spiaggia dei palermitani, tra mare, lungomare e serate d'estate.":"Palermo's beach: sea, promenade and summer nights.","Il salotto della città: teatri, vie dello shopping e grandi piazze.":"The city's living room: theatres, shopping streets and grand squares.","Viale elegante tra ville liberty, giardini e teatri all'aperto.":"An elegant avenue of Art Nouveau villas, gardens and open-air theatres.","L'antica via principale, tra chiese barocche, palazzi e musei.":"The ancient main street, with Baroque churches, palaces and museums.","Quattro Canti, teatri e vicoli: il cuore storico di Palermo.":"Quattro Canti, theatres and alleys: Palermo's historic heart.","Il lungomare verde per correre, passeggiare e fare festa all'aperto.":"The green seafront for running, strolling and outdoor parties.","1 foto":"1 photo","illustrazione di esempio":"sample illustration"});
RX.push(...[["^(\\d+) foto$","$1 photos"],["^Foto di (.+)$","Photos of $1"],["^Pubblica (\\d+) foto$","Publish $1 photos"],["^Sii il primo a far vedere com'è (.+)\\.$","Be the first to show what $1 looks like."],["^(.+) di (.+)$",null]].filter(x=>x[1]).map(([r,f])=>[new RegExp(r),f]));
