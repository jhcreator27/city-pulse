// City Pulse · Una produzione JH STUDIOS
// Modulo caricato in ordine da index.html: le dichiarazioni sono condivise tra i file (script classici).
/* ---------- accesso e registrazione: email e password, conferma email, password dimenticata ---------- */

/* ---- stato demo: utenti salvati nel browser (in produzione: Supabase Auth) ---- */
Object.assign(S,{
 sess:store.get('sess',{name:'Marco Rossi',mail:'marco.rossi@example.com'}),
 users:store.get('users',[{name:'Marco Rossi',mail:'marco.rossi@example.com',pw:'Palermo2026',ok:true}]),
 resendAt:0,recovMail:null
});
const saveAuth=()=>{store.set('sess',S.sess);store.set('users',S.users)};
const isIn=()=>window.CPB?.enabled?!!CPB.user:!!S.sess;
const userOf=m=>S.users.find(u=>u.mail===String(m).trim().toLowerCase());

/* ---- regole della password ---- */
const PW_RULES=[['len','Almeno 8 caratteri',p=>p.length>=8],['let','Almeno una lettera',p=>/[a-zà-ú]/i.test(p)],['num','Almeno un numero',p=>/\d/.test(p)]];
const pwOk=p=>PW_RULES.every(r=>r[2](p));
function pwScore(p){if(!p)return 0;let s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\d/.test(p)&&/[^A-Za-z0-9]/.test(p))s++;if(/password|12345678|qwerty|palermo|cityp/i.test(p))s-=2;if(s<1&&pwOk(p))s=1;return Math.max(0,Math.min(s,4))}
const PW_LAB=['Troppo debole','Debole','Discreta','Buona','Ottima'];
function pwMeter(p){const s=pwScore(p);return `<div class="pwm" aria-hidden="true"><i class="${s>=1?'on s'+s:''}"></i><i class="${s>=2?'on s'+s:''}"></i><i class="${s>=3?'on s'+s:''}"></i><i class="${s>=4?'on s'+s:''}"></i></div>
 <ul class="pwr" id="au-rules" aria-live="polite">${PW_RULES.map(([k,l,f])=>`<li class="${f(p)?'ok':''}">${ic(f(p)?'check_circle':'radio_button_unchecked')}<span>${l}</span></li>`).join('')}<li class="lv">${p?`<span>Sicurezza: ${PW_LAB[s]}</span>`:''}</li></ul>`}
const pwField=(id,label,ac,val='')=>`<label class="lb" for="${id}">${label}</label><div class="input">${ic('lock')}<input id="${id}" type="password" autocomplete="${ac}" required minlength="8" value="${esc(val)}"><button type="button" class="pwshow" data-act="pwshow" data-for="${id}" aria-label="Mostra password" aria-pressed="false">${ic('visibility')}</button></div>`;

/* ---- messaggi di errore leggibili (servono anche al backend) ---- */
function authErr(m){m=String(m||'');
 if(/invalid login credentials|invalid_credentials/i.test(m))return{code:'cred',msg:T_('Email o password non corretti.','Wrong email or password.')};
 if(/email not confirmed/i.test(m))return{code:'unconfirmed',msg:T_('Devi ancora confermare la tua email.','You still need to confirm your email.')};
 if(/already registered|already been registered|user_already_exists|exists/i.test(m))return{code:'exists',msg:T_('Esiste già un account con questa email: accedi o recupera la password.','An account with this email already exists: log in or reset your password.')};
 if(/at least|weak|password should|weak_password/i.test(m))return{code:'weak',msg:T_('Password troppo debole: usa almeno 8 caratteri con lettere e numeri.','Password too weak: use at least 8 characters with letters and numbers.')};
 if(/same.*password|different from the old/i.test(m))return{code:'same',msg:T_('La nuova password deve essere diversa da quella attuale.','The new password must differ from the current one.')};
 const w=m.match(/after (\d+) seconds?/i);if(w)return{code:'wait',msg:T_(`Per sicurezza attendi ${w[1]} secondi e riprova.`,`For security, wait ${w[1]} seconds and try again.`)};
 if(/rate limit|too many/i.test(m))return{code:'rate',msg:T_('Troppi tentativi: riprova tra qualche minuto.','Too many attempts: try again in a few minutes.')};
 if(/expired|invalid.*(token|link|otp)|otp_expired/i.test(m))return{code:'expired',msg:T_('Il link è scaduto o è già stato usato: richiedine uno nuovo.','The link has expired or was already used: request a new one.')};
 if(/network|fetch/i.test(m))return{code:'net',msg:T_('Connessione assente: riprova.','No connection: try again.')};
 return{code:'other',msg:m}}
const authFail=m=>{const e=new Error(authErr(m).msg);e.code=authErr(m).code;return e};
const errOf=err=>err&&err.code?{code:err.code,msg:err.message}:authErr(err?.message);

/* ---- API: demo in locale, sostituita dal backend in produzione ---- */
const AUTH={
 current:()=>S.sess,
 hasPassword:()=>true,
 signIn(mail,pw){const u=userOf(mail);if(!u||u.pw!==pw)return Promise.reject(authFail('Invalid login credentials'));if(!u.ok)return Promise.reject(authFail('Email not confirmed'));
  S.sess={name:u.name,mail:u.mail};S.me.name=u.name;S.me.mail=u.mail;saveAuth();save2();return Promise.resolve()},
 signUp(name,mail,pw,mkt){mail=mail.trim().toLowerCase();if(userOf(mail))return Promise.reject(authFail('User already registered'));
  S.users.push({name,mail,pw,ok:false,mkt:!!mkt,terms:new Date().toISOString()});saveAuth();return Promise.resolve({confirm:true})},
 resend:()=>Promise.resolve(),
 forgot(mail){S.recovMail=mail.trim().toLowerCase();return Promise.resolve()},
 magic:()=>Promise.resolve(),
 oauth(p){S.sess={name:'Marco Rossi',mail:'marco.rossi@example.com'};saveAuth();closeSheet();toast(T_(`Demo: accesso con ${p==='google'?'Google':'Apple'}`,`Demo: signed in with ${p==='google'?'Google':'Apple'}`),'login');afterLogin();return Promise.resolve()},
 setNewPassword(pw){const u=userOf(S.recovMail||S.sess?.mail||'');if(u){u.pw=pw;u.ok=true;S.sess={name:u.name,mail:u.mail};saveAuth()}return Promise.resolve()},
 changePassword(cur,pw){const u=userOf(S.sess?.mail||'');if(!u||u.pw!==cur)return Promise.reject(new Error(T_('La password attuale non è corretta.','Your current password is wrong.')));if(cur===pw)return Promise.reject(authFail('different from the old'));u.pw=pw;saveAuth();return Promise.resolve()},
 signOut(){S.sess=null;saveAuth();return Promise.resolve()},
 // solo demo: simula il clic sul link ricevuto via email
 demoConfirm(mail){const u=userOf(mail);if(u){u.ok=true;S.sess={name:u.name,mail:u.mail};S.me.name=u.name;S.me.mail=u.mail;saveAuth();save2()}}
};

/* ---- schermate ---- */
let AU_TAB='in',AU_DRAFT={};
function authSheet(next,tab){try{if(next!==undefined)sessionStorage.setItem('cp_after_login',next||location.hash.slice(1))}catch(e){}
 AU_TAB=tab||AU_TAB||'in';drawAuth()}
function drawAuth(){const up=AU_TAB==='up';const d=AU_DRAFT;
 sheet(`<div class="grab"></div><div class="auhd"><img src="img/logo-sm.jpg" alt="" width="44" height="44"><div><h2>${up?'Crea il tuo account':'Bentornato in City Pulse'}</h2><p class="mut sm" style="margin:2px 0 0">${up?'Biglietti, eventi salvati e amici sempre con te.':'Accedi per i tuoi biglietti e i tuoi eventi.'}</p></div></div>
 <div class="tabs autabs" role="tablist"><button role="tab" aria-selected="${!up}" class="${up?'':'on'}" data-act="autab" data-k="in">Accedi</button><button role="tab" aria-selected="${up}" class="${up?'on':''}" data-act="autab" data-k="up">Registrati</button></div>
 ${up?`<form id="au-up" novalidate>
  <label class="lb" for="au-n">Nome e cognome</label><div class="input">${ic('person')}<input id="au-n" autocomplete="name" required maxlength="80" value="${esc(d.name||'')}"></div>
  <label class="lb" for="au-m">Email</label><div class="input">${ic('mail')}<input id="au-m" type="email" autocomplete="email" inputmode="email" required value="${esc(d.mail||'')}" placeholder="nome@email.it"></div>
  ${pwField('au-pw1','Password','new-password',d.pw||'')}${pwMeter(d.pw||'')}
  <label class="ck"><input type="checkbox" id="au-t" required ${d.terms?'checked':''}><span>Accetto i Termini di servizio e ho letto l'Informativa privacy di City Pulse.</span></label>
  <label class="ck"><input type="checkbox" id="au-k" ${d.mkt?'checked':''}><span>Voglio ricevere i consigli della settimana sugli eventi a Palermo (facoltativo).</span></label>
  <button class="btn w" type="submit" style="margin-top:14px">${ic('person_add')}Crea account</button></form>`
 :`<form id="au-in" novalidate>
  <label class="lb" for="au-m">Email</label><div class="input">${ic('mail')}<input id="au-m" type="email" autocomplete="username" inputmode="email" required value="${esc(d.mail||'')}" placeholder="nome@email.it"></div>
  ${pwField('au-pw','Password','current-password')}
  <div class="row" style="justify-content:flex-end;margin-top:6px"><button type="button" class="link sm" data-act="auforgot">Password dimenticata?</button></div>
  <button class="btn w" type="submit" style="margin-top:8px">${ic('login')}Accedi</button></form>`}
 <div class="ausep"><span>oppure</span></div>
 <div class="grid2"><button class="btn sec2" data-act="oauth" data-p="google"><span class="gl" aria-hidden="true">G</span>Google</button><button class="btn sec2" data-act="oauth" data-p="apple">${ic('phone_iphone')}Apple</button></div>
 ${up?'':`<button class="link sm w" style="margin-top:10px" data-act="aumagic">${ic('mark_email_unread')}Ricevi un link di accesso via email</button>`}
 ${window.CPB?.enabled?'':`<p class="xs mut" style="margin-top:12px;text-align:center">Demo: accedi con <b>marco.rossi@example.com</b> e password <b>Palermo2026</b>, oppure crea un account.</p>`}`);
 setTimeout(()=>$('#au-'+(up?'n':'m'))?.focus(),60)}
function checkMailSheet(mail,kind){const T={confirm:['Conferma la tua email','Ti abbiamo inviato un link a','Aprilo per attivare l\'account. Se non lo trovi, controlla nello spam o nelle promozioni.'],reset:['Controlla la tua email','Se esiste un account con','riceverai un link per scegliere una nuova password. Il link vale 1 ora.'],magic:['Controlla la tua email','Ti abbiamo inviato un link di accesso a','Aprilo da questo dispositivo per entrare.']}[kind];
 sheet(`<div class="grab"></div><div style="text-align:center"><div class="giftic" style="background:var(--red);color:#fff">${ic('mark_email_unread','fill')}</div><h2 style="margin-top:12px">${T[0]}</h2>
 <p class="sm" style="margin:8px 0 0"><span>${T[1]}</span> <b data-notr>${esc(mail)}</b>${kind==='reset'?',':''}</p><p class="sm mut" style="margin:6px 0 0">${T[2]}</p></div>
 ${kind==='confirm'?`<button class="btn sec2 w" style="margin-top:16px" data-act="auresend" data-m="${esc(mail)}">${ic('forward_to_inbox')}Invia di nuovo l'email</button>`:''}
 <button class="btn out w" style="margin-top:10px" data-act="${kind==='confirm'?'auchange':'aubackin'}">${kind==='confirm'?'Ho sbagliato email':'Torna all\'accesso'}</button>
 ${window.CPB?.enabled?'':`<button class="btn w" style="margin-top:10px" data-act="${kind==='reset'?'audemoreset':'audemoconf'}" data-m="${esc(mail)}">${ic('science')}Demo: apri il link ricevuto</button>`}`)}
function forgotSheet(mail){sheet(`<div class="grab"></div><h2>Password dimenticata</h2><p class="mut sm" style="margin:4px 0 12px">Scrivi l'email del tuo account: ti mandiamo un link per sceglierne una nuova.</p>
 <form id="au-fg"><label class="lb" for="au-fm">Email</label><div class="input">${ic('mail')}<input id="au-fm" type="email" autocomplete="email" required value="${esc(mail||'')}"></div>
 <div class="grid2" style="margin-top:14px"><button type="button" class="btn sec2" data-act="aubackin">Indietro</button><button class="btn" type="submit">${ic('send')}Invia link</button></div></form>`);setTimeout(()=>$('#au-fm')?.focus(),60)}
function newPwSheet(){sheet(`<div class="grab"></div><h2>Scegli una nuova password</h2><p class="mut sm" style="margin:4px 0 12px">Da ora userai questa per entrare. Le altre sessioni aperte verranno chiuse.</p>
 <form id="au-np">${pwField('au-pw1','Nuova password','new-password')}${pwMeter('')}<button class="btn w" type="submit" style="margin-top:14px">${ic('lock_reset')}Salva la password</button></form>`);setTimeout(()=>$('#au-pw1')?.focus(),60)}
function changePwSheet(){const has=AUTH.hasPassword();sheet(`<div class="grab"></div><h2>${has?'Cambia password':'Imposta una password'}</h2><p class="mut sm" style="margin:4px 0 12px">${has?'Per sicurezza ti chiediamo prima quella attuale.':'Hai sempre usato Google, Apple o il link via email: con una password puoi entrare anche senza.'}</p>
 <form id="au-cp">${has?pwField('au-cur','Password attuale','current-password'):''}${pwField('au-pw1','Nuova password','new-password')}${pwMeter('')}
 <div class="grid2" style="margin-top:14px"><button type="button" class="btn sec2" data-act="close">Annulla</button><button class="btn" type="submit">${ic('save')}Salva</button></div></form>`)}
function vEntra(title){return header(title||'Profilo utente')+`<div class="wrap"><section class="card pad sec" style="text-align:center"><img src="img/logo.jpg" alt="City Pulse" width="96" height="96" style="border-radius:22px"><h2 style="margin:12px 0 4px">Entra in City Pulse</h2><p class="mut sm" style="margin:0 0 14px">Con un account compri i biglietti, salvi gli eventi, segui artisti e amici.</p>
 <button class="btn w" data-act="auopen" data-k="up">${ic('person_add')}Crea un account</button><button class="btn sec2 w" style="margin-top:10px" data-act="auopen" data-k="in">${ic('login')}Ho già un account</button></section>
 <section class="card pad sec sm"><div class="set">${ic('confirmation_number')}<div class="sp"><b>I tuoi biglietti</b><small>Sempre nel telefono, anche senza rete</small></div></div><div class="set">${ic('notifications_active')}<div class="sp"><b>Avvisi su misura</b><small>Nuove date dei tuoi artisti e dei tuoi luoghi</small></div></div><div class="set">${ic('group')}<div class="sp"><b>Amici</b><small>Scopri dove vanno e organizzatevi</small></div></div></section></div>`+nav('profilo')}
function afterLogin(){AU_DRAFT={};let next=null;try{next=sessionStorage.getItem('cp_after_login');sessionStorage.removeItem('cp_after_login')}catch(e){}
 if(next&&next!==location.hash.slice(1))location.hash=next;else rr()}

// in demo, profilo e biglietti chiedono di entrare quando si è usciti
const _vProfilo=vProfilo;vProfilo=function(){return !window.CPB?.enabled&&!S.sess?vEntra():_vProfilo()};
const _vBiglietti=vBiglietti;vBiglietti=function(){return !window.CPB?.enabled&&!S.sess?vEntra('I miei biglietti'):_vBiglietti()};
const _vAccount=vAccount;vAccount=function(){return !window.CPB?.enabled&&!S.sess?vEntra():_vAccount().replace('<div class="set"><div class="sp"><b>Fatti trovare dagli amici</b>',`<span class="lb">Password</span><div class="set" style="padding-top:4px">${ic('password')}<div class="sp"><b>${AUTH.hasPassword()?'••••••••':'Nessuna password'}</b><small>${AUTH.hasPassword()?'Usala con la tua email per entrare':'Entri con Google, Apple o link via email'}</small></div><button type="button" class="btn sm sec2" data-act="aupw">${AUTH.hasPassword()?'Cambia':'Imposta'}</button></div><div class="set"><div class="sp"><b>Fatti trovare dagli amici</b>`)};

XR.account=vAccount;   // la rotta usa la versione con la riga della password

/* ---- azioni ---- */
const AU={
 login(){authSheet(undefined,'in')},
 auopen(el){authSheet(location.hash.slice(1)||'profilo',el.dataset.k)},
 autab(el){const f=$('#au-in,#au-up');if(f){AU_DRAFT.mail=$('#au-m')?.value||AU_DRAFT.mail;if($('#au-n'))AU_DRAFT.name=$('#au-n').value}AU_TAB=el.dataset.k;drawAuth()},
 pwshow(el){const i=document.getElementById(el.dataset.for);if(!i)return;const on=i.type==='password';i.type=on?'text':'password';el.setAttribute('aria-pressed',on);el.setAttribute('aria-label',on?'Nascondi password':'Mostra password');el.innerHTML=ic(on?'visibility_off':'visibility');i.focus()},
 auforgot(){forgotSheet($('#au-m')?.value||AU_DRAFT.mail)},
 aubackin(){AU_TAB='in';drawAuth()},
 auchange(){AU_TAB='up';drawAuth()},
 aumagic(){const m=$('#au-m')?.value.trim();if(!/\S+@\S+\.\S+/.test(m||'')){toast(T_('Scrivi prima la tua email','Enter your email first'),'error');$('#au-m')?.focus();return}
  Promise.resolve(AUTH.magic(m)).then(()=>checkMailSheet(m,'magic')).catch(err=>toast(errOf(err).msg,'error'))},
 auresend(el){const left=Math.ceil((S.resendAt-Date.now())/1000);if(left>0){toast(T_(`Puoi inviarla di nuovo tra ${left} secondi`,`You can resend in ${left} seconds`),'schedule');return}
  Promise.resolve(AUTH.resend(el.dataset.m)).then(()=>{S.resendAt=Date.now()+60000;toast(T_('Email inviata di nuovo','Email sent again'),'forward_to_inbox')}).catch(err=>toast(errOf(err).msg,'error'))},
 audemoconf(el){AUTH.demoConfirm(el.dataset.m);closeSheet();toast(T_('Email confermata: benvenuto in City Pulse!','Email confirmed: welcome to City Pulse!'),'celebration');location.hash='gusti'},
 audemoreset(){newPwSheet()},
 aupw(){changePwSheet()},
 oauth(el){Promise.resolve(AUTH.oauth(el.dataset.p)).catch(err=>toast(errOf(err).msg,'error'))},
 logout(){Promise.resolve(AUTH.signOut()).then(()=>{toast(T_('Sei uscito. A presto in città!','Logged out. See you around town!'),'logout');location.hash='esplora';rr()})}
};
function onAuthSubmit(f){
 const mail=()=>($('#au-m')?.value||'').trim();
 const busy=on=>{const b=f.querySelector('[type=submit]');if(b){b.disabled=on;b.setAttribute('aria-busy',on)}};
 const fail=err=>{busy(false);const e=errOf(err);if(e.code==='unconfirmed'){checkMailSheet(mail(),'confirm');toast(e.msg,'mark_email_unread');return}toast(e.msg,'error')};
 if(f.id==='au-in'){const m=mail(),p=$('#au-pw').value;AU_DRAFT.mail=m;if(!/\S+@\S+\.\S+/.test(m)||!p){toast(T_('Inserisci email e password','Enter email and password'),'error');return true}
  busy(true);Promise.resolve(AUTH.signIn(m,p)).then(()=>{closeSheet();toast(T_(`Ciao ${(AUTH.current()?.name||'').split(' ')[0]}!`,`Hi ${(AUTH.current()?.name||'').split(' ')[0]}!`),'waving_hand');afterLogin()}).catch(fail);return true}
 if(f.id==='au-up'){const n=$('#au-n').value.trim(),m=mail(),p=$('#au-pw1').value;Object.assign(AU_DRAFT,{name:n,mail:m,pw:p,terms:$('#au-t').checked,mkt:$('#au-k').checked});
  if(n.length<2){toast(T_('Scrivi nome e cognome','Enter your full name'),'error');$('#au-n').focus();return true}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(m)){toast(T_('Email non valida','Invalid email'),'error');$('#au-m').focus();return true}
  if(!pwOk(p)){toast(T_('La password deve avere almeno 8 caratteri, con lettere e numeri','Password needs 8+ characters with letters and numbers'),'error');$('#au-pw1').focus();return true}
  if(!$('#au-t').checked){toast(T_('Per creare l\'account devi accettare i Termini','You must accept the Terms to sign up'),'error');return true}
  busy(true);Promise.resolve(AUTH.signUp(n,m,p,$('#au-k').checked)).then(r=>{AU_DRAFT={name:n,mail:m,pw:p,terms:true};S.resendAt=Date.now()+60000;if(r?.confirm===false){closeSheet();toast(T_('Account creato: benvenuto!','Account created: welcome!'),'celebration');location.hash='gusti'}else checkMailSheet(m,'confirm')}).catch(err=>{busy(false);const e=errOf(err);toast(e.msg,'error');if(e.code==='exists'){AU_TAB='in';drawAuth()}});return true}
 if(f.id==='au-fg'){const m=$('#au-fm').value.trim();if(!/\S+@\S+\.\S+/.test(m)){toast(T_('Email non valida','Invalid email'),'error');return true}
  busy(true);Promise.resolve(AUTH.forgot(m)).then(()=>checkMailSheet(m,'reset')).catch(fail);return true}
 if(f.id==='au-np'){const p=$('#au-pw1').value;if(!pwOk(p)){toast(T_('La password deve avere almeno 8 caratteri, con lettere e numeri','Password needs 8+ characters with letters and numbers'),'error');return true}
  busy(true);Promise.resolve(AUTH.setNewPassword(p)).then(()=>{closeSheet();toast(T_('Password aggiornata: sei dentro','Password updated: you\'re in'),'lock_reset');rr()}).catch(fail);return true}
 if(f.id==='au-cp'){const c=$('#au-cur')?.value||'',p=$('#au-pw1').value;if(!pwOk(p)){toast(T_('La password deve avere almeno 8 caratteri, con lettere e numeri','Password needs 8+ characters with letters and numbers'),'error');return true}
  busy(true);Promise.resolve(AUTH.changePassword(c,p)).then(()=>{closeSheet();toast(T_('Password cambiata','Password changed'),'lock');rr()}).catch(err=>{busy(false);toast(errOf(err).msg,'error')});return true}
 return false}
// barra della sicurezza e regole aggiornate mentre si scrive
document.addEventListener('input',ev=>{const t=ev.target;if(t.id!=='au-pw1')return;const r=document.getElementById('au-rules');if(!r)return;const w=document.createElement('div');w.innerHTML=pwMeter(t.value);r.previousElementSibling.replaceWith(w.firstElementChild);r.replaceWith(w.lastElementChild)});

/* ---- traduzioni ---- */
Object.assign(D,{"Crea il tuo account":"Create your account","Bentornato in City Pulse":"Welcome back to City Pulse","Biglietti, eventi salvati e amici sempre con te.":"Tickets, saved events and friends always with you.","Accedi per i tuoi biglietti e i tuoi eventi.":"Log in for your tickets and events.","Registrati":"Sign up","Password":"Password","Accetto i Termini di servizio e ho letto l'Informativa privacy di City Pulse.":"I accept the City Pulse Terms of Service and have read the Privacy Policy.","Voglio ricevere i consigli della settimana sugli eventi a Palermo (facoltativo).":"Send me the weekly picks of events in Palermo (optional).","Crea account":"Create account","Password dimenticata?":"Forgot password?","oppure":"or","Ricevi un link di accesso via email":"Get a login link by email","Almeno 8 caratteri":"At least 8 characters","Almeno una lettera":"At least one letter","Almeno un numero":"At least one number","Troppo debole":"Too weak","Debole":"Weak","Discreta":"Fair","Buona":"Good","Ottima":"Strong","Mostra password":"Show password","Nascondi password":"Hide password","Conferma la tua email":"Confirm your email","Ti abbiamo inviato un link a":"We sent a link to","Aprilo per attivare l'account. Se non lo trovi, controlla nello spam o nelle promozioni.":"Open it to activate your account. If you can't find it, check spam or promotions.","Controlla la tua email":"Check your email","Se esiste un account con":"If an account exists for","riceverai un link per scegliere una nuova password. Il link vale 1 ora.":"you'll get a link to choose a new password. The link is valid for 1 hour.","Ti abbiamo inviato un link di accesso a":"We sent a login link to","Aprilo da questo dispositivo per entrare.":"Open it on this device to log in.","Invia di nuovo l'email":"Send the email again","Ho sbagliato email":"I typed the wrong email","Torna all'accesso":"Back to login","Demo: apri il link ricevuto":"Demo: open the link you received","Password dimenticata":"Forgot password","Scrivi l'email del tuo account: ti mandiamo un link per sceglierne una nuova.":"Enter your account email: we'll send you a link to choose a new one.","Invia link":"Send link","Scegli una nuova password":"Choose a new password","Da ora userai questa per entrare. Le altre sessioni aperte verranno chiuse.":"You'll use this from now on. Other open sessions will be signed out.","Nuova password":"New password","Salva la password":"Save password","Cambia password":"Change password","Imposta una password":"Set a password","Per sicurezza ti chiediamo prima quella attuale.":"For security, enter your current one first.","Hai sempre usato Google, Apple o il link via email: con una password puoi entrare anche senza.":"You've always used Google, Apple or an email link: with a password you can log in without them.","Password attuale":"Current password","Entra in City Pulse":"Join City Pulse","Con un account compri i biglietti, salvi gli eventi, segui artisti e amici.":"With an account you buy tickets, save events, follow artists and friends.","Crea un account":"Create an account","Ho già un account":"I already have an account","I tuoi biglietti":"Your tickets","Sempre nel telefono, anche senza rete":"Always on your phone, even offline","Avvisi su misura":"Tailored alerts","Nuove date dei tuoi artisti e dei tuoi luoghi":"New dates from your artists and venues","Scopri dove vanno e organizzatevi":"See where they're going and make plans","Nessuna password":"No password","Usala con la tua email per entrare":"Use it with your email to log in","Entri con Google, Apple o link via email":"You log in with Google, Apple or an email link","Imposta":"Set","Accedi":"Log in","Demo: accedi con":"Demo: log in with","e password":"and password",", oppure crea un account.":", or create an account."});
RX.push([/^Sicurezza: (.+)$/,(m,a)=>"Strength: "+(D[a]||a)]);
