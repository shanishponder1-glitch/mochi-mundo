{
// ================= helpers =================
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MIN = 60e3, HOUR = 3600e3, DAY = 864e5, CUTOFF_H = 4;
const rnd = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const SPK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const MIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></svg>';
function toast(t){ const el=$("toast"); el.textContent=t; el.classList.add("on"); clearTimeout(toast.h); toast.h=setTimeout(()=>el.classList.remove("on"),2400); }
function dayStart(ts){ const d=new Date(ts - CUTOFF_H*HOUR); d.setHours(0,0,0,0); return d.getTime() + CUTOFF_H*HOUR; }
function dayAt(ts,n){ const d=new Date(dayStart(ts)); d.setDate(d.getDate()+n); return d.getTime(); }
function dayKey(ts){ const d=new Date(ts - CUTOFF_H*HOUR); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function norm(s){ return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zñ0-9 ]/g," ").replace(/\s+/g," ").trim(); }
function similarity(a,b){ const A=norm(a).split(" "), B=norm(b).split(" ");
  const dp=Array.from({length:A.length+1},(_,i)=>[i]); for(let j=1;j<=B.length;j++) dp[0][j]=j;
  for(let i=1;i<=A.length;i++) for(let j=1;j<=B.length;j++) dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+(A[i-1]===B[j-1]?0:1));
  return 1 - dp[A.length][B.length]/Math.max(A.length,B.length,1); }

// ================= state =================
const GKEY="mochi-mundo-v1";
let G = {coins:30, lang:"es", pets:{}, fridge:{}, own:[], placed:[], wear:{}, daily:{}, met:{}, last:Date.now(), u:0};
try{ const raw=localStorage.getItem(GKEY); if(raw) G={...G,...JSON.parse(raw)}; }catch(e){}
let L = LANGS[G.lang] || LANGS.es;
const SKEY = () => G.lang==="es" ? "che-hablemos-v1" : "che-hablemos-v1-"+G.lang;
let S;
function loadS(){ S={cards:{}, custom:{}, days:{}, settings:{newPerDay:10, autoplay:true, listenFirst:true, rate:1}};
  try{ const raw=localStorage.getItem(SKEY()); if(raw){ const o=JSON.parse(raw); S={...S,...o,settings:{...S.settings,...(o.settings||{})}}; } }catch(e){} }
loadS();
function saveS(){ try{ localStorage.setItem(SKEY(), JSON.stringify(S)); }catch(e){} }
let gTimer=null;
function saveG(){ G.u=Date.now(); try{ localStorage.setItem(GKEY, JSON.stringify(G)); }catch(e){} clearTimeout(gTimer); gTimer=setTimeout(()=>cloudWrite("lists/meta/game",G),1500); }
const pet = () => G.pets[G.lang];
const today = () => { const k=dayKey(Date.now()); return S.days[k]||(S.days[k]={n:0,nw:0,ok:0}); };
const gday = () => { const k=dayKey(Date.now()); if(G.daily.k!==k) G.daily={k, chat:0, stories:[], srsBonus:false, fish:0, ramen:0}; return G.daily; };

// ================= cloud =================
let db=null, uid=null; const chains={};
const use = n => (window.claude && window.claude.use) ? window.claude.use(n) : Promise.resolve(null);
const pre = () => G.lang==="es" ? "" : "lists/"+G.lang+"-";
function cloudWrite(path,obj){ if(!db||!uid) return; const full="data/users/"+uid+"/"+path;
  chains[full]=(chains[full]||Promise.resolve()).then(()=>db.doc(full).set(JSON.parse(JSON.stringify(obj)))).catch(e=>console.warn("db",e)); }
const docId = k => k.replace(/[^a-zA-Z0-9_-]/g, c => "_"+c.charCodeAt(0).toString(16));
function cardPath(k){ return G.lang==="es" ? docId(k) : "lists/"+G.lang+"-cards/"+docId(k); }
function putCard(k){ S.cards[k].u=Date.now(); saveS(); cloudWrite(cardPath(k), {...S.cards[k], k}); }
function putDay(key){ saveS(); cloudWrite("lists/"+(G.lang==="es"?"days":G.lang+"-days")+"/"+key, {...S.days[key], k:key}); }
function putCustom(id){ saveS(); cloudWrite("lists/"+(G.lang==="es"?"custom":G.lang+"-custom")+"/"+id, S.custom[id]); }
function putSettings(){ saveS(); cloudWrite("lists/meta/"+(G.lang==="es"?"settings":G.lang+"-settings"), {...S.settings, u:Date.now()}); }
async function initCloud(){
  try{
    const [d,u]=await Promise.all([use("db"), use("user")]); if(!d||!u) return;
    const id=await u.id(); if(!id) return; db=d; uid=id;
    const base="data/users/"+uid;
    const cardsCol = G.lang==="es" ? base : base+"/lists/"+G.lang+"-cards";
    const [cs,ds,cu,st,gm]=await Promise.all([
      db.collection(cardsCol).get(), db.collection(base+"/lists/"+(G.lang==="es"?"days":G.lang+"-days")).get(),
      db.collection(base+"/lists/"+(G.lang==="es"?"custom":G.lang+"-custom")).get(),
      db.doc(base+"/lists/meta/"+(G.lang==="es"?"settings":G.lang+"-settings")).get(), db.doc(base+"/lists/meta/game").get()]);
    const fromCache=[cs,ds,cu].some(s=>s.metadata&&s.metadata.fromCache);
    for(const s of cs.docs){ const v=s.data(); if(!v||!v.k) continue; const mine=S.cards[v.k]; if(!mine||(v.u||0)>(mine.u||0)){ const c={...v}; delete c.k; S.cards[v.k]=c; } }
    for(const s of ds.docs){ const v=s.data(); if(!v||!v.k) continue; const m=S.days[v.k]||{}; S.days[v.k]={n:Math.max(m.n||0,v.n||0),nw:Math.max(m.nw||0,v.nw||0),ok:Math.max(m.ok||0,v.ok||0)}; }
    for(const s of cu.docs){ const v=s.data(); if(v&&v.id&&!S.custom[v.id]) S.custom[v.id]={...v}; }
    if(st.exists){ const v={...st.data()}; delete v.u; S.settings={...S.settings,...v}; }
    if(gm.exists){ const v=gm.data(); if((v.u||0)>(G.u||0)){ G={...G,...JSON.parse(JSON.stringify(v))}; } }
    if(!fromCache){
      const ck=new Set(cs.docs.map(s=>s.data()&&s.data().k)); for(const k in S.cards) if(!ck.has(k)) cloudWrite(cardPath(k),{...S.cards[k],k});
      const uk=new Set(cu.docs.map(s=>s.data()&&s.data().id)); for(const k in S.custom) if(!uk.has(k)) putCustom(k);
      if(!gm.exists) cloudWrite("lists/meta/game",G);
    }
    saveS(); try{ localStorage.setItem(GKEY, JSON.stringify(G)); }catch(e){}
    phoneDaily(); questsTick(); renderHud(); if(!pet()) openCreator(true); else { decay(); enterRoom(room, true); }
  }catch(e){ console.warn("cloud",e); }
}

// ================= speech =================
let tts=null, dict=null, sample=null, langOk=null;
function initCaps(){
  use("tts").then(x=>{ tts=x; }).catch(()=>{});
  use("dictation").then(x=>{ dict=x; }).catch(()=>{});
  use("sample").then(x=>{ sample=x; }).catch(()=>{});
}
let voices=[];
function loadVoices(){ try{ voices=(speechSynthesis.getVoices()||[]).filter(v=>/^es/i.test(v.lang)); }catch(e){ voices=[]; } }
if("speechSynthesis" in window){ loadVoices(); try{ speechSynthesis.onvoiceschanged=loadVoices; }catch(e){} }
function rankVoice(v){ const l=v.lang.replace("_","-").toLowerCase(); return l==="es-ar"?0:/es-(uy|py|cl|ve|co)/.test(l)?1:/es-(us|419|mx)/.test(l)?2:l==="es-es"?4:3; }
function deviceVoice(){ const pick=S.settings.voice; if(pick&&pick!=="auto"&&pick!=="claude") return voices.find(v=>v.voiceURI===pick)||null;
  return voices.slice().sort((a,b)=>rankVoice(a)-rankVoice(b))[0]||null; }
function useClaudeVoice(){ const pick=S.settings.voice||"auto"; if(pick==="claude") return !!tts; if(pick!=="auto") return false; const d=deviceVoice(); return !!tts && !(d && rankVoice(d)<=2); }
const VP={pet:{v:"airy",p:1.6,r:1.05},mochiAbuela:{v:"rounded",p:.85,r:.9},chef:{v:"glassy",p:.8,r:1},tanuki:{v:"rounded",p:.6,r:.85},kitsune:{v:"airy",p:1.25,r:1.1},neko:{v:"glassy",p:1.4,r:1},rana:{v:"buttery",p:.95,r:1.15},usagi:{v:"airy",p:1.45,r:.95},panda:{v:"buttery",p:.7,r:.9},maki:{v:"glassy",p:.95,r:1.1},nigiri:{v:"rounded",p:1.15,r:.95},ramon:{v:"buttery",p:.65,r:.95},loc:{v:"glassy",p:1,r:1.05}};
let speakerCtx=null, WHO_CACHE=null;
function whoOf(svg){ if(!svg) return null; try{ if(pet()&&svg===petMini()) return "pet"; }catch(e){}
  if(!WHO_CACHE){ WHO_CACHE={}; for(const k in ART.NPCS) WHO_CACHE[ART.NPCS[k].draw()]=k; WHO_CACHE[EXTRA_IC.radio]="loc"; }
  return WHO_CACHE[svg]||null; }
async function say(text, opts={}){
  const who = opts.who!==undefined ? opts.who : speakerCtx; const vp=VP[who]||{};
  const rate = (opts.rate || S.settings.rate || 1)*(vp.r||1); langOk = langOk || L.tts;
  if(useClaudeVoice()){
    try{ await tts.speak(text,{language:langOk, rate, ...(vp.v?{voice:vp.v}:{})}); return; }
    catch(e){ const c=e&&e.code;
      if(c==="not_granted") tts=null;
      else if(langOk!==L.code && !["busy","rate_limited","viewer_stopped"].includes(c)){ langOk=L.code; try{ await tts.speak(text,{language:langOk,rate}); return; }catch(e2){} }
      else return; }
  }
  if("speechSynthesis" in window){
    return new Promise(res=>{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text);
      u.voice=deviceVoice();
      u.lang=u.voice?u.voice.lang:L.tts; u.rate=Math.min(2,rate); u.pitch=vp.p||1; u.onend=u.onerror=res; speechSynthesis.speak(u); setTimeout(res,8000); });
  }
}
const canSpeak = () => !!tts || ("speechSynthesis" in window);
function stopSpeak(){ try{ tts&&tts.stop(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} }
let dictTarget=null, srec=null;
const SRClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let srBlocked=false;
const canListen = () => !!dict || (!!SRClass && !srBlocked);
const KB_TIP="כאן אי אפשר להקליט מתוך האפליקציה. אפשר לדבר בכל זאת: לחצי על תיבת הכתיבה, ואז על המיקרופון במקלדת (Gboard), אחרי שמוסיפים לה ספרדית.";
function stopListen(){ try{ dict&&dict.stop(); }catch(e){} try{ srec&&srec.stop(); }catch(e){} }
function listenBrowser(onFinal,onPartial,onState){
  if(!SRClass){ toast("הדפדפן הזה לא מאפשר הקלטה. נסי בכרום או בטלפון, או כתבי."); onState?.("idle"); return false; }
  try{ const r=new SRClass(); srec=r; r.lang=L.tts||"es-AR"; r.interimResults=true; r.continuous=false; r.maxAlternatives=1;
    r.onresult=e=>{ let fin="", part=""; for(let i=e.resultIndex;i<e.results.length;i++){ const t=e.results[i][0].transcript; if(e.results[i].isFinal) fin+=t; else part+=t; } if(part) onPartial?.(part); if(fin) onFinal?.(fin); };
    r.onerror=e=>{ if(e.error==="not-allowed"||e.error==="service-not-allowed"){ srBlocked=true; toast("המיקרופון חסום כאן. אפשר לדבר דרך המיקרופון של המקלדת"); document.querySelectorAll("#pmic,#cmic,#mic").forEach(b=>{ b.insertAdjacentHTML("afterend",""); b.remove(); }); document.querySelectorAll(".composer").forEach(c=>{ if(!c.nextElementSibling?.classList?.contains("kbtip")) c.insertAdjacentHTML("afterend",`<p class="muted kbtip">${KB_TIP}</p>`); }); } else if(e.error==="no-speech") toast("לא שמעתי כלום, נסי שוב"); else if(e.error!=="aborted") toast("ההקלטה לא עבדה, נסי שוב או כתבי"); };
    r.onend=()=>{ if(srec===r) srec=null; onState?.("idle"); };
    r.start(); onState?.("listening"); return true;
  }catch(e){ toast("ההקלטה לא עבדה, נסי שוב או כתבי"); onState?.("idle"); return false; }
}
function listen(onFinal,onPartial,onState){
  if(!dict) return listenBrowser(onFinal,onPartial,onState);
  dictTarget={onFinal,onPartial,onState};
  if(!listen.wired){ listen.wired=true;
    dict.onPartial(({text})=>dictTarget?.onPartial?.(text)); dict.onFinal(({text})=>dictTarget?.onFinal?.(text)); dict.onState(({state,reason})=>dictTarget?.onState?.(state,reason)); }
  dict.start().catch(e=>{ const t=dictTarget; if(e&&e.code==="not_granted"){ dict=null; } if(SRClass){ listenBrowser(t.onFinal,t.onPartial,t.onState); } else { toast("המיקרופון לא זמין כרגע"); t?.onState?.("idle"); } });
  return true;
}

// ================= coins =================
function earn(n, el){
  if(!n) return; G.coins+=n; saveG(); renderHud();
  const r=(el&&el.getBoundingClientRect&&el.getBoundingClientRect())||{left:innerWidth/2,top:innerHeight/2,width:0};
  const p=document.createElement("div"); p.className="coinpop"; p.textContent="+"+n; p.style.left=(r.left+r.width/2-10)+"px"; p.style.top=(r.top-10)+"px";
  document.body.appendChild(p); setTimeout(()=>p.remove(),1000);
}

// ================= SRS =================
const STEPS=[1,10];
function sched(c0,g,now){
  const c={...c0, ease:c0.ease||2.5, reps:(c0.reps||0)+1, last:now};
  if(!c.ivl){ let st=c.step||0;
    if(g===1){ st=0; c.due=now+STEPS[0]*MIN; }
    else if(g===2){ c.due=now+Math.max(5,STEPS[st])*MIN; }
    else if(g===3){ st++; if(st>=STEPS.length){ c.ivl=1; c.due=dayAt(now,1); } else c.due=now+STEPS[st]*MIN; }
    else { c.ivl=4; c.due=dayAt(now,4); }
    c.step=st; return c; }
  if(c.rl){ if(g===1) c.due=now+10*MIN; else { c.rl=false; c.due=dayAt(now,c.ivl); } return c; }
  const waited=Math.max(c.ivl, Math.round((now-(c0.last||now))/DAY));
  if(g===1){ c.lapses=(c.lapses||0)+1; c.ease=Math.max(1.3,c.ease-0.2); c.ivl=Math.max(1,Math.round(c.ivl*0.5)); c.rl=true; c.due=now+10*MIN; return c; }
  if(g===2){ c.ease=Math.max(1.3,c.ease-0.15); c.ivl=Math.max(c.ivl+1,Math.round(c.ivl*1.2)); }
  if(g===3){ c.ivl=Math.max(c.ivl+1,Math.round(waited*c.ease)); }
  if(g===4){ c.ease=c.ease+0.15; c.ivl=Math.max(c.ivl+2,Math.round(waited*c.ease*1.3)); }
  c.ivl=Math.min(c.ivl,365); c.due=dayAt(now,c.ivl); return c;
}
function fmtGap(ms){ const m=Math.round(ms/MIN); if(m<60) return m<=1?"דקה":m+" דק׳"; const d=Math.round(ms/DAY); if(d<1) return "היום"; if(d===1) return "מחר"; if(d<30) return d+" ימים"; const mo=Math.round(d/30); return mo===1?"חודש":mo+" חודשים"; }
let ITEMS_CACHE=null;
function items(){
  if(!ITEMS_CACHE){ const d=L.deck.slice(), v=L.vocab.slice().sort((a,b)=>a.l-b.l), out=[]; while(d.length||v.length){ if(d.length) out.push(d.shift()); if(v.length) out.push(v.shift()); } ITEMS_CACHE=out; }
  return ITEMS_CACHE.concat(Object.values(S.custom).sort((a,b)=>a.at-b.at));
}
const byId = {}; function itemById(id){ if(!byId[id]) byId[id]=items().find(x=>x.id===id); return byId[id] || S.custom[id]; }
function level(){ const m=Object.entries(S.cards).filter(([k,c])=>k.endsWith("|r")&&c.ivl>=3).length; return m>=200?3:m>=60?2:1; }
function prodUnlocked(){ return items().filter(it=>{ const r=S.cards[it.id+"|r"]; return r && !S.cards[it.id+"|p"] && (r.ivl>=3 || (r.ivl>=1 && (r.reps||0)>=3 && !r.lapses)); }); }
function counts(){ const now=Date.now(); let due=0,learning=0; const eod=dayAt(now,1);
  for(const k in S.cards){ const c=S.cards[k]; if(!c.ivl||c.rl){ if(c.due<=now+20*MIN) learning++; } else if(c.due<eod) due++; }
  const left=Math.max(0,S.settings.newPerDay-(today().nw||0)); return {due,learning,newToday:Math.min(left,items().length), left}; }
function buildQueue(){
  const now=Date.now(), eod=dayAt(now,1);
  const q=Object.keys(S.cards).filter(k=>itemById(k.split("|")[0])).filter(k=>{ const c=S.cards[k]; return (c.ivl&&!c.rl)?c.due<eod:c.due<=now+20*MIN; }).sort((a,b)=>S.cards[a].due-S.cards[b].due);
  const left=Math.max(0,S.settings.newPerDay-(today().nw||0));
  const prod=prodUnlocked().slice(0,Math.ceil(left/2)).map(it=>it.id+"|p");
  const fz=focusToday().nw; const metFirst=fz.map(itemById).filter(it=>it&&!S.cards[it.id+"|r"]).concat(items().filter(it=>!S.cards[it.id+"|r"]&&!fz.includes(it.id)));
  const rec=metFirst.slice(0,left-prod.length).map(it=>it.id+"|r");
  const fresh=[]; while(prod.length||rec.length){ if(rec.length) fresh.push(rec.shift()); if(prod.length) fresh.push(prod.shift()); }
  const out=[]; let i=0; for(const k of q){ out.push(k); if(++i%4===0&&fresh.length) out.push(fresh.shift()); } return out.concat(fresh);
}
function meet(id){ if(id&&G.focus) focusHit(id); G.met[G.lang]=G.met[G.lang]||{}; if(!G.met[G.lang][id]){ G.met[G.lang][id]=Date.now(); saveG(); } }
function mastery(it){ const r=S.cards[it.id+"|r"], p=S.cards[it.id+"|p"]; if(!r) return 0; return Math.round(Math.min(1,(r.ivl||0.1)/21)*60 + (p?Math.min(1,(p.ivl||0.1)/21)*40:0)); }
function wordFor(es){ return L.vocab.find(v=>norm(v.es)===norm(es)); }

// ================= pet needs =================
const NEEDS=[["h","אוכל","#ff9a3c"],["c","ניקיון","#8fd3f4"],["f","כיף","#ff8fab"],["s","שינה","#9b7fe0"]];
const RATE={h:7,c:4.5,f:6,s:5};
function decay(){ const p=pet(); if(!p) return; const now=Date.now(); const n=p.needs||(p.needs={h:80,c:80,f:80,s:80,t:now});
  const hrs=(now-(n.t||now))/HOUR; if(hrs>0.02){ const eff=Math.min(hrs,8)+Math.max(0,hrs-8)*0.1; for(const k in RATE) n[k]=clamp(Math.max(Math.min(n[k],8), n[k]-RATE[k]*eff),0,100); n.t=now; saveG(); } }
function mood(){ const p=pet(); if(!p||!p.needs) return "ok"; const n=p.needs; const mn=Math.min(n.h,n.c,n.f,n.s);
  if(n.s<20) return "sleepy"; if(mn<25) return "sad"; if(mn>70) return "happy"; return "ok"; }
function bump(k,v){ const n=pet().needs; n[k]=clamp(n[k]+v,0,100); n.t=Date.now(); saveG(); renderHud(); drawPet(); }

// ================= HUD =================
function renderHud(){
  $("coins").textContent=G.coins; renderPhoneBadge();
  const p=pet(); $("needs").innerHTML = p&&p.needs ? NEEDS.map(([k,he,c])=>`<div class="need" title="${he}"><span>${he}</span><div class="m"><i style="width:${Math.round(p.needs[k])}%;background:${p.needs[k]<25?"var(--bad)":c}"></i></div></div>`).join("") : "";
}

// ================= world / rooms =================
const R = (es,he) => ({es,he});
const ROOMS = {
  map:{scene:"map", title:R("La isla","האי"), floor:[12,92], start:[50,62], spots:[
    {id:"home",x:26,y:30,ic:"home",t:R("Mi casa","הבית שלי"),go:"home"},
    {id:"teahouse",x:72,y:26,ic:"teahouse",t:R("La casa de té","בית התה: חזרות"),go:"teahouse"},
    {id:"ramen",x:24,y:52,ic:"ramen",t:R("El ramen de Kenji","דוכן הראמן"),go:"ramen"},
    {id:"pond",x:76,y:50,ic:"pond",t:R("El estanque","בריכת הקוי"),go:"pond"},
    {id:"bamboo",x:30,y:76,ic:"bamboo",t:R("El bosque de bambú","יער הבמבוק: סיפורים"),go:"bamboo"},
    {id:"temple",x:72,y:74,ic:"temple",t:R("El templo","המקדש: שיחה"),go:"temple"},
    {id:"market",x:50,y:90,ic:"market",t:R("El mercado","השוק"),go:"market"},
    {id:"barrio",x:50,y:44,ic:"barrio",t:R("El barrio","השכונה: לבקר חברים"),go:"barrio"},
    {id:"club",x:50,y:66,ic:"mate",t:R("El club del mate","מועדון המאטה: האזנה"),go:"club"}]},
  club:{scene:"home", look:["#fff3e0","#ffe6c4","#a87452","#8e5f40"], title:R("El club del mate","מועדון המאטה"), floor:[66,92], start:[30,88], npc:{id:"panda",x:62,y:78,act:()=>openListen("ronda")}, decor2:[["alfombra",50,88],["sillon",82,70],["guitarra",14,64],["tocadiscos",84,48]], spots:[{id:"radio",x:22,y:40,ic:"radio",t:R("Radio Che","רדיו: האזנה"),act:()=>openListen("radio")},{id:"ronda",x:62,y:52,ic:"mate",t:R("la ronda","סבב מאטה"),act:()=>openListen("ronda")},{id:"door",x:10,y:90,ic:"door",t:R("salir","לאי"),go:"map"}]},
  barrio:{scene:"barrio", title:R("El barrio","השכונה"), floor:[70,82], start:[50,76], spots:[{id:"door",x:50,y:90,ic:"door",t:R("salir","לאי"),go:"map"}]},
  home:{scene:"home", title:R("Mi casa","הבית שלי"), floor:[66,90], start:[36,82], spots:[
    {id:"fridge",x:14,y:52,ic:"leche",t:R("la heladera","מקרר: להאכיל"),act:()=>care("food")},
    {id:"bath",x:86,y:52,ic:"bath",t:R("el baño","אמבטיה: לרחוץ"),act:()=>care("wash")},
    {id:"toys",x:14,y:76,ic:"pelota_rojo",t:R("los juguetes","צעצועים: לשחק"),act:()=>care("play")},
    {id:"bed",x:86,y:76,ic:"cama",t:R("la cama","מיטה: לישון"),act:()=>care("sleep")},
    {id:"closet",x:50,y:12,ic:"closet",t:R("el ropero","ארון: להתלבש ולעצב"),act:()=>openCloset()},
    {id:"door",x:50,y:91,ic:"door",t:R("salir","לצאת לאי"),go:"map"}]},
  teahouse:{scene:"teahouse", title:R("La casa de té","בית התה של דוניה מוצ'י"), floor:[64,94], start:[30,88], npc:{id:"mochiAbuela",x:60,y:72,act:()=>openReview()}, spots:[{id:"door",x:10,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]},
  ramen:{scene:"ramen", title:R("El ramen de Kenji","דוכן הראמן"), floor:[74,96], start:[25,92], npc:{id:"chef",x:55,y:66,act:()=>openRamen()}, spots:[{id:"door",x:90,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]},
  pond:{scene:"pond", title:R("El estanque","בריכת הקוי"), floor:[50,96], start:[20,94], npc:{id:"rana",x:74,y:92,act:()=>openFishing()}, spots:[{id:"door",x:8,y:60,ic:"door",t:R("salir","לאי"),go:"map"}]},
  bamboo:{scene:"bamboo", title:R("El bosque de bambú","יער הבמבוק"), floor:[56,96], start:[50,94], npc:{id:"tanuki",x:68,y:64,act:()=>openStories()}, spots:[{id:"door",x:84,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]},
  temple:{scene:"temple", title:R("El templo","המקדש"), floor:[58,96], start:[50,94], npc:{id:"kitsune",x:50,y:62,act:()=>openChat()}, spots:[{id:"door",x:88,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]},
  market:{scene:"market", title:R("El mercado","השוק"), floor:[66,96], start:[50,92], npc:{id:"neko",x:50,y:58,act:()=>openShop()}, spots:[{id:"door",x:10,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]}
};
const NPC_LINES = {
  mochiAbuela:[["¡Hola, querida! ¿Repasamos un poco?","שלום יקירה! נחזור קצת?"],["Vení, sentate. Hay té y palabras nuevas.","בואי, שבי. יש תה ומילים חדשות."]],
  chef:[["¡Bienvenida! ¿Me ayudás con los pedidos?","ברוכה הבאה! תעזרי לי עם ההזמנות?"],["Hoy hay mucha gente. ¡Dale, a cocinar!","היום יש הרבה אנשים. יאללה, לבשל!"]],
  rana:[["¿Pescamos palabras? Escuchá bien.","נדוג מילים? תקשיבי טוב."],["Los peces de hoy están re rápidos.","הדגים היום ממש מהירים."]],
  tanuki:[["Sentate, que te cuento una historia.","שבי, אני אספר לך סיפור."],["¿Te gustan los cuentos? Tengo un montón.","את אוהבת סיפורים? יש לי המון."]],
  kitsune:[["¡Hola! ¿Charlamos un rato?","היי! נדבר קצת?"],["Contame, ¿qué hiciste hoy?","ספרי לי, מה עשית היום?"]],
  panda:[["¡Hola! ¿Tomamos unos mates?","היי! נשתה קצת מאטה?"],["Sentate, que la ronda recién empieza.","שבי, הסבב רק מתחיל."]],
  neko:[["¡Buenas! ¿Qué vas a llevar?","שלום! מה תיקחי?"],["Hoy tenemos cosas re lindas.","היום יש לנו דברים ממש יפים."]]
};
const EXTRA_IC = {
  bath:`<svg viewBox="0 0 60 60"><path d="M6 30 h48 v8 q0 14 -14 14 h-20 q-14 0 -14 -14z" fill="#fff" stroke="#bfe4fb" stroke-width="3"/><circle cx="20" cy="24" r="6" fill="#e6f6ff"/><circle cx="30" cy="20" r="8" fill="#e6f6ff"/><circle cx="40" cy="25" r="6" fill="#e6f6ff"/><path d="M48 30 V10 h-8" stroke="#aaa" stroke-width="3" fill="none"/></svg>`,
  closet:`<svg viewBox="0 0 60 60"><rect x="10" y="4" width="40" height="52" rx="4" fill="#d9a066"/><path d="M30 4 v52" stroke="#a06a40" stroke-width="2"/><circle cx="26" cy="30" r="2" fill="#6a4028"/><circle cx="34" cy="30" r="2" fill="#6a4028"/></svg>`,
  rooms:`<svg viewBox="0 0 60 60"><rect x="6" y="10" width="22" height="20" fill="#ffe9ef" stroke="#ff8fab" stroke-width="2"/><rect x="32" y="10" width="22" height="20" fill="#e9f6ff" stroke="#8fd3f4" stroke-width="2"/><rect x="6" y="34" width="22" height="20" fill="#f3ecff" stroke="#9b7fe0" stroke-width="2"/><rect x="32" y="34" width="22" height="20" fill="#e6fbf3" stroke="#5bbf6a" stroke-width="2"/><path d="M43 39 v10 M38 44 h10" stroke="#5bbf6a" stroke-width="3"/></svg>`,
  deco:`<svg viewBox="0 0 60 60"><rect x="8" y="30" width="44" height="22" rx="8" fill="#ffd23f"/><rect x="14" y="20" width="32" height="14" rx="6" fill="#ffe7a3"/><path d="M40 6 l14 14 l-6 6 l-14 -14z" fill="#ff8fab"/><path d="M34 12 l-6 6" stroke="#ff8fab" stroke-width="4"/></svg>`,
  cmd:`<svg viewBox="0 0 60 60"><path d="M8 10 h44 a6 6 0 0 1 6 6 v20 a6 6 0 0 1 -6 6 h-26 l-10 10 v-10 h-8 a6 6 0 0 1 -6 -6 v-20 a6 6 0 0 1 6 -6z" fill="#ffd23f"/><text x="30" y="33" font-size="16" text-anchor="middle" font-weight="700" fill="#7a4a00">¡Dale!</text></svg>`,
  radio:`<svg viewBox="0 0 60 60"><rect x="6" y="20" width="48" height="32" rx="8" fill="#ff8fab"/><circle cx="20" cy="36" r="9" fill="#fff"/><circle cx="20" cy="36" r="4" fill="#e0587e"/><rect x="34" y="28" width="14" height="6" rx="2" fill="#fff"/><circle cx="38" cy="43" r="3" fill="#fff"/><circle cx="46" cy="43" r="3" fill="#fff"/><path d="M14 20 L40 6" stroke="#555" stroke-width="3"/></svg>`,
  door:`<svg viewBox="0 0 60 60"><rect x="14" y="6" width="32" height="50" rx="14" fill="#ffc9d6" stroke="#fff" stroke-width="3"/><circle cx="38" cy="32" r="3" fill="#e0587e"/></svg>`
};
const FURN_POS = {lampara:[30,52],alfombra:[50,80],planta:[66,58],mesa:[34,66],cuadro:[26,26],linterna:[74,22],bonsai:[66,70],almohadon:[60,86],pecera:[40,46],tele:[50,48]};
// ---- house: rooms & furniture instances ----
function migrateHouse(){
  if(!G.house) G.house={rooms:["sala"]};
  if(!G.furn){ G.furn=[]; for(const f of (G.own||[])) if(FURN.includes(f)){ const pos=FURN_POS[f]||[50,70]; G.furn.push({u:f+Date.now().toString(36)+Math.random().toString(36).slice(2,5), id:f, room:(G.placed||[]).includes(f)?"sala":null, x:pos[0], y:pos[1]}); } G.own=(G.own||[]).filter(f=>!FURN.includes(f)); }
  G.friends=G.friends||{}; G.chatmem=G.chatmem||{};
}
const ROOM_LOOK={cocina:["#e9f6ff","#d6ecfb","#f4f0e6","#e0d8c8"], dormitorio:["#f3ecff","#e6dbff","#d9b48a","#c89e72"], bano:["#e6fbf3","#cff3e3","#ffffff","#e6e6e6"]};
const homeKey = id => id==="home" ? "sala" : id.startsWith("home-") ? id.slice(5) : null;
function getRoom(id){
  if(ROOMS[id]) return ROOMS[id];
  if(id.startsWith("home-")){ const k=id.slice(5); if(!G.house.rooms.includes(k)) return null; const nm=L.homeRooms[k];
    return {scene:OUTDOOR.includes(k)?"garden":"home", look:OUTDOOR.includes(k)?null:ROOM_LOOK[k], title:R(nm[0],nm[1]), floor:OUTDOOR.includes(k)?[52,92]:[66,90], decor2:k==="quincho"?[["banco",20,70],["farol",86,58]]:null, start:[40,82], spots:[
      {id:"door",x:50,y:91,ic:"door",t:R("el living","לסלון"),go:"home"},
      {id:"deco",x:86,y:30,ic:"deco",t:R("decorar","לסדר רהיטים"),act:()=>startEdit()}].concat(k==="cocina"?[{id:"cook",x:16,y:40,ic:"hornalla",t:R("cocinar","לבשל")}]:[]).map(x=>x.id==="cook"?{...x,act:()=>openCook()}:x)}; }
  if(id.startsWith("visit-")){ const n=id.slice(6), P=L.people[n]; if(!P) return null; const nm=ART.NPCS[n].name;
    return {scene:"home", look:P.wall, title:R("La casa de "+nm, "הבית של "+P.he), floor:[66,90], start:[26,86], npc:{id:n,x:62,y:78,act:()=>openVisit(n)}, decor:P.decor, spots:[{id:"door",x:10,y:88,ic:"door",t:R("salir","לשכונה"),go:"barrio"}]}; }
  return null;
}
const PEOPLE_DECOR={maki:[["tele",70,48],["sillon",30,70],["alfombra",50,84]],nigiri:[["mesa",30,66],["florero",30,56],["cuadro",70,26]],usagi:[["planta",20,60],["cerezo",80,58],["almohadon",40,86]],panda:[["bonsai",22,66],["kotatsu",70,74],["farol",82,52]],kitsune:[["linterna",30,22],["estante",80,56],["reloj",50,24]],tanuki:[["estante",20,56],["linterna",74,22],["kotatsu",34,74]]};
let room="map", petPos=[50,62], busy=false, editMode=false;
function enterRoom(id, instant){
  migrateHouse(); if(editMode) stopEdit(true); $("pet").querySelector(".bubble")?.remove(); clearTimeout(petBubble.h);
  let R0=getRoom(id); if(!R0){ id="map"; R0=ROOMS.map; }
  room=id;
  $("view-dict").classList.remove("on");
  const navKey = id==="map"||id==="home" ? id : homeKey(id) ? "home" : "";
  document.querySelectorAll("#nav button").forEach(b=>{ if(b.dataset.n===navKey) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
  { const hk0=homeKey(id); const lk=(hk0&&!OUTDOOR.includes(hk0)&&G.house?.look?.[hk0])||R0.look; $("bg").innerHTML=lk?ART.SCENES[R0.scene](...lk):ART.SCENES[R0.scene](); }
  const sp=$("spots");
  let html=`<div class="room-title"><span class="es" lang="es">${esc(R0.title.es)}</span>${esc(R0.title.he)}</div>`;
  const hk=homeKey(id);
  if(hk){ for(const f of G.furn.filter(f=>f.room===hk)) html+=furnEl(f); }
  if(R0.decor2){ for(const [f,x,y] of R0.decor2) html+=`<div class="spot furn" style="left:${x}%;top:${y}%;pointer-events:none"><div class="ic">${ART.ITEMS[f]}</div></div>`; }
  if(id.startsWith("visit-")){ for(const [f,x,y] of (PEOPLE_DECOR[id.slice(6)]||[])) html+=`<div class="spot furn" style="left:${x}%;top:${y}%;pointer-events:none"><div class="ic">${ART.ITEMS[f]}</div></div>`; }
  let spots=R0.spots.slice();
  if(id==="home"){ spots=spots.concat([{id:"rooms",x:14,y:30,ic:"rooms",t:R("las habitaciones","חדרים בבית"),act:()=>openRooms()},{id:"deco",x:86,y:30,ic:"deco",t:R("decorar","לסדר רהיטים"),act:()=>startEdit()},{id:"cmd",x:50,y:40,ic:"cmd",t:R("¡Dale!","לתת לו הוראות"),act:()=>openCmd()}]); }
  if(id==="barrio"){ spots=Object.keys(L.people).map((n,i)=>({id:"h"+n,x:[20,50,80,20,50,80][i],y:[34,30,34,62,58,62][i],ic:L.people[n].house,t:R((questAt(n)?"⭐ ":"")+ART.NPCS[n].name.replace(" la kitsune",""),(G.friends[n]?"♥".repeat(Math.min(5,Math.floor((G.friends[n].pts||0)/4))):"")||"לבקר"),go:"visit-"+n})).concat(R0.spots); }
  for(const s of spots){ const ic=ART.MAPICON[s.ic]||ART.ITEMS[s.ic]||EXTRA_IC[s.ic]||"";
    html+=`<button class="spot" data-spot="${s.id}" style="left:${s.x}%;top:${s.y}%"><div class="ic">${ic}</div><span class="lbl" lang="es">${esc(s.t.es)}<small>${esc(s.t.he)}</small></span></button>`; }
  let npc=R0.npc;
  if(id==="home"&&!npc){ const v=friendVisitor(); if(v) npc={id:v,x:72,y:80,act:()=>openVisit(v,true),visiting:true}; }
  if(npc){ const n=ART.NPCS[npc.id]; html+=`<button class="npc" data-npc="1" data-who="${npc.id}" style="left:${npc.x}%;top:${npc.y}%">${n.draw()}<span class="nm" lang="es">${esc(n.name)}</span></button>`; }
  if(id==="home-jardin"){ const gd=garden(); html+=gd.plots.map((p,i)=>{ const st=plotState(p); return `<button class="spot plot" data-plot="${i}" style="left:${PLOTS[i][0]}%;top:${PLOTS[i][1]}%"><div class="ic">${plotIcon(p)}</div><span class="lbl ${st==='ripe'||st==='thirsty'||st==='weeds'?'alert':''}" lang="es">${PLOT_LBL[st][0]}<small>${PLOT_LBL[st][1]}</small></span></button>`; }).join(""); }
  sp.innerHTML=html;
  sp.querySelectorAll("[data-plot]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(editMode) return; const i=+b.dataset.plot; walkTo(PLOTS[i][0],PLOTS[i][1]+8); openPlot(i); });
  sp.querySelectorAll(".furn[data-fu]").forEach(el=>{ const f=G.furn.find(x=>x.u===el.dataset.fu); if(f&&FURN_ACT[f.id]) el.classList.add("act"); el.addEventListener("click",e=>{ if(editMode) return; e.stopPropagation(); if(f) furnAct(f); }); });
  sp.querySelectorAll("[data-spot]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(editMode) return; const s=spots.find(x=>x.id===b.dataset.spot);
    walkTo(s.x, clamp(s.y+6,R0.floor[0],R0.floor[1])); if(s.go) setTimeout(()=>enterRoom(s.go),250); else s.act&&s.act(); });
  const nb=sp.querySelector("[data-npc]"); if(nb) nb.onclick=e=>{ e.stopPropagation(); if(editMode) return; walkTo(npc.x-14, clamp(npc.y+4,R0.floor[0],R0.floor[1])); npc.act(); };
  petPos=R0.start.slice(); placePet(true); drawPet();
  if(npc){ const lines=npc.visiting?[[rnd(L.quest.visit),""]]:id.startsWith("visit-")?[[rnd(L.quest.hi),""]]:NPC_LINES[npc.id]; if(lines) setTimeout(()=>npcSay(nb, rnd(lines)), instant?200:450); }
  if(id==="home"&&!npc) setTimeout(()=>{ if(room==="home") petGreet(); },600);
  saveHot();
}
function furnEl(f){ return `<div class="spot furn" data-fu="${esc(f.u)}" style="left:${f.x}%;top:${f.y}%"><div class="ic">${ART.ITEMS[f.id]||""}</div></div>`; }
// ---- edit (decorate) mode ----
function startEdit(){
  const hk=homeKey(room); if(!hk) return; editMode=true; renderEditBar();
  $("spots").querySelectorAll(".spot:not(.furn)").forEach(b=>b.style.opacity=".35");
  $("pet").style.opacity=".35"; wireDrag();
}
function stopEdit(silent){ editMode=false; storeOpen=false; document.body.classList.remove("editing"); $("editbar")?.remove(); $("pet").style.opacity=""; if(!silent) enterRoom(room,true); }
let storeOpen=false;
function renderEditBar(){
  $("editbar")?.remove(); const hk=homeKey(room); const store=G.furn.filter(f=>!f.room);
  document.body.classList.add("editing");
  const bar=document.createElement("div"); bar.id="editbar";
  bar.innerHTML=`<div class="row"><b>גררי להזזה · לחיצה מחזירה למחסן</b>${!OUTDOOR.includes(hk)?`<button id="epaint">🎨</button>`:""}<button id="estore">📦 מחסן (${store.length}) ${storeOpen?"▴":"▾"}</button><button class="pri" id="edone">סיימתי</button></div>
    ${storeOpen?`<div class="store">${store.length?store.map(f=>`<button data-put="${esc(f.u)}">${ART.ITEMS[f.id]}<span class="es" lang="es">${esc(L.bare(f.id))}</span></button>`).join(""):`<span class="muted">המחסן ריק. רהיטים קונים בשוק.</span>`}</div>`:""}`;
  $("stage").appendChild(bar);
  bar.querySelector("#edone").onclick=()=>stopEdit();
  bar.querySelector("#epaint")?.addEventListener("click",()=>openPaint(hk));
  bar.querySelector("#estore").onclick=()=>{ storeOpen=!storeOpen; renderEditBar(); };
  bar.querySelectorAll("[data-put]").forEach(b=>b.onclick=()=>{ const f=G.furn.find(x=>x.u===b.dataset.put); f.room=hk; f.x=Math.round(25+Math.random()*50); f.y=Math.round(62+Math.random()*22); saveG(); say(L.noun(f.id)); $("spots").insertAdjacentHTML("beforeend",furnEl(f)); storeOpen=false; renderEditBar(); wireDrag(); });
}
function wireDrag(){
  $("spots").querySelectorAll(".furn[data-fu]").forEach(el=>{ if(el.dataset.w) return; el.dataset.w="1"; el.style.cursor="grab"; el.style.touchAction="none"; el.style.outline="2px dashed #ff8fab"; el.style.borderRadius="12px";
    let sx,sy,moved=false;
    el.onpointerdown=e=>{ if(!editMode) return; e.preventDefault(); el.setPointerCapture(e.pointerId); sx=e.clientX; sy=e.clientY; moved=false; };
    el.onpointermove=e=>{ if(!editMode||sx==null) return; if(Math.hypot(e.clientX-sx,e.clientY-sy)>6) moved=true; if(!moved) return;
      const r=$("stage").getBoundingClientRect(); el.style.left=clamp((e.clientX-r.left)/r.width*100,4,96)+"%"; el.style.top=clamp((e.clientY-r.top)/r.height*100,8,94)+"%"; };
    el.onpointerup=e=>{ if(!editMode||sx==null) return; sx=null; const f=G.furn.find(x=>x.u===el.dataset.fu); if(!f) return;
      if(moved){ f.x=parseFloat(el.style.left); f.y=parseFloat(el.style.top); saveG(); }
      else { f.room=null; saveG(); el.remove(); renderEditBar(); toast(L.noun(f.id)+" חזר למחסן"); } };
  });
}
function openRooms(){
  const draw=root=>{ root.innerHTML=`<p class="muted">אפשר להוסיף לבית חדרים חדשים ולסדר בכל אחד רהיטים משלו.</p><button class="pri" id="ramon" style="margin-bottom:8px">🔨 שיפוצים גדולים עם Don Ramón</button><div class="shop">${Object.entries(L.homeRooms).filter(([k,v])=>v[2]!=null||G.house.rooms.includes(k)).map(([k,[es,he,price]])=>{ const own=G.house.rooms.includes(k);
      return `<div class="it choice ${own?"owned":""}"><span class="es" lang="es" style="font-size:18px">${esc(es)}</span><small class="muted">${esc(he)}</small>${own?`<button data-go="${k}">להיכנס</button>`:`<button class="pri" data-buy="${k}" ${G.coins<price?"disabled":""}><span class="price"><i></i>${price}</span></button>`}</div>`; }).join("")}</div>`;
    root.querySelector("#ramon").onclick=()=>{ closeSheet(); openObras(); };
    root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ const k=b.dataset.go; closeSheet(); enterRoom(k==="sala"?"home":"home-"+k); say(L.homeRooms[k][0]); });
    root.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{ const k=b.dataset.buy, pr=L.homeRooms[k][2]; if(G.coins<pr) return; G.coins-=pr; G.house.rooms.push(k); saveG(); renderHud(); say("¡Qué lindo! "+L.homeRooms[k][0]+" nuevo."); toast("נוסף חדר: "+L.homeRooms[k][1]); draw(root); });
  };
  openSheet("החדרים בבית", "", draw);
}
// ---- friends ----
const hearts = n => Math.min(10, Math.floor(((G.friends[n]?.pts)||0)/2));
function friend(n){ return G.friends[n] || (G.friends[n]={pts:0}); }
function addPts(n,v){ const f=friend(n); const before=hearts(n); f.pts=clamp((f.pts||0)+v,0,20); saveG(); if(hearts(n)>before){ toast("♥ "+ART.NPCS[n].name+": "+hearts(n)+" לבבות"); const t=L.tiers.find(x=>x.h===hearts(n)); if(t&&t.h) setTimeout(()=>toast("חברות חדשה עם "+ART.NPCS[n].name+": "+t.he+"! "+t.perk),2600); questsTick(); } }
function friendVisitor(){ const k=dayKey(Date.now()); if(G.visitDay===k) return G.visitor||null; G.visitDay=k;
  const cands=Object.keys(L.people).filter(n=>hearts(n)>=3); G.visitor=cands.length&&Math.random()<.5?rnd(cands):null; saveG(); return G.visitor; }
function questFor(n){ const f=friend(n), k=dayKey(Date.now()); if(!f.quest||f.quest.day!==k) f.quest={day:k, food:rnd(L.people[n].fav.concat(rnd([TREATS,TREATS,STAPLES]))), tpl:Math.floor(Math.random()*L.quest.ask.length), done:false}; return f.quest; }
function openVisit(n, atMyHome){
  const P=L.people[n], N=ART.NPCS[n]; const k=dayKey(Date.now()); const f=friend(n);
  if(f.hi!==k){ f.hi=k; addPts(n,1); }
  if(hearts(n)>=6&&f.tg!==k){ f.tg=k; setTimeout(()=>{ earn(5); toast(N.name+" נתן/ה לך מתנה קטנה ♥"); },700); }
  if(hearts(n)>=9&&!f.best&&L.bestGift[n]){ f.best=1; G.furn.push({u:L.bestGift[n]+Date.now().toString(36), id:L.bestGift[n], room:null, x:50, y:70}); saveG(); setTimeout(()=>toast("מתנה מיוחדת מ"+P.he+": "+L.he(L.bestGift[n])+". מחכה במחסן!"),1400); }
  if(!atMyHome&&phoneTaskDone(n,"visit")){ addPts(n,2); setTimeout(()=>{ earn(6); toast("באת לבקר כמו שביקשו בטלפון! ♥"); },400); }
  const draw=root=>{
    const q=questFor(n); const has=(G.fridge[q.food]||0)>0||STAPLES.includes(q.food);
    const hi=atMyHome?rnd(L.quest.visit):rnd(L.quest.hi);
    const marketTrip=()=>{ const need=!q.done; closeSheet(); openShop({n,atMyHome,food:need?q.food:null,es:need?L.quest.ask[q.tpl](L.indef(q.food)):"",he:need?L.quest.askHe(L.he(q.food)):""}); };
    const wireMarket=r=>r.querySelectorAll("[data-market]").forEach(b=>b.onclick=marketTrip);
    root.innerHTML=`${sayBlock(N.draw(),hi,"",false)}
     <p style="font-size:20px;color:var(--pinkd);margin:10px 0 0">${"♥".repeat(hearts(n))}<span style="color:var(--line)">${"♥".repeat(10-hearts(n))}</span></p><p style="margin:0"><b>${esc(tierOf(n).he)}</b> <span class="muted" lang="es">(${esc(tierOf(n).es)})</span></p><p class="muted" style="margin-top:0">${nextTier(n)?`ב-${nextTier(n).h} לבבות: ${esc(nextTier(n).perk)}.`:"הגעתם לחברות הכי גבוהה ♥"} מדברים, עונים להודעות, נותנים מתנות ועוזרים, וזה גדל.</p>
     ${!atMyHome&&questAt(n)?`<div class="task">⭐ ${esc(questAt(n).he)}</div><div id="qstep"></div>`:""}
     <h3>בקשה של היום</h3>${q.done?`<p class="muted">עזרת היום. תודה!</p>`:`${sayBlock("",L.quest.ask[q.tpl](L.indef(q.food)),L.quest.askHe(L.he(q.food)),S.settings.listenFirst&&canSpeak())}
       ${!has?`<button class="pri" data-market style="width:100%;margin:8px 0">🛒 אין לך את זה. לשוק, ולחזור אל ${esc(N.name)}</button>`:""}
       <div class="choices">${STAPLES.concat(EATS.filter(t=>G.fridge[t]>0)).map(id=>`<button class="choice" data-give="${id}">${ART.ITEMS[id]}<span class="es" lang="es">${esc(L.bare(id))}</span></button>`).join("")}</div>
`}
     <h3>עוד</h3><div class="row"><button class="pri" id="talk">לדבר עם ${esc(N.name)}</button><button id="gift" ${f.gift===k?"disabled":""}>${f.gift===k?"נתת מתנה היום":"לתת מתנה מהמקרר"}</button>${has&&!q.done?`<button data-market>🛒 לשוק ולחזור</button>`:""}</div><div id="gifts"></div>`;
    wireSay(root, hi); wireMarket(root);
    const qs=root.querySelector("#qstep"); if(qs){ const Q=questAt(n); renderStep(qs,Q,()=>{ draw(root); if(G.quests[Q.id].done){ closeSheet(); openQuest(Q.id); } }); }
    root.querySelectorAll("[data-give]").forEach(b=>b.onclick=()=>{ const id=b.dataset.give;
      if(id===q.food){ if(EATS.includes(id)) G.fridge[id]--; q.done=true; if(q.phone&&phoneTaskDone(n,"bring")) earn(4,b); addPts(n,2); earn(8,b); const t=rnd(L.quest.thanks); say(t); toast(t); bump("f",10); draw(root); }
      else { b.classList.add("wrongx"); const msg="No, eso es "+L.noun(id)+"."; say(msg); toast(msg+" ("+L.he(id)+")"); } });
    root.querySelector("#talk").onclick=()=>{ chat.scene="p-"+n; chat.msgs=[]; closeSheet(); openChat(); };
    const g=root.querySelector("#gift"); g.onclick=()=>{ const treats=EATS.filter(t=>G.fridge[t]>0);
      root.querySelector("#gifts").innerHTML=treats.length?`<div class="choices">${treats.map(id=>`<button class="choice" data-gift="${id}">${ART.ITEMS[id]}<span class="es" lang="es">${esc(L.bare(id))}</span><small class="muted">×${G.fridge[id]}</small></button>`).join("")}</div>`:`<p class="muted">אין פינוקים במקרר.</p><button class="pri" data-market>🛒 לשוק ולחזור אל ${esc(N.name)}</button>`;
      wireMarket(root.querySelector("#gifts"));
      root.querySelectorAll("[data-gift]").forEach(b=>b.onclick=()=>{ const id=b.dataset.gift; G.fridge[id]--; f.gift=k; const fav=P.fav.includes(id); addPts(n,fav?3:1); const t=fav?L.quest.fav:L.quest.gift; say(t); toast(t); draw(root); }); };
  };
  openSheet(atMyHome?N.name+" באה לבקר":"הבית של "+P.he, "", draw);
}
function npcSay(el, [es,he]){
  if(!el) return; el.querySelector(".bubble")?.remove();
  const b=document.createElement("span"); b.className="bubble"; b.setAttribute("role","button");
  b.innerHTML=`<span class="es" lang="es">${esc(es)}</span><span class="he">${esc(he)}</span>`;
  b.onclick=e=>{ e.stopPropagation(); b.classList.toggle("open"); say(es,{who:el.dataset.who||null}); };
  el.appendChild(b); setTimeout(()=>b.remove(),7000);
}
function petBubble(es,he,ms){
  const el=$("pet"); el.querySelector(".bubble")?.remove(); if(!es) return;
  const b=document.createElement("span"); b.className="bubble";
  b.innerHTML=`<span class="es" lang="es">${esc(es)}</span><span class="he">${esc(he||"")}</span>`;
  b.onclick=e=>{ e.stopPropagation(); b.classList.toggle("open"); say(es,{who:"pet"}); };
  el.appendChild(b); clearTimeout(petBubble.h); petBubble.h=setTimeout(()=>b.remove(),ms||6000);
}
function petGreet(){
  const p=pet(); if(!p) return; const n=p.needs; const away=Date.now()-(G.last||Date.now());
  if(away>DAY){ petBubble(L.reply.missed,"התגעגעתי אלייך המון!"); G.last=Date.now(); saveG(); return; }
  const low=NEEDS.map(x=>x[0]).sort((a,b)=>n[a]-n[b])[0];
  if(n[low]<55){ const m={h:["Tengo hambre…","אני רעב/ה..."],c:["Estoy re sucio…","אני ממש מלוכלך/ת..."],f:["Estoy aburrido…","משעמם לי..."],s:["Tengo sueño…","אני עייף/ה..."]}[low]; petBubble(m[0],m[1]); }
  else petBubble(rnd(L.greet),"");
}
function placePet(instant){ const el=$("pet"); if(instant){ el.style.transition="none"; } el.style.left=petPos[0]+"%"; el.style.top=petPos[1]+"%"; if(instant){ el.offsetHeight; el.style.transition=""; } }
function drawPet(){ const p=pet(); if(!p) return; $("pet").querySelector(".flip").innerHTML=ART.pet(p,mood()); }
function walkTo(x,y,then){
  const R0=getRoom(room); y=clamp(y,R0.floor[0],R0.floor[1]); x=clamp(x,6,94);
  const el=$("pet"); const dir = x<petPos[0] ? -1 : 1; el.querySelector(".flip").style.transform=`scaleX(${dir})`;
  const dist=Math.hypot(x-petPos[0],y-petPos[1]); const t=Math.max(.25,Math.min(1.4,dist/45));
  el.style.transitionDuration=t+"s"; el.classList.add("walk"); petPos=[x,y]; placePet(false);
  clearTimeout(walkTo.h); walkTo.h=setTimeout(()=>{ el.classList.remove("walk"); then&&then(); }, t*1000+30);
}
$("stage").addEventListener("click", e=>{
  if(editMode||e.target.closest("button,.bubble,.furn")||$("view-dict").classList.contains("on")) return;
  const r=$("stage").getBoundingClientRect(); walkTo((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);
});

// ================= sheet =================
let onClose=null;
function openSheet(title, html, mount, close){ speakerCtx=null; $("sh-title").textContent=title; $("sh-body").innerHTML=html; $("sheet").classList.add("on"); $("sh-body").scrollTop=0; onClose=close||null; mount&&mount($("sh-body")); }
function closeSheet(){ $("sheet").classList.remove("on"); stopSpeak(); const f=onClose; onClose=null; f&&f(); renderHud(); drawPet(); }
$("sh-close").onclick=closeSheet;
$("sheet").addEventListener("click",e=>{ if(e.target.id==="sheet") closeSheet(); });
function sayBlock(whoSvg, es, he, hideText){
  const w=whoOf(whoSvg); if(w) speakerCtx=w;
  return `<div class="say"><div class="who">${whoSvg}</div><div class="txt">${hideText?`<div class="muted" data-hidden>הקשיבי… (לחצי לראות טקסט)</div><div class="es" lang="es" hidden>${esc(es)}</div>`:`<div class="es" lang="es">${esc(es)}</div>`}
   <div class="he" hidden>${esc(he||"")}</div><div class="row" style="margin-top:6px">${canSpeak()?`<button class="ghost icon" data-say="${esc(es)}" data-who="${w||""}" style="padding:4px 8px">${SPK}</button>`:""}<button class="ghost" data-tr style="padding:4px 10px;font-size:14px">תרגום</button></div></div></div>`;
}
function wireSay(root, es){
  root.querySelectorAll(".say [data-say]").forEach(b=>b.onclick=()=>say(b.dataset.say||es, b.dataset.who?{who:b.dataset.who}:{}));
  root.querySelectorAll("[data-tr]").forEach(b=>b.onclick=()=>{ const h=b.closest(".txt"); h.querySelector(".he").hidden=false; h.querySelector(".es").hidden=false; h.querySelector("[data-hidden]")?.remove(); });
  root.querySelectorAll("[data-hidden]").forEach(b=>b.onclick=()=>{ b.nextElementSibling.hidden=false; b.remove(); });
}

// ================= care =================
const STAPLES=["agua","arroz","manzana","banana","pan","leche"];
const TREATS=["onigiri","mochi","helado","frutilla","durazno","galletitas","te","jugo","torta","alfajor","empanada","dulcedeleche","ramen"];
const DISHES=["ensalada","panqueques","milanesa","chocotorta"];
const CROPS=["tomate","cebolla","papa","choclo","aji"];
const EATS=TREATS.concat(DISHES,CROPS);
const PARTS={cabeza:[50,22,60,22],ojos:[50,58,50,12],cachetes:[50,66,80,10],boca:[50,72,22,10],panza:[50,84,44,12],manos:[50,68,100,14],pies:[50,96,60,10]};
function petMini(){ return ART.pet(pet(), mood()); }
function care(kind){
  const p=pet(), lv=level()-1, n=p.needs;
  const key={food:"h",wash:"c",play:"f",sleep:"s"}[kind];
  if(n[key]>=92){ const full={h:["¡No, gracias! Estoy lleno.","לא תודה! אני שבע/ה."],c:["¡Ya estoy re limpito!","אני כבר נקי/ה לגמרי!"],f:["Ahora no, ya jugamos un montón.","לא עכשיו, כבר שיחקנו המון."],s:["¡No tengo sueño!","אני לא עייף/ה!"]}[key]; petBubble(full[0],full[1]); return; }
  if(kind==="food") return careFood(lv);
  if(kind==="wash") return careWash(lv);
  if(kind==="play") return carePlay(lv);
  if(kind==="sleep") return careSleep(lv);
}
function careFood(lv){
  const avail=STAPLES.concat(EATS.filter(t=>G.fridge[t]>0));
  const want=rnd(avail.filter(x=>x!==careFood.last)); careFood.last=want;
  const es=L.ask.food[lv](L.indef(want));
  const he=L.ask.foodHe[lv](L.he(want));
  const opts=shuffle([want,...shuffle(avail.filter(x=>x!==want)).slice(0,5)]);
  let wrong=0;
  openSheet("להאכיל", `${sayBlock(petMini(),es,he,S.settings.listenFirst&&canSpeak())}
    <p class="muted">מה ${esc(pet().name)} רוצה? (מהמקרר)</p>
    <div class="choices">${opts.map(f=>`<button class="choice" data-f="${f}">${ART.ITEMS[f]}<span class="es" lang="es">${esc(L.bare(f))}</span>${EATS.includes(f)?`<small class="muted">×${G.fridge[f]}</small>`:""}</button>`).join("")}</div>`,
  root=>{ wireSay(root,es); if(S.settings.autoplay) say(es);
    root.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{
      const f=b.dataset.f; meet(wordFor(L.noun(f))?.id||"");
      if(f===want){ b.classList.add("right"); const treat=EATS.includes(f); if(treat){ G.fridge[f]--; } bump("h",treat?45:30); if(treat) bump("f",10);
        earn(wrong?1:2,b); const ok=rnd(L.reply.ok); say(ok); setTimeout(()=>{ closeSheet(); petBubble(ok,"תודה!"); },900); }
      else { wrong++; b.classList.add("wrongx"); const msg=L.reply.wrong(L.noun(f)); say(msg); const h=root.querySelector(".he"); if(wrong>=2&&h){ h.hidden=false; } toast(msg+"  ("+L.he(f)+")"); }
    }); });
}
function careWash(lv){
  const order=shuffle(Object.keys(PARTS)).slice(0,3); let i=0, wrong=0;
  const draw=root=>{
    const part=order[i]; const es=L.ask.wash[Math.min(lv,2)](part), he=L.ask.washHe[Math.min(lv,2)](part);
    root.innerHTML=`<div class="progress"><i style="width:${Math.round(100*i/order.length)}%"></i></div>${sayBlock("",es,he,false)}
      <p class="muted">לחצי על החלק הנכון בגוף</p><div class="parts" id="parts">${petMini()}${Object.entries(PARTS).map(([k,[x,y,w,h]])=>`<button class="hit" data-p="${k}" aria-label="${esc(L.he(k))}" style="left:${(x-w/2)*240/100/1.2*1.2/2.4}%;"></button>`).join("")}</div>`;
    // position hits in % of the pet box (viewBox 120x130)
    const box=root.querySelector("#parts");
    box.querySelectorAll(".hit").forEach(b=>{ const k=b.dataset.p; const [x,y,w,h]=PARTS[k];
      const toPct=(px,py)=>[px/120*100, py/130*100];
      const spots = k==="manos" ? [[17,86],[103,86]] : k==="ojos" ? [[47,y+20],[73,y+20]] : k==="cachetes" ? [[40,86],[80,86]] : k==="pies" ? [[44,117],[76,117]] : [[60, {cabeza:36,boca:90,panza:104}[k]]];
      const [sx,sy]=toPct(...spots[0]); b.style.left=(sx-9)+"%"; b.style.top=(sy-6)+"%"; b.style.width="18%"; b.style.height="12%";
      for(const extra of spots.slice(1)){ const c=b.cloneNode(); const [ex,ey]=toPct(...extra); c.style.left=(ex-9)+"%"; c.style.top=(ey-6)+"%"; box.appendChild(c); }
    });
    wireSay(root,es); if(S.settings.autoplay) say(es);
    box.querySelectorAll(".hit").forEach(b=>b.onclick=e=>{
      const k=b.dataset.p; meet(wordFor(L.noun(k))?.id||"");
      const r=box.getBoundingClientRect(); const s=document.createElement("span"); s.className="suds"; s.style.left=(e.clientX-r.left-13)+"px"; s.style.top=(e.clientY-r.top-13)+"px"; box.appendChild(s);
      if(k===order[i]){ b.classList.add("flash"); i++; bump("c",28); if(i>=order.length){ earn(wrong?2:3,b); const ok="¡Qué limpito estoy!"; say(ok); setTimeout(()=>{ closeSheet(); petBubble(ok,"איזה נקי אני!"); },800); } else setTimeout(()=>draw(root),600); }
      else { wrong++; toast("זה "+L.noun(k)+" ("+L.he(k)+")"); say(L.noun(k)); }
    });
  };
  openSheet("אמבטיה", "", draw);
}
function carePlay(lv){
  const kinds=["pelota","globo","barrilete"], cols=Object.keys(L.colors);
  const kind=rnd(kinds), color=rnd(cols); const target=L.toy(kind,color);
  const es=L.ask.play[Math.min(lv,2)](target), he=L.ask.playHe[Math.min(lv,2)](L.toyHe(kind,color));
  const pool=[[kind,color]]; while(pool.length<6){ const k=Math.random()<.5?kind:rnd(kinds), c=Math.random()<.5?color:rnd(cols); if(!pool.some(([a,b])=>a===k&&b===c)) pool.push([k,c]); }
  let wrong=0;
  openSheet("לשחק", `${sayBlock(petMini(),es,he,S.settings.listenFirst&&canSpeak())}<div class="choices">${shuffle(pool).map(([k,c])=>`<button class="choice" data-k="${k}" data-c="${c}">${ART.ITEMS[k+"_"+c]}<span class="es" lang="es">${esc(L.toy(k,c).replace(/^(el|la) /,""))}</span></button>`).join("")}</div>`,
  root=>{ wireSay(root,es); if(S.settings.autoplay) say(es);
    root.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ const k=b.dataset.k,c=b.dataset.c; meet(wordFor(L.colors[c][0])?.id||""); meet(wordFor(L.noun(k))?.id||"");
      if(k===kind&&c===color){ b.classList.add("right"); bump("f",35); bump("s",-5); earn(wrong?1:2,b); const ok="¡Wiii! ¡Qué divertido!"; say(ok); setTimeout(()=>{ closeSheet(); petBubble(ok,"איזה כיף!"); },900); }
      else { wrong++; b.classList.add("wrongx"); const msg=L.reply.wrong(L.toy(k,c)); say(msg); toast(msg+" ("+L.toyHe(k,c)+")"); }
    }); });
}
function careSleep(lv){
  const a=rnd(L.sleepActs); const es=L.ask.sleep[Math.min(lv,2)](a.ask), he="אני עייף/ה. "+a.he;
  const opts=shuffle([a.ok,...a.wrong]); let wrong=0;
  openSheet("לישון", `${sayBlock(petMini(),es,he,S.settings.listenFirst&&canSpeak())}<div class="choices" style="grid-template-columns:1fr 1fr">${opts.map(o=>`<button class="choice" data-o="${esc(o)}" style="min-height:64px"><span class="es" lang="es" style="font-size:16px">${esc(o)}</span></button>`).join("")}</div>`,
  root=>{ wireSay(root,es); if(S.settings.autoplay) say(es);
    root.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{
      if(b.dataset.o===a.ok){ b.classList.add("right"); earn(wrong?1:2,b); say("Buenas noches…"); setTimeout(()=>{ closeSheet(); $("night").classList.add("on"); bump("s",60); petBubble("Zzz… buenas noches","לילה טוב",3000); setTimeout(()=>$("night").classList.remove("on"),3200); },700); }
      else { wrong++; b.classList.add("wrongx"); toast("לא בדיוק. "+(wrong>=2?a.he:"נסי שוב")); }
    }); });
}

// ================= closet & decor =================
const WEAR={hat:["monio","flor","gorro","sombrero","hachimaki","corona","orejas"], neck:["bufanda","mono","collar"], face:["anteojos","lentes"]};
const PRICES={telescopio:300,dosel:350,karaoke:450,piano:500,onsen:700,monio:20,flor:15,gorro:30,sombrero:35,hachimaki:25,corona:80,orejas:40,bufanda:30,mono:20,collar:35,anteojos:30,lentes:40,
  lampara:40,alfombra:35,planta:25,mesa:45,cuadro:50,linterna:40,bonsai:60,almohadon:20,pecera:70,tele:90,sillon:60,estante:55,reloj:30,florero:25,kotatsu:80,banco:45,cerezo:90,farol:70,
  sofa:90,guitarra:45,tocadiscos:70,lamparapie:40,biombo:65,futon:70,ropero:80,mesita:35,espejo:40,heladera:85,hornalla:90,pava:20,mate:30,banadera:95,toalla:15,hamaca:75,parrilla:100,maceta:25,fuente:120,peluche:25,
  onigiri:6,mochi:6,helado:8,frutilla:4,durazno:4,galletitas:5,te:3,jugo:3,torta:10,alfajor:6,empanada:7,dulcedeleche:8,ramen:9};
const FURN_BY_ROOM={living:["sofa","sillon","tele","tocadiscos","guitarra","lamparapie","lampara","alfombra","almohadon","cuadro","reloj","estante","pecera","florero","planta"],
  cocina:["heladera","hornalla","mesa","pava","mate","kotatsu"], dormitorio:["futon","ropero","mesita","espejo","biombo","peluche","linterna"], bano:["banadera","toalla","espejo"], jardin:["parrilla","hamaca","fuente","maceta","banco","cerezo","farol","bonsai"], especial:["telescopio","dosel","karaoke","piano","onsen"]};
const FURN=[...new Set(Object.values(FURN_BY_ROOM).flat())];
function openCloset(){
  const draw=root=>{ const p=pet(); p.wear=p.wear||{};
    const owned=x=>G.own.includes(x);
    root.innerHTML=`<div class="preview">${ART.pet(p,"happy")}</div>
     ${Object.entries(WEAR).map(([slot,ids])=>`<h3>${{hat:"על הראש",neck:"על הצוואר",face:"על הפנים"}[slot]}</h3><div class="opts"><button class="txt" data-w="${slot}:" aria-pressed="${!p.wear[slot]}">בלי</button>${ids.filter(owned).map(id=>`<button data-w="${slot}:${id}" aria-pressed="${p.wear[slot]===id}" title="${esc(L.he(id))}">${ART.wearPreview(slot,id)}<span class="es" lang="es" style="font-size:12px">${esc(L.bare(id))}</span></button>`).join("")}</div>`).join("")}
     <p class="muted">בגדים קונים בשוק. רהיטים מסדרים בכפתור "decorar" בכל חדר.</p>
     <button class="big" id="edit">לשנות את הדמות עצמה</button>`;
    root.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ const [slot,id]=b.dataset.w.split(":"); p.wear[slot]=id||undefined; if(id){ say(L.noun(id)); meet(wordFor(L.noun(id))?.id||""); } saveG(); draw(root); });
    root.querySelector("#edit").onclick=()=>{ closeSheet(); openCreator(false); };
  };
  openSheet("הארון", "", draw, ()=>enterRoom("home",true));
}

// ================= shop =================
function openShop(back){
  let tab="comida", sub="living";
  const cats={comida:["אוכל",TREATS],ropa:["בגדים",[].concat(WEAR.hat,WEAR.neck,WEAR.face)],casa:["לבית",FURN]};
  const draw=root=>{
    const ids = tab==="casa" ? FURN_BY_ROOM[sub] : cats[tab][1];
    const bn=back?(()=>{ const N=ART.NPCS[back.n]; if(!back.food) return `<div class="task"><button class="pri" id="sback">↩ חזרה אל ${esc(N.name)}</button></div>`;
      const have=STAPLES.includes(back.food)||(G.fridge[back.food]||0)>0;
      return `${sayBlock(N.draw(),back.es,back.he,false)}<div class="task ${have?"done":""}">${have?`✓ יש לך את <bdi lang="es">${esc(L.bare(back.food))}</bdi>, אפשר לחזור`:`🛒 צריך לקנות: <b><bdi lang="es">${esc(L.bare(back.food))}</bdi></b> (${esc(L.he(back.food))})`}<button class="pri" id="sback">↩ חזרה אל ${esc(N.name)}</button></div>`; })():"";
    root.innerHTML=`${bn}${sayBlock(ART.NPCS.neko.draw(),"¿Qué vas a llevar? Tocá una cosa para escuchar cómo se llama.","מה תיקחי? לחצי על משהו כדי לשמוע איך קוראים לו.",false)}
     <div class="tabs" style="margin-top:12px">${Object.entries(cats).map(([k,[he]])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${he}</button>`).join("")}</div>
     ${tab==="casa"?`<div class="chips" style="margin-top:8px">${[["living","סלון"],["cocina","מטבח"],["dormitorio","חדר שינה"],["bano","אמבטיה"],["jardin","גינה"],["especial","✨ מיוחדים"]].map(([k,he])=>`<button data-sub="${k}" aria-pressed="${k===sub}">${he}</button>`).join("")}</div>`:""}<div class="shop">${ids.map(id=>{ const own=tab==="ropa"&&G.own.includes(id); const nF=tab==="casa"?G.furn.filter(f=>f.id===id).length:0; const pic=tab==="ropa"?ART.wearPreview(Object.keys(WEAR).find(s=>WEAR[s].includes(id)),id):ART.ITEMS[id];
       return `<div class="it choice ${own?"owned":""}"><button class="ghost" data-hear="${id}" style="padding:0;min-height:0">${pic}</button><span class="es" lang="es">${esc(L.noun(id))}</span><small class="muted" data-he hidden>${esc(L.he(id))}</small>
        ${own?`<small>כבר שלך</small>`:`<button class="pri" data-buy="${id}" ${G.coins<PRICES[id]?"disabled":""} style="min-height:36px;padding:4px 12px"><span class="price"><i></i>${PRICES[id]}</span></button>`}${tab==="comida"&&G.fridge[id]?`<small class="muted">במקרר: ${G.fridge[id]}</small>`:""}${nF?`<small class="muted">יש לך: ${nF}</small>`:""}</div>`; }).join("")}</div>`;
    wireSay(root,"¿Qué vas a llevar?"); root.querySelector("#sback")?.addEventListener("click",()=>closeSheet());
    root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{ tab=b.dataset.tab; draw(root); });
    root.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>{ sub=b.dataset.sub; draw(root); });
    root.querySelectorAll("[data-hear]").forEach(b=>b.onclick=()=>{ const id=b.dataset.hear; say(L.noun(id)); b.parentElement.querySelector("[data-he]").hidden=false; meet(wordFor(L.noun(id))?.id||""); });
    root.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{ const id=b.dataset.buy, pr=PRICES[id]; if(G.coins<pr) return;
      G.coins-=pr; if(tab==="comida") G.fridge[id]=(G.fridge[id]||0)+1; else if(tab==="casa") G.furn.push({u:id+Date.now().toString(36),id,room:null,x:50,y:70}); else G.own.push(id);
      saveG(); renderHud(); say("¡Gracias! Acá tenés "+L.noun(id)+"."); if(back&&id===back.food) $("sh-body").scrollTop=0; toast("נקנה! "+(tab==="comida"?"זה במקרר בבית.":tab==="casa"?"במחסן. בבית לוחצים על decorar כדי לשים אותו.":"אפשר ללבוש מהארון בבית.")); draw(root); });
  };
  openSheet("השוק של מיצ'י", "", draw, back?()=>openVisit(back.n,back.atMyHome):null);
}

// ================= tea house: SRS =================
let sess=null;
function openReview(){
  const c=counts(); const total=c.due+c.learning+c.newToday;
  const now=Date.now(); const fc=[]; for(let d=0;d<7;d++){ const from=d===0?0:dayAt(now,d), to=dayAt(now,d+1); let n=0; for(const k in S.cards){ const x=S.cards[k]; if(x.ivl&&x.due>=from&&x.due<to) n++; } fc.push(n); }
  const max=Math.max(1,...fc), wd=["א׳","ב׳","ג׳","ד׳","ה׳","ו׳","ש׳"];
  openSheet("בית התה: חזרות", `${sayBlock(ART.NPCS.mochiAbuela.draw(), total?`Hoy tenemos ${total} tarjetas. ¿Arrancamos?`:"¡Terminaste todo por hoy! Volvé mañana.", total?`יש לנו היום ${total} כרטיסים. מתחילות?`:"סיימת הכל להיום! תחזרי מחר.", false)}
    <button class="pri big" id="go" ${total?"":"disabled"}>${total?`להתחיל: ${total} כרטיסים`:"סיימת להיום"}</button>
    <p class="muted">כל כרטיס = מטבע, וזכירה טובה = עוד מטבע. סיום כל החזרות של היום = בונוס 10. מילים שפגשת באי נכנסות ראשונות.</p>
    <h3>החזרות בשבוע הקרוב</h3><div class="bars">${fc.map((n,d)=>`<div class="bar"><span>${d===0?"היום":d===1?"מחר":"יום "+wd[new Date(dayAt(now,d)).getDay()]}</span><i style="width:${Math.round(100*n/max)}%"></i><b>${n}</b></div>`).join("")}</div>
    <details style="margin-top:14px"><summary class="muted">איך עובדת החזרה המרווחת</summary><p class="muted">כל מילה חוזרת אחרי דקה, 10 דקות, יום, ואז בערך 3, 8, 20 ו־50 יום. זוכרים? המרווח גדל. שוכחים? חוזרת לסבב קצר. קודם לומדים להבין, ואחרי 3 ימים נפתח גם כרטיס "להגיד בקול".</p></details>`,
  root=>{ wireSay(root,""); const g=root.querySelector("#go"); if(g) g.onclick=()=>{ sess={queue:buildQueue(),cur:null,done:0}; nextCard(); }; });
}
function nextCard(){
  const now=Date.now(); let idx=sess.queue.findIndex(k=>{ const c=S.cards[k]; return !c||c.due<=now||(c.ivl&&!c.rl); });
  if(idx<0&&sess.queue.length) idx=0; sess.cur=idx<0?null:sess.queue.splice(idx,1)[0]; sess.shown=false; sess.heard=null; sess.showText=!S.settings.listenFirst;
  renderCard(); const k=sess.cur;
  if(k&&S.settings.autoplay&&k.endsWith("|r")) setTimeout(()=>{ if(sess&&sess.cur===k){ const it=itemById(k.split("|")[0]); it&&say(it.es); } },300);
}
function renderCard(){
  const root=$("sh-body");
  if(!sess.cur){ const d=gday(); let bonus=0; if(!d.srsBonus&&counts().due===0){ d.srsBonus=true; bonus=10; saveG(); }
    root.innerHTML=`${sayBlock(ART.NPCS.mochiAbuela.draw(),"¡Bárbaro! Terminaste por hoy.","מעולה! סיימת להיום.",false)}<p>חזרת על ${sess.done} כרטיסים. ${bonus?"קיבלת בונוס 10 מטבעות.":""}</p><button class="pri big" id="back">חזרה לאי</button>`;
    wireSay(root,"¡Bárbaro! Terminaste por hoy."); if(bonus) earn(bonus,root.querySelector("#back")); bump("f",15);
    root.querySelector("#back").onclick=closeSheet; return; }
  const [id,dir]=sess.cur.split("|"); const it=itemById(id); const c=S.cards[sess.cur]; const now=Date.now();
  const prog=Math.round(100*sess.done/Math.max(1,sess.done+sess.queue.length+1)); const pv=g=>fmtGap(sched(c||{},g,now).due-now);
  const spk=canSpeak()?`<div class="row"><button class="icon" id="play">${SPK} להשמיע</button><button id="slow">לאט</button></div>`:"";
  const showEs = sess.showText||sess.shown||!canSpeak();
  const met = G.met[G.lang]?.[id] ? " · פגשת באי" : "";
  let body = dir==="r"
    ? `<div class="kind">${c?"חזרה":"חדש"} · להבין · ${esc(it.t||"")}${it.l?" · רמה "+it.l:""}${met}</div>${showEs?`<div class="es" lang="es" dir="ltr">${esc(it.es)}</div>`:`<div class="muted">הקשיבי. מה נאמר ומה זה אומר?</div>`}${spk}${!showEs?`<button id="txt">להציג טקסט</button>`:""}${sess.shown?`<div class="he">${esc(it.he)}</div>${it.n?`<div class="note">${esc(it.n)}</div>`:""}`:""}`
    : `<div class="kind">${c?"חזרה":"עכשיו בכיוון השני"} · להגיד בקול · ${esc(it.t||"")}</div><div class="he">${esc(it.he)}</div>${!sess.shown?`<p class="muted">תגידי בקול בספרדית ארגנטינאית, ואז תבדקי.</p>${canListen()?`<button class="icon" id="mic">${MIC} להגיד ולבדוק</button>`:""}`:""}${sess.heard!=null?`<div class="heard ${similarity(sess.heard,it.es)>=.75?"ok":"no"}">שמעתי: <span lang="es">${esc(sess.heard||"…")}</span></div>`:""}${sess.shown?`<div class="es" lang="es" dir="ltr">${esc(it.es)}</div>${spk}${it.n?`<div class="note">${esc(it.n)}</div>`:""}`:""}`;
  root.innerHTML=`<div class="progress"><i style="width:${prog}%"></i></div><div class="fc">${body}${sess.shown?`<div class="grades"><button class="g1" data-g="1">שכחתי<small>${pv(1)}</small></button><button data-g="2">קשה<small>${pv(2)}</small></button><button class="g3" data-g="3">זכרתי<small>${pv(3)}</small></button><button data-g="4">קל<small>${pv(4)}</small></button></div>`:`<button class="pri big" id="show">${dir==="r"?"לבדוק":"להציג תשובה"}</button>`}</div><p class="muted">נשארו ${sess.queue.length+1}</p>`;
  root.querySelector("#play")?.addEventListener("click",()=>say(it.es)); root.querySelector("#slow")?.addEventListener("click",()=>say(it.es,{rate:.75}));
  root.querySelector("#txt")?.addEventListener("click",()=>{ sess.showText=true; renderCard(); });
  root.querySelector("#show")?.addEventListener("click",()=>{ sess.shown=true; renderCard(); if(dir==="p") say(it.es); });
  root.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>grade(+b.dataset.g,b));
  const mic=root.querySelector("#mic"); if(mic) mic.onclick=()=>{ sess.heard=""; mic.textContent="מקשיבה…";
    listen(t=>{ sess.heard=((sess.heard||"")+" "+t).trim(); stopListen(); sess.shown=true; renderCard(); }, t=>{ mic.textContent="…"+t; }, st=>{ if(st==="idle"&&!sess.shown) renderCard(); }); };
}
function grade(g,el){
  const k=sess.cur, now=Date.now(), isNew=!S.cards[k]; const c=sched(S.cards[k]||{},g,now); S.cards[k]=c; putCard(k);
  const t=today(); t.n=(t.n||0)+1; if(g>1) t.ok=(t.ok||0)+1; if(isNew) t.nw=(t.nw||0)+1; putDay(dayKey(now));
  sess.done++; earn(g>=3?2:1,el); if(c.due<now+30*MIN) sess.queue.push(k); stopSpeak(); nextCard();
}

// ================= ramen game =================
const COUNTABLE={huevo:1,cerdo:1,pollo:1,alga:1};
function makeOrder(lv){
  const ings=L.ramen.ings; const nItems=lv===0?2:lv===1?3:3+(Math.random()<.5?1:0);
  const pick=shuffle(ings).slice(0,nItems); const order={};
  for(const id of pick) order[id]=COUNTABLE[id]&&lv>0?1+Math.floor(Math.random()*2):1;
  const parts=pick.map(id=>L.ramen.phrase(id,order[id]));
  const list=parts.length>1?parts.slice(0,-1).join(", ")+" y "+parts[parts.length-1]:parts[0];
  let without=""; if(lv>0){ const rest=ings.filter(x=>!order[x]); without=rnd(rest); }
  const [o,c]=rnd(L.ramen.open);
  const text=o+list+(without?", pero "+L.ramen.without(without):"")+c;
  const he=pick.map(id=>(order[id]>1?order[id]+" ":"")+L.he(id)).join(", ")+(without?" — בלי "+L.he(without):"");
  return {order, text, he};
}
function openRamen(){
  const lv=level()-1; let n=0, served=0, coins=0, bowl={}, ord=makeOrder(lv), wrong=0;
  const custs=["tanuki","kitsune","neko","rana","maki","nigiri"]; let cust=rnd(custs);
  const draw=root=>{
    const npc=ART.NPCS[cust];
    root.innerHTML=`<div class="progress"><i style="width:${n*20}%"></i></div>${sayBlock(npc.draw(), ord.text, ord.he, S.settings.listenFirst&&canSpeak())}
      <h3>הקערה</h3><div class="bowl">${Object.keys(bowl).length?Object.entries(bowl).map(([id,c])=>`<button data-rm="${id}">${ART.ITEMS[id]}×${c}</button>`).join(""):`<span class="muted">${ART.ITEMS.fideos.replace('class="item"','width="40" height="40"')} רק אטריות בינתיים. לחצי על מרכיבים:</span>`}</div>
      <div class="choices">${L.ramen.ings.map(id=>`<button class="choice" data-add="${id}">${ART.ITEMS[id]}<span class="es" lang="es">${esc(L.bare(id))}</span></button>`).join("")}</div>
      <button class="pri big" id="serve">להגיש</button><p class="muted">לקוח ${n+1} מתוך 5 · לחיצה על מרכיב בקערה מורידה אותו</p>`;
    wireSay(root, ord.text);
    root.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{ const id=b.dataset.add; bowl[id]=(bowl[id]||0)+1; say(L.bare(id),{rate:1.05}); meet(wordFor(L.noun(id))?.id||""); draw(root); });
    root.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{ const id=b.dataset.rm; if(--bowl[id]<=0) delete bowl[id]; draw(root); });
    root.querySelector("#serve").onclick=e=>{
      const ok=Object.keys(ord.order).every(k=>bowl[k]===ord.order[k]) && Object.keys(bowl).every(k=>ord.order[k]);
      if(ok){ const c=wrong?2:4; coins+=c; earn(c,e.target); served++; say(rnd(["¡Riquísimo! Gracias.","¡Está buenísimo!","¡Perfecto, gracias!"])); }
      else { wrong++; if(wrong<2){ toast("משהו לא מתאים להזמנה. נסי שוב 🙂"); say("Mmm… no es lo que pedí."); return; } toast("ההזמנה הייתה: "+ord.he); }
      n++; wrong=0; bowl={};
      if(n>=5){ gday().ramen++; saveG(); bump("f",15);
        root.innerHTML=`${sayBlock(ART.NPCS.chef.draw(),`¡Gracias por la ayuda! Serviste ${served} de 5.`,`תודה על העזרה! הגשת ${served} מתוך 5.`,false)}<p>הרווחת ${coins} מטבעות.</p><button class="pri big" id="again">עוד משמרת</button>`;
        wireSay(root,`¡Gracias por la ayuda! Serviste ${served} de 5.`); root.querySelector("#again").onclick=()=>{ n=0; served=0; coins=0; ord=makeOrder(lv); cust=rnd(custs); draw(root); }; return; }
      ord=makeOrder(lv); cust=rnd(custs); setTimeout(()=>{ draw(root); if(S.settings.autoplay) say(ord.text); },700);
    };
  };
  openSheet("דוכן הראמן של קנג'י", "", root=>{ draw(root); if(S.settings.autoplay) say(ord.text); });
}

// ================= fishing =================
const KOI=c=>`<svg viewBox="0 0 200 70" preserveAspectRatio="none"><path d="M6 35 Q40 2 120 6 Q160 10 172 35 Q160 60 120 64 Q40 68 6 35z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width="2"/><path d="M168 35 l28 -24 v48z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width="2"/><circle cx="24" cy="30" r="4" fill="#3a2a2a"/><path d="M60 64 q10 6 22 0" stroke="rgba(0,0,0,.15)" stroke-width="3" fill="none"/></svg>`;
const bareEs = t => norm(t).replace(/^(el|la|los|las|un|una|unos|unas) /,"");
function openFishing(){
  const lv=level(); let round=0, score=0;
  const pool=()=>{ const met=Object.keys(G.met[G.lang]||{}).map(id=>itemById(id)).filter(x=>x&&x.w&&x.es.length<=22);
    const base=L.vocab.filter(v=>v.l<=lv&&v.es.length<=22); const seen=new Set(), out=[];
    for(const x of (met.length>=4&&Math.random()<.5?met.concat(base):base)){ const k=bareEs(x.es); if(seen.has(k)) continue; seen.add(k); out.push(x); } return out; };
  const draw=root=>{
    const FI=focusItems().filter(x=>x.es.length<=22); const P=pool().concat(FI.filter(x=>!pool().some(y=>y.id===x.id))); const target=FI.length>=3&&Math.random()<.75?rnd(FI):rnd(P);
    const ok=x=>x.id!==target.id&&bareEs(x.es)!==bareEs(target.es)&&x.he!==target.he&&similarity(bareEs(x.es),bareEs(target.es))<.5;
    let others=shuffle(P.filter(x=>ok(x)&&x.t===target.t)).slice(0,3);
    if(others.length<3) others=others.concat(shuffle(P.filter(x=>ok(x)&&!others.includes(x))).slice(0,3-others.length));
    const fish=shuffle([target,...others]); const audio=canSpeak()&&round%2===0; let tries=0;
    const W=Math.max(260,root.clientWidth-8);
    root.innerHTML=`<div class="progress"><i style="width:${round*10}%"></i></div>
      <div class="say"><div class="who">${ART.NPCS.rana.draw()}</div><div class="txt">${audio?`<div style="font-weight:700">שמעי ודוגי את הדג שעליו כתובה המילה</div><div class="row" style="margin-top:6px"><button class="icon pri" id="hear">${SPK} להשמיע שוב</button></div>`:`<div class="muted">דוגי את הדג שעליו כתוב בספרדית:</div><div style="font-size:24px;font-weight:700">${esc(target.he)}</div>`}</div></div>
      <div class="pond" id="pond">${fish.map((f,i)=>`<button class="fish" data-id="${esc(f.id)}" aria-label="${esc(f.es)}" style="top:${4+i*24.5}%;${i%2?"right":"left"}:0;--dx:${(i%2?-1:1)*(W-190)}px;animation-duration:${7+i*1.6}s;animation-delay:-${i*1.1}s">${KOI(["#ff9a3c","#ffffff","#ef4b5c","#ffd23f"][i])}<span class="w" lang="es">${esc(f.es)}</span></button>`).join("")}</div>
      <p class="muted">סיבוב ${round+1} מתוך 10 · ${score} דגים</p>`;
    if(audio){ say(target.es); root.querySelector("#hear").onclick=()=>say(target.es); }
    root.querySelectorAll(".fish").forEach(b=>b.onclick=()=>{
      if(b.dataset.id===target.id){ b.classList.add("caught"); meet(target.id); if(!tries){ score++; earn(1,b); } toast(target.es+" = "+target.he); round++;
        setTimeout(()=>{ if(round>=10){ gday().fish++; saveG(); bump("f",10); root.innerHTML=`${sayBlock(ART.NPCS.rana.draw(),`¡Pescaste ${score} de 10!`,`דגת ${score} מתוך 10!`,false)}<p class="muted">המילים שדגת נכנסות ראשונות לחזרות בבית התה.</p><button class="pri big" id="again">עוד פעם</button>`; wireSay(root,`¡Pescaste ${score} de 10!`); root.querySelector("#again").onclick=()=>{ round=0; score=0; draw(root); }; } else draw(root); },900); }
      else { tries++; b.classList.add("nope"); const it=fish.find(x=>x.id===b.dataset.id); toast(it?`על הדג הזה כתוב ${it.es} = ${it.he}`:"לא זה"); if(audio) setTimeout(()=>say(target.es),300); } });
  };
  openSheet("בריכת הקוי: דיג מילים", "", draw);
}
// ================= stories =================
function openStories(){
  const draw=root=>{
    const d=gday();
    root.innerHTML=`${sayBlock(ART.NPCS.tanuki.draw(),"Elegí un cuento. Tocá cada frase para escucharla.","בחרי סיפור. לחצי על כל משפט כדי לשמוע אותו.",false)}
     <p class="muted">כל סיפור שמסיימים = 5 מטבעות (פעם ביום לכל סיפור). הפלוס מוסיף משפט לחזרות.</p>`+
     L.stories.map(st=>`<article class="story"><div class="row" style="justify-content:space-between"><div><h3 class="es" lang="es" dir="ltr">${esc(st.title)}</h3><div class="muted">${esc(st.he)}</div></div>${canSpeak()?`<button class="icon" data-all="${st.id}">${SPK} הכל</button>`:""}</div>
      ${st.s.map(([es,he],i)=>`<div class="row" style="flex-wrap:nowrap;align-items:start"><button class="sent" data-st="${st.id}" data-i="${i}"><span class="es" lang="es">${esc(es)}</span><div class="he">${esc(he)}</div></button><button class="ghost" data-add="${st.id}:${i}" aria-label="להוסיף לחזרות" style="padding:6px;font-weight:700">+</button></div>`).join("")}
      <button class="pri" data-done="${st.id}" ${d.stories.includes(st.id)?"disabled":""} style="margin-top:10px">${d.stories.includes(st.id)?"קראת היום":"סיימתי לקרוא"}</button></article>`).join("");
    wireSay(root,"Elegí un cuento. Tocá cada frase para escucharla.");
    root.querySelectorAll(".sent").forEach(b=>b.onclick=()=>{ const st=L.stories.find(s=>s.id===b.dataset.st); b.classList.toggle("open"); say(st.s[+b.dataset.i][0]); });
    root.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{ const [sid,i]=b.dataset.add.split(":"); const st=L.stories.find(s=>s.id===sid); addCustom(st.s[+i][0],st.s[+i][1],"סיפור"); });
    root.querySelectorAll("[data-done]").forEach(b=>b.onclick=()=>{ const d=gday(); if(d.stories.includes(b.dataset.done)) return; d.stories.push(b.dataset.done); saveG(); earn(5,b); bump("f",10); b.disabled=true; b.textContent="קראת היום"; });
    let tok=null;
    root.querySelectorAll("[data-all]").forEach(b=>b.onclick=async()=>{ const st=L.stories.find(s=>s.id===b.dataset.all); const me={}; tok=me;
      for(let i=0;i<st.s.length;i++){ if(tok!==me||!$("sheet").classList.contains("on")) break; const el=root.querySelector(`.sent[data-st="${st.id}"][data-i="${i}"]`); el&&el.classList.add("playing"); await say(st.s[i][0]); el&&el.classList.remove("playing"); await new Promise(r=>setTimeout(r,450)); } });
  };
  openSheet("יער הבמבוק: סיפורים", "", draw);
}
function addCustom(es,he,t){ es=String(es||"").trim(); he=String(he||"").trim(); if(!es) return;
  if(items().some(x=>norm(x.es)===norm(es))){ toast("כבר ברשימת החזרות"); return; }
  const id="u"+Date.now().toString(36); S.custom[id]={id,es,he,t:t||"שלי",at:Date.now()}; putCustom(id); meet(id); toast("נוסף לחזרות"); }

// ================= temple: chat =================
let chat={scene:"pet", msgs:[], busy:false, autoSpeak:true};
function chatScenes(){ const p=pet(); return [{id:"pet",he:"עם "+(p?.name||"הדמות שלי"),who:p?.name||"Sushimon",npc:null,p:`Sos ${p?.name||"un Sushimon"}, la mascota de la aprendiz: un pequeño ${p?.base||"sushi"} muy tierno, juguetón y curioso, que vive en una isla japonesa pero habla castellano rioplatense. Le hablás con cariño, le preguntás por su día y le contás tus pequeñas aventuras en la isla (el ramen de Kenji, el estanque, el templo).`},
  ].concat(Object.entries(L.people).map(([n,P])=>({id:"p-"+n,he:P.he,who:ART.NPCS[n].name,npc:n,p:P.p+` Vivís en una isla japonesa donde todos hablan castellano rioplatense. Tu amistad con la aprendiz: ${hearts(n)}/10 corazones${hearts(n)>=5?" (son muy amigas, hablale con confianza)":""}.`+(G.chatmem?.[n]?.length?"\nLo que charlaron la última vez:\n"+G.chatmem[n].join("\n"):"")}))).concat(L.chats.map(s=>({...s,npc:null}))); }
function openChat(){
  const draw=root=>{
    const scs=chatScenes(); const sc=scs.find(s=>s.id===chat.scene)||scs[0];
    if(!sample){ drawGuided(root, sc, scs, draw); return; }
    root.innerHTML=`${sc.npc?`<div class="row" style="margin-bottom:8px"><div style="width:56px">${ART.NPCS[sc.npc].draw()}</div><b class="es" lang="es">${esc(sc.who)}</b><span style="color:var(--pinkd)">${"♥".repeat(hearts(sc.npc))}</span></div>`:""}<div class="chips">${scs.map(s=>`<button aria-pressed="${s.id===sc.id}" data-sc="${s.id}">${esc(s.he)}</button>`).join("")}</div>
     <p class="muted">אפשר לכתוב או לדבר, גם לערבב עברית כשחסרה מילה. התיקונים יופיעו בעברית. כל הודעה = מטבע (עד 20 ביום).</p>
     <div class="chat" id="log">${chat.msgs.length?"":`<button class="pri" id="begin">להתחיל שיחה</button>`}${chat.msgs.map((m,i)=>m.role==="user"
      ?`<div class="msg me"><div lang="es" dir="auto">${esc(m.text)}</div>${m.fix?`<div class="fix">${esc(m.fix)}${m.better?`<div lang="es" dir="ltr" style="margin-top:4px"><b>${esc(m.better)}</b></div>`:""}</div>`:""}</div>`
      :`<div class="msg them"><div class="who" lang="es">${esc(sc.who)}</div><div lang="es" dir="ltr">${esc(m.text)}</div><div class="tr">${esc(m.he||"")}</div><div class="row" style="margin-top:4px">${canSpeak()?`<button class="ghost icon" data-say="${i}" style="padding:2px 8px;min-height:36px">${SPK}</button>`:""}<button class="ghost" data-tr="${i}" style="padding:2px 10px;min-height:36px;font-size:14px">תרגום</button></div>${(m.words||[]).length?`<div class="chips" style="margin-top:4px">${m.words.map((w,j)=>`<button data-w="${i}:${j}"><span lang="es">${esc(w.es)}</span> · ${esc(w.he)} +</button>`).join("")}</div>`:""}</div>`).join("")}${chat.busy?`<div class="msg them"><div class="muted">…</div></div>`:""}</div>
     <div class="composer">${canListen()?`<button class="icon" id="cmic" aria-label="לדבר">${MIC}</button>`:""}<input id="cin" lang="es" dir="auto" placeholder="Escribí acá…" autocomplete="off"><button class="pri" id="csend">שלח</button></div>
     <div class="row"><label class="row muted"><input type="checkbox" id="cauto" ${chat.autoSpeak?"checked":""} style="min-height:auto;width:20px;height:20px"> להקריא תשובות</label><button class="ghost" id="creset">שיחה חדשה</button></div>`;
    root.querySelectorAll("[data-sc]").forEach(b=>b.onclick=()=>{ chat.scene=b.dataset.sc; chat.msgs=[]; draw(root); });
    root.querySelector("#begin")?.addEventListener("click",()=>turn(null,root,draw));
    root.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(chat.msgs[+b.dataset.say].text,{who:sc.npc||(sc.id==="pet"?"pet":null)}));
    root.querySelectorAll("[data-tr]").forEach(b=>b.onclick=()=>b.closest(".msg").classList.toggle("open"));
    root.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ const [i,j]=b.dataset.w.split(":").map(Number); const w=chat.msgs[i].words[j]; addCustom(w.es,w.he,"משיחה"); });
    const send=()=>{ const inp=root.querySelector("#cin"); const t=inp.value.replace(/…$/,"").trim(); if(t&&!chat.busy){ inp.value=""; turn(t,root,draw); } };
    root.querySelector("#csend").onclick=send; root.querySelector("#cin").onkeydown=e=>{ if(e.key==="Enter") send(); };
    root.querySelector("#cauto").onchange=e=>{ chat.autoSpeak=e.target.checked; };
    root.querySelector("#creset").onclick=()=>{ chat.msgs=[]; draw(root); };
    const cm=root.querySelector("#cmic"); if(cm) cm.onclick=()=>{ if(cm.dataset.on){ stopListen(); return; } cm.dataset.on="1"; cm.style.background="var(--sun)"; const inp=root.querySelector("#cin"); let base=inp.value;
      listen(t=>{ base=inp.value=(base+" "+t).trim(); }, t=>{ inp.value=(base+" "+t).trim()+"…"; }, st=>{ if(st==="idle"){ delete cm.dataset.on; cm.style.background=""; inp.value=inp.value.replace(/…$/,""); } }); };
    root.querySelector("#log").lastElementChild?.scrollIntoView({block:"nearest"});
  };
  openSheet("המקדש: שיחה", "", draw);
}
// Without AI: the character asks a ready question, you answer by voice or text and compare with a model answer.
let guided=null;
function drawGuided(root, sc, scs, draw){
  const pool=L.phone.pregunta; if(!guided||guided.sc!==sc.id) guided={sc:sc.id, i:Math.floor(Math.random()*pool.length), done:null};
  const g=guided, q=pool[g.i], who=sc.npc||(sc.id==="pet"?"pet":null), svg=sc.npc?ART.NPCS[sc.npc].draw():sc.id==="pet"?petMini():ART.NPCS.kitsune.draw();
  root.innerHTML=`<div class="chips">${scs.map(s=>`<button aria-pressed="${s.id===sc.id}" data-sc="${s.id}">${esc(s.he)}</button>`).join("")}</div>
   ${sayBlock(svg,q.es,q.he,false)}
   ${g.done?`<div class="chat"><div class="msg me"><div lang="es" dir="auto">${esc(g.done.text)}</div>${g.done.r.better?`<div class="fix"><span class="muted">דוגמה לתשובה:</span> <b lang="es" dir="ltr">${esc(g.done.r.better)}</b></div>`:""}</div><div class="msg them open"><div class="who" lang="es">${esc(sc.who)}</div><div lang="es" dir="ltr">${esc(g.done.r.reply)}</div><div class="tr">${esc(g.done.r.he)}</div></div></div><button class="pri big" id="gnext">שאלה נוספת</button>`
   :`<p class="muted">${esc(q.hint)}</p><div class="composer">${canListen()?`<button class="icon" id="gmic" aria-label="לדבר">${MIC}</button>`:""}<input id="gin" lang="es" dir="auto" placeholder="Escribí acá…" autocomplete="off"><button class="pri" id="gsend">שלח</button></div>`}
   <p class="muted">${window.MM?"לשיחה חופשית עם תיקונים: הגדרות, \"שיחה חופשית עם הדמויות\".":"שיחה חופשית עובדת כשהאפליקציה פתוחה מתוך claude.ai ואת מחוברת."}</p>`;
  wireSay(root,q.es);
  root.querySelectorAll("[data-sc]").forEach(b=>b.onclick=()=>{ chat.scene=b.dataset.sc; chat.msgs=[]; draw(root); });
  root.querySelector("#gnext")?.addEventListener("click",()=>{ let n=g.i; while(n===g.i&&pool.length>1) n=Math.floor(Math.random()*pool.length); guided={sc:sc.id,i:n,done:null}; draw(root); if(S.settings.autoplay) say(pool[n].es,{who}); });
  const inp=root.querySelector("#gin"); if(!inp) return;
  const send=async()=>{ const t=inp.value.replace(/…$/,"").trim(); if(!t||g.busy) return; g.busy=true; const r=await aiReply(sc.npc||Object.keys(L.people)[0],q.es,t,q.model); g.done={text:t,r};
    const d=gday(); if(d.chat<20){ d.chat++; saveG(); earn(1,root.querySelector("#gsend")); } if(sc.npc&&friend(sc.npc).talk!==dayKey(Date.now())){ friend(sc.npc).talk=dayKey(Date.now()); addPts(sc.npc,1); }
    if(guided===g&&$("sheet").classList.contains("on")){ draw(root); say(r.reply,{who}); } };
  root.querySelector("#gsend").onclick=send; inp.onkeydown=e=>{ if(e.key==="Enter") send(); };
  const m=root.querySelector("#gmic"); if(m) m.onclick=()=>{ if(m.dataset.on){ stopListen(); return; } m.dataset.on="1"; m.style.background="var(--sun)"; let base=inp.value;
    listen(x=>{ base=inp.value=(base+" "+x).trim(); }, x=>{ inp.value=(base+" "+x).trim()+"…"; }, st=>{ if(st==="idle"){ delete m.dataset.on; m.style.background=""; inp.value=inp.value.replace(/…$/,""); } }); };
}
async function turn(userText, root, draw){
  const sc=chatScenes().find(s=>s.id===chat.scene)||chatScenes()[0];
  if(userText){ chat.msgs.push({role:"user",text:userText}); const d=gday(); if(d.chat<20){ d.chat++; saveG(); earn(1,root.querySelector("#csend")); } }
  chat.busy=true; draw(root);
  const transcript=chat.msgs.map(m=>(m.role==="user"?"Aprendiz: ":"Vos: ")+m.text).join("\n");
  const weak=Object.entries(S.cards).filter(([k,c])=>c.lapses).map(([k])=>itemById(k.split("|")[0])?.es).filter(Boolean).slice(0,12);
  const known=items().filter(it=>S.cards[it.id+"|r"]).slice(-40).map(x=>x.es);
  const prompt=`${sc.p}
La aprendiz habla hebreo, nivel intermedio-bajo (conversación simple), y quiere entender a la familia argentina de su novio.
Reglas: Hablá como una persona real de Argentina en una charla cotidiana: frases simples, lógicas y con sentido en el contexto. Nada de fantasía, exageraciones absurdas ni cosas imposibles (no tenés cien años, no volaste a la luna, no hacés magia). Si contás una anécdota, que sea realista y corta. Castellano rioplatense natural e informal con voseo (vos tenés, vos sabés; "che", "dale", "re" con moderación). 1 a 3 oraciones cortas por turno y casi siempre terminá con una pregunta. Si ella escribe en hebreo, entendé y usá la palabra en castellano.
Palabras del día (usá varias de estas, son lo que está aprendiendo HOY): ${focusEsList().join(" | ")}
Otras palabras que ya vio: ${known.join(" | ")||"(recién empieza)"}
${weak.length?"Le cuestan estas, usalas si podés: "+weak.join(" | "):""}
${transcript?"Conversación hasta ahora:\n"+transcript:"Empezá vos con un saludo y una pregunta."}

Respondé SOLO JSON: {"reply":"tu turno en castellano","he":"traducción al hebreo","fix":"${userText?"en hebreo, 1-2 frases: corrección amable del último mensaje de la aprendiz; vacío si estaba bien":""}","better":"${userText?"cómo lo diría un argentino, o vacío":""}","words":[{"es":"expresión útil de tu turno","he":"hebreo"}]}  (words: 0 a 2)`;
  try{
    const r=await sample.json(prompt,{modelTier:"default",cache:false});
    const last=chat.msgs[chat.msgs.length-1];
    if(userText&&last&&last.role==="user"){ last.fix=String(r.fix||"").trim(); last.better=String(r.better||"").trim(); if(norm(last.better)===norm(last.text)) last.better=""; }
    const words=Array.isArray(r.words)?r.words.filter(w=>w&&w.es).slice(0,3).map(w=>({es:String(w.es),he:String(w.he||"")})):[];
    chat.msgs.push({role:"assistant",text:String(r.reply||"").trim()||"¿Perdón?",he:String(r.he||""),words}); chat.busy=false; saveHot();
    if(sc.npc){ G.chatmem[sc.npc]=chat.msgs.slice(-8).map(m=>(m.role==="user"?"Ella: ":"Vos: ")+m.text); if(userText&&friend(sc.npc).talk!==dayKey(Date.now())){ friend(sc.npc).talk=dayKey(Date.now()); addPts(sc.npc,1); } saveG(); }
    if($("sheet").classList.contains("on")) draw(root); if(chat.autoSpeak) say(chat.msgs[chat.msgs.length-1].text,{who:sc.npc||(sc.id==="pet"?"pet":null)});
  }catch(e){ chat.busy=false; if(e&&e.code==="not_granted") sample=null; else toast(e&&e.code==="rate_limited"?"יותר מדי בקשות, נסי שוב עוד רגע":"משהו השתבש, נסי שוב");
    if(userText){ chat.msgs.pop(); } draw(root); if(userText) root.querySelector("#cin").value=userText; }
}

// ================= dictionary =================
let dq="", dlv=0, dtopic="";
function openDict(){
  const v=$("view-dict"); v.classList.add("on");
  document.querySelectorAll("#nav button").forEach(b=>b.dataset.n==="dict"?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  const all=items(); const topics=[...new Set(all.map(x=>x.t).filter(Boolean))];
  const list=all.filter(it=>(!dlv||it.l===dlv||(dlv===9&&!it.w)) && (!dtopic||it.t===dtopic) && (!dq||norm(it.es+" "+it.he).includes(norm(dq))||(it.he||"").includes(dq)));
  const opened=all.filter(it=>S.cards[it.id+"|r"]).length;
  v.innerHTML=`<h2>המילון שלי <span lang="es" class="es" style="font-size:16px;color:var(--soft)">Mi diccionario</span></h2>
    <p class="muted">${opened} מתוך ${all.length} כבר בלמידה · פגשת באי ${Object.keys(G.met[G.lang]||{}).length}</p>
    <input id="dq" type="search" placeholder="חיפוש בעברית או בספרדית" value="${esc(dq)}" style="width:100%">
    <div class="row" style="margin-top:8px"><select id="dlv"><option value="0">כל הרמות</option><option value="1" ${dlv===1?"selected":""}>רמה 1</option><option value="2" ${dlv===2?"selected":""}>רמה 2</option>${[3,4,5,6].map(n=>`<option value="${n}" ${dlv===n?"selected":""}>רמה ${n}</option>`).join("")}<option value="9" ${dlv===9?"selected":""}>ביטויים</option></select>
    <select id="dtopic"><option value="">כל הנושאים</option>${topics.map(t=>`<option ${t===dtopic?"selected":""}>${esc(t)}</option>`).join("")}</select></div>
    <details><summary class="muted" style="min-height:44px;display:flex;align-items:center">להוסיף מילה או ביטוי משלך</summary>
     <label class="f">בספרדית<input id="nes" lang="es" dir="ltr"></label><label class="f">בעברית<input id="nhe"></label><button class="pri" id="nadd" style="margin-top:8px">להוסיף לחזרות</button></details>
    <div class="list">${list.slice(0,300).map(it=>{ const m=mastery(it); return `<div class="it"><button class="ghost icon" data-say="${esc(it.id)}" style="padding:4px">${SPK}</button><div><div class="es" lang="es" style="font-size:17px">${esc(it.es)}</div><div class="muted">${esc(it.he)}</div></div><div><div class="mbar"><i style="width:${m}%"></i></div><small class="muted">${S.cards[it.id+"|r"]?m+"%":G.met[G.lang]?.[it.id]?"פגשת":"חדש"}</small></div></div>`; }).join("")}</div>${list.length>300?`<p class="muted">מוצגות 300 ראשונות. אפשר לחפש.</p>`:""}`;
  const q=v.querySelector("#dq"); q.oninput=e=>{ dq=e.target.value; const pos=q.selectionStart; openDict(); const n=$("dq"); n.focus(); n.setSelectionRange(pos,pos); };
  v.querySelector("#dlv").onchange=e=>{ dlv=+e.target.value; openDict(); };
  v.querySelector("#dtopic").onchange=e=>{ dtopic=e.target.value; openDict(); };
  v.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>{ const it=itemById(b.dataset.say); it&&say(it.es); });
  v.querySelector("#nadd").onclick=()=>{ addCustom(v.querySelector("#nes").value,v.querySelector("#nhe").value,"שלי"); openDict(); };
}

// ================= creator =================
function openCreator(first){
  const cur=pet()||{}; const d={name:cur.name||"Maki", base:cur.base||"nigiri", top:cur.top||"salmon", color:cur.color||"rosa", eyes:cur.eyes||"brillo", cheeks:cur.cheeks||"#ffb3c1", wear:cur.wear||{}};
  const draw=root=>{
    root.innerHTML=`${first?`<p>ברוכה הבאה לאי! כאן כולם מדברים ספרדית ארגנטינאית. קודם כל, בואי ניצור את הסושימון שלך.</p>`:""}
     <div class="preview">${ART.pet(d,"happy")}</div>
     <h3>סוג</h3><div class="opts">${[["nigiri","ניגירי"],["onigiri","אוניגירי"],["maki","מאקי"],["mochi","מוצ'י"]].map(([b,he])=>`<button data-b="${b}" aria-pressed="${d.base===b}">${ART.pet({...d,base:b,wear:{}},"ok")}<small>${he}</small></button>`).join("")}</div>
     ${d.base==="mochi"?`<h3>צבע</h3><div class="opts">${Object.entries(ART.BODY_COLORS).map(([k,c])=>`<button class="swatch" data-c="${k}" aria-pressed="${d.color===k}" style="background:${c}" aria-label="${k}"></button>`).join("")}</div>`
      :`<h3>${d.base==="nigiri"?"מה על הראש":"מילוי"}</h3><div class="opts">${[["salmon","סלמון"],["atun","טונה"],["tamago","טמאגו"],["langostino","שרימפס"],["palta","אבוקדו"]].map(([t,he])=>`<button data-t="${t}" aria-pressed="${d.top===t}" class="txt">${he}</button>`).join("")}</div>`}
     <h3>עיניים</h3><div class="opts">${[["brillo","נוצצות"],["punto","נקודות"],["feliz","מחייכות"]].map(([e,he])=>`<button class="txt" data-e="${e}" aria-pressed="${d.eyes===e}">${he}</button>`).join("")}</div>
     <h3>לחיים</h3><div class="opts">${["#ffb3c1","#ff8fab","#ffd0a8","#e3c4f5"].map(c=>`<button class="swatch" data-k="${c}" aria-pressed="${d.cheeks===c}" style="background:${c}" aria-label="צבע לחיים"></button>`).join("")}</div>
     <label class="f">שם<input id="pname" value="${esc(d.name)}" maxlength="16" lang="es" dir="auto"></label>
     <button class="pri big" id="done">${first?"¡Listo! לאי":"לשמור"}</button>`;
    root.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{ d.base=b.dataset.b; draw(root); });
    root.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ d.top=b.dataset.t; draw(root); });
    root.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ d.color=b.dataset.c; draw(root); });
    root.querySelectorAll("[data-e]").forEach(b=>b.onclick=()=>{ d.eyes=b.dataset.e; draw(root); });
    root.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ d.cheeks=b.dataset.k; draw(root); });
    root.querySelector("#pname").oninput=e=>{ d.name=e.target.value; };
    root.querySelector("#done").onclick=()=>{ d.name=(d.name||"").trim()||"Maki"; const prev=pet(); G.pets[G.lang]={...d, needs:prev?.needs||{h:70,c:70,f:70,s:80,t:Date.now()}}; G.last=Date.now(); saveG(); closeSheet(); renderHud(); enterRoom("home"); if(first) setTimeout(()=>petBubble(`¡Hola! Soy ${d.name}. ¡Tengo hambre!`,`שלום! אני ${d.name}. אני רעב/ה!`,8000),900); };
  };
  openSheet(first?"הסושימון שלך":"לעצב את הדמות", "", draw);
}

// ================= settings =================
function openSettings(){
  openSheet("הגדרות", `
    <label class="f">שפה ללמידה<select id="s-lang">${Object.values(LANGS).map(l=>`<option value="${l.code}" ${l.code===G.lang?"selected":""}>${esc(l.name)}</option>`).join("")}</select></label>
    <p class="muted">לכל שפה יש דמות והתקדמות משלה. שפות נוספות אוסיף כשתבקשי.</p>
    <label class="f">מילים חדשות ביום<select id="s-new">${[5,10,15,20,30].map(n=>`<option ${n===S.settings.newPerDay?"selected":""}>${n}</option>`).join("")}</select></label>
    <label class="f">קול<select id="s-voice"><option value="auto">אוטומטי (הכי קרוב לארגנטינאי)</option>${tts?`<option value="claude" ${S.settings.voice==="claude"?"selected":""}>הקול של Claude</option>`:""}${voices.slice().sort((a,b)=>rankVoice(a)-rankVoice(b)).map(v=>`<option value="${esc(v.voiceURI)}" ${S.settings.voice===v.voiceURI?"selected":""}>${esc(v.name)} (${esc(v.lang)})</option>`).join("")}</select></label>
    <div class="row"><button id="s-test" class="icon">${SPK} לשמוע דוגמה</button></div>
    <p class="muted">אין קול חינמי במבטא פורטניו מלא. "אוטומטי" בוחר קול ארגנטינאי אם יש בטלפון, ואם לא, קול של אמריקה הלטינית.</p>
    <label class="f">מהירות דיבור<select id="s-rate"><option value="0.8" ${S.settings.rate==0.8?"selected":""}>לאט</option><option value="1" ${S.settings.rate==1?"selected":""}>רגיל</option><option value="1.15" ${S.settings.rate==1.15?"selected":""}>מהיר כמו בבית</option></select></label>
    <label class="f row"><input type="checkbox" id="s-auto" ${S.settings.autoplay?"checked":""} style="min-height:auto;width:22px;height:22px"> להשמיע אוטומטית</label>
    <label class="f row"><input type="checkbox" id="s-listen" ${S.settings.listenFirst?"checked":""} style="min-height:auto;width:22px;height:22px"> קודם רק לשמוע, הטקסט מוסתר</label>
    <p class="muted">${db?"ההתקדמות נשמרת בחשבון שלך ומסונכרנת בין מכשירים.":"ההתקדמות נשמרת במכשיר הזה."} רמה נוכחית במשחק: ${level()}.</p><div id="s-native"></div>`,
  root=>{
    if(window.MM) MM.settings(root.querySelector("#s-native")); else exportBox(root.querySelector("#s-native"));
    root.querySelector("#s-new").onchange=e=>{ S.settings.newPerDay=+e.target.value; putSettings(); };
    root.querySelector("#s-voice").onchange=e=>{ S.settings.voice=e.target.value; putSettings(); say("Che, ¿cómo andás? Yo me llamo "+(pet()?.name||"Maki")+"."); };
    root.querySelector("#s-test").onclick=()=>say("Che, ¿cómo andás? Ayer fuimos a la playa y comimos unas empanadas riquísimas.");
    root.querySelector("#s-rate").onchange=e=>{ S.settings.rate=+e.target.value; putSettings(); };
    root.querySelector("#s-auto").onchange=e=>{ S.settings.autoplay=e.target.checked; putSettings(); };
    root.querySelector("#s-listen").onchange=e=>{ S.settings.listenFirst=e.target.checked; putSettings(); };
    root.querySelector("#s-lang").onchange=e=>{ G.lang=e.target.value; L=LANGS[G.lang]; ITEMS_CACHE=null; langOk=null; loadS(); saveG(); closeSheet(); if(!pet()) openCreator(true); else enterRoom("home"); };
  });
}

// ================= backup =================
function exportText(){ saveS(); try{ localStorage.setItem(GKEY, JSON.stringify(G)); }catch(e){}
  const data={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(k.startsWith("che-hablemos-v1")) data[k]=localStorage.getItem(k); }
  data[SKEY()]=JSON.stringify(S); data[GKEY]=JSON.stringify(G);
  return JSON.stringify({app:"mochi-mundo", v:1, at:Date.now(), partner:window.MM_PARTNER||G.partner||null, data}); }
function exportBox(box){
  box.innerHTML=`<h3>גיבוי ומעבר לאפליקציה בטלפון</h3><p class="muted">שמרי את הקובץ (או העתיקי את הטקסט), ובאפליקציה: הגדרות, "לשחזר מגיבוי".</p><div class="row"><button id="x-file">לשמור קובץ גיבוי</button><button id="x-copy">להעתיק כטקסט</button></div>`;
  box.querySelector("#x-file").onclick=async()=>{ const d=await use("downloads").catch(()=>null); if(!d){ toast("שמירת קובץ לא זמינה כאן. אפשר להעתיק כטקסט"); return; }
    try{ await d.save({filename:"mochi-mundo-backup.json", data:exportText()}); toast("הגיבוי נשמר"); }catch(e){ toast("הקובץ לא נשמר. אפשר להעתיק כטקסט"); } };
  box.querySelector("#x-copy").onclick=async()=>{ const t=exportText(); try{ await navigator.clipboard.writeText(t); toast("הגיבוי הועתק. עכשיו להדביק באפליקציה"); }
    catch(e){ const ta=document.createElement("textarea"); ta.value=t; ta.readOnly=true; ta.dir="ltr"; ta.style.width="100%"; box.appendChild(ta); ta.focus(); ta.select(); toast("סמני הכול והעתיקי"); } };
}

// ================= phone =================
function phoneState(){ return G.phone || (G.phone={day:"", msgs:[], used:{pregunta:[],audio:[]}, seq:0}); }
function phoneUnread(){ return phoneState().msgs.filter(m=>!m.read).length; }
function pickFresh(kind){ const ph=phoneState(), arr=L.phone[kind]; let free=arr.map((_,i)=>i).filter(i=>!ph.used[kind].includes(i)); if(!free.length){ ph.used[kind]=[]; free=arr.map((_,i)=>i); } const i=rnd(free); ph.used[kind].push(i); return i; }
function phoneDaily(){
  migrateHouse(); const ph=phoneState(), k=dayKey(Date.now()); if(ph.day===k) return 0; ph.day=k;
  const ppl=shuffle(Object.keys(L.people)); const n=ph.msgs.length?2:3; let made=0;
  for(let i=0;i<n;i++){ const who=ppl[i]; const r=Math.random();
    const type = r<.34?"pregunta": r<.64?"audio": r<.84?"pedido":"visita";
    const m={id:"m"+(++ph.seq)+Date.now().toString(36), n:who, type, day:k, at:Date.now()+i, read:false};
    if(type==="pregunta"||type==="audio") m.i=pickFresh(type);
    else if(type==="pedido"){ const P=L.people[who]; const food=rnd(P.fav.concat(STAPLES)); m.i=Math.floor(Math.random()*L.phone.pedido.length); m.food=food;
      const f=friend(who); if(!(f.quest&&f.quest.day===k&&f.quest.done)) f.quest={day:k, food, tpl:Math.floor(Math.random()*L.quest.ask.length), done:false, phone:m.id};
      m.task={type:"bring", done:false}; }
    else { m.i=Math.floor(Math.random()*L.phone.visita.length); m.task={type:"visit", done:false}; }
    ph.msgs.unshift(m); made++; }
  ph.msgs=ph.msgs.slice(0,40); saveG(); return made;
}
function msgText(m){ if(m.type==="quest"){ const Q=L.quests.find(q=>q.id===m.qid); return {es:Q.intro.es, he:Q.intro.he}; } const T=L.phone[m.type][m.i]; if(m.type==="pedido") return {es:T.es(L.indef(m.food)), he:T.he(L.he(m.food)), hint:T.hint, model:T.model}; return T; }
function phoneTaskDone(n, kind){ const k=dayKey(Date.now()); const m=phoneState().msgs.find(m=>m.n===n&&m.day===k&&m.task&&m.task.type===kind&&!m.task.done); if(!m) return false; m.task.done=true; saveG(); return true; }
function renderPhoneBadge(){ const b=$("phone-badge"); if(!b) return; const u=phoneUnread(); b.textContent=u; b.hidden=!u; }
let ptab="msgs";
function openPhone(focus, tab){
  let cur=focus||null; if(tab) ptab=tab;
  const draw=root=>{
    const ph=phoneState();
    if(!cur){
      const nq=L.quests.filter(Q=>G.quests?.[Q.id]&&!G.quests[Q.id].done).length;
      const chips=`<div class="chips"><button aria-pressed="${ptab==="msgs"}" data-pt="msgs">הודעות</button><button aria-pressed="${ptab==="quests"}" data-pt="quests">⭐ משימות${nq?" ("+nq+")":""}</button></div>`;
      if(ptab==="quests"){ root.innerHTML=chips+`<p class="muted">משימות של כמה שלבים עם התושבים. כל חברות חדשה פותחת משימה.</p><div class="col">${questLogHTML()}</div>`;
        root.querySelectorAll("[data-pt]").forEach(b=>b.onclick=()=>{ ptab=b.dataset.pt; draw(root); });
        root.querySelectorAll("[data-qo]").forEach(b=>b.onclick=()=>{ closeSheet(); openQuest(b.dataset.qo); });
        $("sh-title").textContent="הטלפון של "+(pet()?.name||"Sushimon"); return; }
      root.innerHTML=chips+`<p class="muted">התושבים כותבים לך בספרדית. עני בקול או בכתב: כל תשובה מקרבת אתכם ונותנת מטבעות. הודעות חדשות מגיעות כל יום.</p>
       <div class="plist">${ph.msgs.map(m=>{ const N=ART.NPCS[m.n], t=msgText(m);
        return `<button class="pmsg ${m.read?"":"new"}" data-m="${m.id}"><span class="av">${N.draw()}</span><span class="pm"><b lang="es">${esc(N.name)}</b><span class="pv" ${m.type==="audio"?"":`lang="es" dir="ltr"`}>${m.type==="audio"?"🎤 הודעה קולית":esc(t.es)}</span></span><span class="st">${m.replied?"✓":""}${m.task&&!m.task.done&&m.day===dayKey(Date.now())?"⭐":""}${m.read?"":"<i></i>"}</span></button>`; }).join("")||`<p class="muted">אין הודעות עדיין.</p>`}</div>`;
      root.querySelectorAll("[data-pt]").forEach(b=>b.onclick=()=>{ ptab=b.dataset.pt; draw(root); });
      root.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ cur=b.dataset.m; draw(root); });
      $("sh-title").textContent="הטלפון של "+(pet()?.name||"Sushimon"); return;
    }
    const m=ph.msgs.find(x=>x.id===cur); if(!m){ cur=null; return draw(root); }
    if(!m.read){ m.read=true; saveG(); renderPhoneBadge(); }
    const N=ART.NPCS[m.n], P=L.people[m.n], t=msgText(m), today=m.day===dayKey(Date.now());
    $("sh-title").textContent=N.name;
    const opts=m.type==="audio"?(m.order||(m.order=shuffle([0,1,2]))):null;
    root.innerHTML=`<button class="ghost" id="pback" style="margin-bottom:8px">→ כל ההודעות</button>
      ${sayBlock(N.draw(), t.es, t.he, m.type==="audio"&&!m.ans)}
      ${m.type==="audio"?`<h3>${esc(t.q)}</h3><div class="col">${opts.map(i=>`<button class="choice wide ${m.ans!=null?(i===0?"right":m.ans===i?"wrongx":""):""}" data-a="${i}" ${m.ans!=null?"disabled":""}>${esc(t.opts[i])}</button>`).join("")}</div>`:""}
      ${m.task?`<div class="task ${m.task.done?"done":""}">${m.task.type==="bring"?`⭐ משימה: להביא ${esc(L.he(m.food))} (<span lang="es">${esc(L.bare(m.food))}</span>) ל${esc(P.he)}`:`⭐ משימה: לבקר את ${esc(P.he)} בבית`}${m.task.done?" · בוצע ✓":today?`<button class="pri" id="pgo">ללכת לבית של ${esc(P.he)}</button>`:" · נגמר הזמן"}</div>`:""}
      ${m.type==="quest"?`<div class="task">⭐ משימה חדשה: ${esc(L.quests.find(q=>q.id===m.qid).he)}<button class="pri" id="pquest">לפתוח את המשימה</button></div>`:m.replied?`<div class="chat"><div class="msg me"><div lang="es" dir="auto">${esc(m.reply)}</div>${m.fix?`<div class="fix">${esc(m.fix)}</div>`:""}${m.better?`<div class="fix"><span class="muted">אפשר גם:</span> <b lang="es" dir="ltr">${esc(m.better)}</b></div>`:""}</div>
        ${m.resp?`<div class="msg them"><div class="who" lang="es">${esc(N.name)}</div><div lang="es" dir="ltr">${esc(m.resp)}</div><div class="tr">${esc(m.respHe||"")}</div><div class="row" style="margin-top:4px">${canSpeak()?`<button class="ghost icon" id="presp" style="padding:2px 8px;min-height:36px">${SPK}</button>`:""}<button class="ghost" id="prtr" style="padding:2px 10px;min-height:36px;font-size:14px">תרגום</button></div></div>`:m.busy?`<div class="msg them"><div class="muted">מקליד/ה…</div></div>`:""}</div>`
      :`<h3>התשובה שלך</h3><p class="muted" id="phint">${t.hint?`<button class="ghost" id="phb" style="padding:4px 10px;font-size:14px">רמז</button>`:""}</p>
        <div class="composer">${canListen()?`<button class="icon" id="pmic" aria-label="לדבר">${MIC}</button>`:""}<input id="pin" lang="es" dir="auto" placeholder="Escribí acá…" autocomplete="off"><button class="pri" id="psend">שלח</button></div>${canListen()?"":`<p class="muted kbtip">${KB_TIP}</p>`}`}`;
    wireSay(root, t.es);
    if(m.type==="audio"&&!m.heard){ m.heard=1; if(S.settings.autoplay) say(t.es); }
    root.querySelector("#pback").onclick=()=>{ cur=null; draw(root); };
    root.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.a; m.ans=i; saveG(); if(i===0){ earn(2,b); toast("נכון!"); } else toast("לא בדיוק. התשובה: "+t.opts[0]); draw(root); });
    root.querySelector("#pquest")?.addEventListener("click",()=>{ closeSheet(); openQuest(m.qid); });
    root.querySelector("#pgo")?.addEventListener("click",()=>{ closeSheet(); enterRoom("visit-"+m.n); });
    root.querySelector("#presp")?.addEventListener("click",()=>say(m.resp));
    root.querySelector("#prtr")?.addEventListener("click",e=>e.target.closest(".msg").classList.toggle("open"));
    const hb=root.querySelector("#phb"); if(hb){ let st=0; hb.onclick=()=>{ st++; root.querySelector("#phint").innerHTML=esc(t.hint)+(st>=2||!t.model?"":` <button class="ghost" id="phb2" style="padding:4px 10px;font-size:14px">דוגמה לתשובה</button>`); root.querySelector("#phb2")?.addEventListener("click",()=>{ root.querySelector("#phint").innerHTML=esc(t.hint)+`<br><b lang="es" dir="ltr">${esc(t.model)}</b>`; say(t.model); m.usedModel=1; }); }; }
    const inp=root.querySelector("#pin");
    if(inp){ const send=()=>{ const v=inp.value.replace(/…$/,"").trim(); if(v) phoneReply(m,v,root,draw); };
      root.querySelector("#psend").onclick=send; inp.onkeydown=e=>{ if(e.key==="Enter") send(); };
      const mic=root.querySelector("#pmic"); if(mic) mic.onclick=()=>{ if(mic.dataset.on){ stopListen(); return; } mic.dataset.on="1"; mic.style.background="var(--sun)"; let base=inp.value;
        listen(x=>{ base=inp.value=(base+" "+x).trim(); }, x=>{ inp.value=(base+" "+x).trim()+"…"; }, s=>{ if(s==="idle"){ delete mic.dataset.on; mic.style.background=""; inp.value=inp.value.replace(/…$/,""); } }); }; }
  };
  openSheet("הטלפון", "", draw, ()=>renderPhoneBadge());
}
async function phoneReply(m, text, root, draw){
  const t=msgText(m), P=L.people[m.n], N=ART.NPCS[m.n];
  m.reply=text; m.replied=true; m.busy=true; saveG(); earn(m.usedModel?1:3); addPts(m.n,1); draw(root);
  const fallback=()=>{ m.better=norm(t.model||"")===norm(text)?"":(t.model||""); m.resp=m.type==="pedido"?"¡Gracias! Te espero.":m.type==="visita"?"¡Buenísimo! Te espero.":"¡Qué bueno! Gracias por contarme."; m.respHe=m.type==="pregunta"?"איזה יופי! תודה שסיפרת לי.":"תודה! אני מחכה לך."; };
  if(sample){
    const prompt=`${P.p} Vivís en una isla japonesa donde todos hablan castellano rioplatense. Le mandaste a tu amiga (aprendiz de castellano, habla hebreo, nivel conversación simple) este mensaje por el celular: "${t.es}"
Ella te contestó: "${text}"
Hablá como una persona real de Argentina en una charla cotidiana: frases simples, lógicas y con sentido en el contexto. Nada de fantasía, exageraciones absurdas ni cosas imposibles (no tenés cien años, no volaste a la luna, no hacés magia). Si contás una anécdota, que sea realista y corta.
Si podés, usá en tu respuesta alguna de las palabras del día: ${focusEsList().join(" | ")}
Respondé SOLO JSON: {"fix":"en hebreo, 1-2 frases amables: si hay un error de gramática o de sentido, explicalo; si está bien, decilo en pocas palabras y elogiala","better":"cómo lo escribiría un argentino (natural, con voseo), o vacío si ya estaba perfecto","reply":"tu respuesta por chat, 1-2 oraciones cortas, rioplatense, cálida","he":"traducción al hebreo de reply"}`;
    try{ const r=await sample.json(prompt,{modelTier:"default",cache:false}); m.fix=String(r.fix||"").trim(); m.better=String(r.better||"").trim(); if(norm(m.better)===norm(text)) m.better=""; m.resp=String(r.reply||"").trim()||"¡Gracias!"; m.respHe=String(r.he||""); }
    catch(e){ if(e&&e.code==="not_granted") sample=null; fallback(); }
  } else fallback();
  m.busy=false; saveG(); if($("sheet").classList.contains("on")) draw(root); if(S.settings.autoplay) say(m.resp);
}

// ================= talk to your Sushimon (commands) =================
const CMD_T={mesa:{x:22,y:64,w:30,h:22},cama:{x:79,y:62,w:32,h:22},sillon:{x:50,y:40,w:24,h:22},planta:{x:9,y:40,w:16,h:26},caja:{x:52,y:88,w:16,h:15}};
const CMD_SPOTS=[[38,72],[64,74],[30,90],[74,92],[13,82],[90,82],[40,56],[66,52]];
function cmdName(o){ const [kind,col]=o.split("_"); const C=L.cmd; const f=C.gender[kind]==="f"; return (f?"la ":"el ")+L.bare(kind)+(col?" "+L.colors[col][f?1:0]:""); }
function cmdHe(o){ const [kind,col]=o.split("_"); const f=(L.cmd.heG||L.cmd.gender)[kind]==="f"; return L.cmd.he[kind]+(col?" "+L.cmd.heCol[col][f?1:0]:""); }
function deDel(s){ return s.replace(/\bde el\b/g,"del").replace(/\ba el\b/g,"al"); }
function cmdEs(g){ const C=L.cmd;
  if(C.acts[g.act]) return C.acts[g.act][0]+".";
  const o=cmdName(g.obj);
  if(g.act==="take") return "Agarrá "+o+".";
  if(g.act==="bring") return "Traeme "+o+".";
  if(g.act==="eat") return "Comete "+o+".";
  if(g.act==="throw") return "Tirá "+o+".";
  if(g.act==="put") return deDel("Poné "+o+" "+C.esPrep[g.prep]+" "+C.esTarget[g.target]+".");
  return ""; }
function cmdHeGoal(g){ const C=L.cmd, pn=pet()?.name||"Sushimon";
  if(C.acts[g.act]) return `תגידי ל-${pn} ${C.acts[g.act][1]}`;
  const o=cmdHe(g.obj);
  if(g.act==="take") return `תגידי ל-${pn} לקחת את ${o}`;
  if(g.act==="bring") return `תגידי ל-${pn} להביא לך את ${o}`;
  if(g.act==="eat") return `תגידי ל-${pn} לאכול את ${o}`;
  if(g.act==="throw") return `תגידי ל-${pn} לזרוק את ${o}`;
  const t=C.he[g.target]; return `תגידי ל-${pn} לשים את ${o} ${g.prep==="under"?C.hePrep.under+t.replace(/^ה/,""):C.hePrep[g.prep]+t}`; }
function cmdParse(raw, st){
  const C=L.cmd, s=" "+norm(raw)+" ", out={tips:[]};
  const pri=["put","bring","take","throw","eat","go","sleep","sit","jump","dance","spin","wave","come"];
  const found=C.verbs.filter(([re])=>re.test(s)).map(v=>v[1]); out.act=pri.find(a=>found.includes(a))||null;
  if(/\bpor favor|porfa|porfis\b/.test(s)) out.polite=true;
  // object
  let kind=Object.keys(C.objs).find(k=>C.objs[k].test(s)); let col=Object.keys(C.colors).find(c=>C.colors[c].test(s));
  if(kind){ const cands=st.objs.filter(o=>o.id.split("_")[0]===kind&&!o.gone);
    if(col){ const g=C.gender[kind]; const m=s.match(C.colors[col]); if(m&&col!=="azul"&&col!=="verde"){ const end=m[0].slice(-1); if((g==="f"&&end==="o")||(g==="m"&&end==="a")) out.tips.push(`${L.bare(kind)} ${g==="f"?"היא נקבה":"הוא זכר"}, אז אומרים: ${cmdName(kind+"_"+col)}`); } }
    const pick=col?cands.find(o=>o.id===kind+"_"+col):cands.length===1?cands[0]:null;
    if(!pick) out.ask=cands.length>1&&!col?"which":"missing"; else out.obj=pick.id; out.kind=kind; }
  else if(C.pron.test(s)&&(st.held||st.last)) out.obj=st.held||st.last;
  // target & prep
  let target=Object.keys(C.targets).find(k=>k!=="me"&&C.targets[k].test(s));
  if(target){ out.target=target; const p=C.preps.find(([re])=>re.test(s)); out.prep=p?p[1]:null; if(out.prep==="onin") out.prep=target==="caja"?"in":"on"; if(out.prep==="in"&&target!=="caja") out.prep="on"; }
  if(C.targets.me.test(s)&&(out.act==="put"||out.act==="take")&&!target) out.act="bring";
  if(/\b(poner|agarrar|traer|saltar|bailar|dormir|sentarse|tirar|girar|venir)\b/.test(s)&&!/\b(quiero que|podes|vas a|anda a)\b/.test(s)) out.tips.push("כשמבקשים ממישהו, בארגנטינה משתמשים בציווי: Poné, Agarrá, Traeme, Saltá…");
  if(/\b(pon|ven|ten|sal)\b/.test(s)) out.tips.push("בספרדית ארגנטינאית (vos) אומרים Poné / Vení, לא Pon / Ven.");
  return out;
}
let CMD=null;
function cmdNew(){
  const objs=shuffle(["pelota_rojo","pelota_azul","manzana","peluche","banana","pelota_verde"]).slice(0,4);
  if(!objs.some(o=>o.startsWith("pelota"))) objs[0]="pelota_rojo";
  const spots=shuffle(CMD_SPOTS); return {objs:objs.map((id,i)=>({id,x:spots[i][0],y:spots[i][1]})), pet:[50,74], held:null, last:null, mode:"goal", goal:null, round:0, ok:0, hints:0, coins:0};
}
function cmdGoal(){
  const st=CMD, w=(G.cmd?.wins)||0, r=Math.random(), live=st.objs.filter(o=>!o.gone);
  const simple=()=>({act:rnd(Object.keys(L.cmd.acts))});
  if(w<4&&r<.45) return simple();
  const o=rnd(live); if(!o) return simple();
  if(w<4) return {act:rnd(["take","bring"]),obj:o.id};
  if(r<.15) return simple();
  if(r<.3) return {act:rnd(["take","bring","throw",o.id==="manzana"||o.id==="banana"?"eat":"bring"]),obj:o.id};
  const preps=w<10?["on","under"]:["on","under","beside","behind","front","in"];
  let prep=rnd(preps), target=prep==="in"?"caja":rnd(Object.keys(CMD_T).filter(t=>t!=="caja"||prep!=="under"));
  return {act:"put",obj:o.id,prep,target};
}
function cmdSame(p,g){ if(!p||p.act!==g.act) return false; if(L.cmd.acts[g.act]) return true; if(p.obj!==g.obj) return false; if(g.act!=="put") return true; return p.target===g.target&&p.prep===g.prep; }
function cmdDest(prep,t){ const T=CMD_T[t];
  switch(prep){ case "under": return [T.x, T.y-1, -1]; case "on": return [T.x, T.y-T.h*.62, 1]; case "in": return [T.x, T.y-T.h*.42, -1];
    case "beside": return [T.x+(T.x<55?T.w*.62:-T.w*.62), T.y+2, 1]; case "behind": return [T.x+3, T.y-T.h*.4, -1]; case "front": return [T.x, T.y+9, 1]; } return [T.x,T.y,1]; }
function openCmd(){
  CMD=cmdNew(); CMD.goal=cmdGoal(); const pn=pet()?.name||"Sushimon";
  const stageHTML=()=>`<div class="cmdbox" id="cbox"><svg viewBox="0 0 300 200" preserveAspectRatio="none" class="cbg"><rect width="300" height="86" fill="#fff3f6"/><rect y="86" width="300" height="114" fill="#f6e2c8"/><path d="M0 86h300" stroke="#e9c9a8" stroke-width="3"/><rect x="200" y="18" width="50" height="40" rx="6" fill="#bfe4fb" stroke="#fff" stroke-width="4"/></svg>
    ${Object.entries(CMD_T).map(([k,T])=>`<div class="ct" style="left:${T.x}%;top:${T.y}%;width:${T.w}%;z-index:${Math.round(T.y)}">${ART.ITEMS[k]}</div>`).join("")}
    ${CMD.objs.filter(o=>!o.gone).map(o=>`<div class="co" data-o="${o.id}" style="left:${o.x}%;top:${o.y}%;z-index:${Math.round(o.y)+1}">${ART.ITEMS[o.id]}</div>`).join("")}
    <div class="cp" id="cpet" style="left:${CMD.pet[0]}%;top:${CMD.pet[1]}%;z-index:${CMD.pet[1]+2}"><div class="in">${petMini()}</div></div><span class="cb" id="cbub" hidden></span></div>`;
  const draw=root=>{ const st=CMD;
    root.innerHTML=`<div class="chips"><button aria-pressed="${st.mode==="goal"}" data-mode="goal">משימות</button><button aria-pressed="${st.mode==="free"}" data-mode="free">משחק חופשי</button></div>
      ${stageHTML()}
      <div id="cgoal">${st.mode==="goal"?(st.round>=5?`<h3>כל הכבוד! ${st.ok}/5 הצליחו · +${st.coins} מטבעות</h3><button class="pri" id="cagain">עוד סיבוב</button>`:`<div class="row" style="justify-content:space-between"><b>${st.round+1}/5 · ${esc(cmdHeGoal(st.goal))}</b></div><p class="muted" id="chint"><button class="ghost" id="chb" style="padding:4px 10px;font-size:14px">רמז</button></p>`):`<p class="muted">תגידי ל-${esc(pn)} כל מה שבא לך, והוא ינסה לעשות את זה. למשל: <span lang="es" dir="ltr">Poné el peluche arriba de la cama.</span></p>`}</div>
      <div class="composer">${canListen()?`<button class="icon" id="cmic" aria-label="לדבר">${MIC}</button>`:""}<input id="cin" lang="es" dir="auto" placeholder="Decile algo…" autocomplete="off"><button class="pri" id="csend">שלח</button></div>${canListen()?"":`<p class="muted kbtip">${KB_TIP}</p>`}
      <div id="ctips"></div>
      <details><summary class="muted" style="min-height:40px;display:flex;align-items:center">מילים שימושיות</summary><div class="chips">${L.cmd.wordBank.map(w=>`<button data-wb="${esc(w)}" lang="es">${esc(w)}</button>`).join("")}</div></details>`;
    root.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{ st.mode=b.dataset.mode; draw(root); });
    root.querySelector("#cagain")?.addEventListener("click",()=>{ CMD={...cmdNew(),mode:"goal"}; CMD.goal=cmdGoal(); draw(root); });
    const hb=root.querySelector("#chb"); if(hb){ let n=0; hb.onclick=()=>{ n++; st.hinted=true; const es=cmdEs(st.goal); const words=es.replace(/\.$/,"").split(" ");
      root.querySelector("#chint").innerHTML=n===1?`מתחילים ב: <b lang="es" dir="ltr">${esc(words[0])}…</b> <button class="ghost" id="chb2" style="padding:4px 10px;font-size:14px">עוד רמז</button>`:""; 
      root.querySelector("#chb2")?.addEventListener("click",()=>{ root.querySelector("#chint").innerHTML=`<b lang="es" dir="ltr">${esc(es)}</b>`; say(es); }); }; }
    root.querySelectorAll("[data-wb]").forEach(b=>b.onclick=()=>say(b.dataset.wb.split(" / ")[0]));
    const inp=root.querySelector("#cin");
    const send=()=>{ const v=inp.value.replace(/…$/,"").trim(); if(!v||st.busy) return; inp.value=""; cmdRun(v,root,draw); };
    root.querySelector("#csend").onclick=send; inp.onkeydown=e=>{ if(e.key==="Enter") send(); };
    const mic=root.querySelector("#cmic"); if(mic) mic.onclick=()=>{ if(mic.dataset.on){ stopListen(); return; } mic.dataset.on="1"; mic.style.background="var(--sun)"; inp.value="";
      listen(x=>{ inp.value=x.trim(); stopListen(); send(); }, x=>{ inp.value=x+"…"; }, s=>{ if(s==="idle"){ delete mic.dataset.on; mic.style.background=""; } }); };
  };
  openSheet("הוראות ל-"+pn, "", draw, ()=>{ if(CMD&&CMD.coins) bump("f",15); });
}
const wait = ms => new Promise(r=>setTimeout(r,ms));
async function cmdRun(text, root, draw){
  const st=CMD, box=root.querySelector("#cbox"), pe=box.querySelector("#cpet"), C=L.cmd;
  const bub=(es,ms)=>{ const b=box.querySelector("#cbub"); b.textContent=es; b.hidden=false; say(es); clearTimeout(bub.h); bub.h=setTimeout(()=>{ b.hidden=true; },ms||3500); };
  const objPos=id=>st.objs.find(o=>o.id===id);
  const move=async(x,y)=>{ const d=Math.hypot(x-st.pet[0],y-st.pet[1]); const t=Math.max(.3,Math.min(1.2,d/50)); pe.style.transitionDuration=t+"s"; pe.querySelector(".in").style.transform=`scaleX(${x<st.pet[0]?-1:1})`; st.pet=[x,y]; pe.style.left=x+"%"; pe.style.top=y+"%"; pe.style.zIndex=Math.round(y)+2;
    if(st.held){ const ho=objPos(st.held); ho.x=x; ho.y=y-14; const o=box.querySelector(`[data-o="${st.held}"]`); o.style.transitionDuration=t+"s"; o.style.left=x+"%"; o.style.top=(y-14)+"%"; o.style.zIndex=Math.round(y)+3; } pe.classList.add("walk"); await wait(t*1000+60); pe.classList.remove("walk"); };
  const anim=async(cls,ms)=>{ pe.classList.add(cls); await wait(ms||900); pe.classList.remove(cls); };
  const p=cmdParse(text, st); st.busy=true;
  const tips=root.querySelector("#ctips"); tips.innerHTML=`<div class="msg me" style="margin:6px 0"><div lang="es" dir="auto">${esc(text)}</div>${p.tips.map(t=>`<div class="fix">${esc(t)}</div>`).join("")}</div>`;
  let did=null, msg="";
  try{
    if(!p.act){ bub(rnd(C.confused)); await anim("shrug",800); }
    else if(C.acts[p.act]){
      if(p.act==="sleep"){ await move(CMD_T.cama.x, CMD_T.cama.y-12); pe.style.zIndex=CMD_T.cama.y+2; await anim("sleep",1600); }
      else if(p.act==="sit"){ await move(CMD_T.sillon.x, CMD_T.sillon.y-4); pe.style.zIndex=CMD_T.sillon.y+2; await anim("sit",1200); }
      else if(p.act==="come"){ await move(50,96); }
      else await anim(p.act,1100);
      did={act:p.act}; msg=C.done[p.act];
    }
    else if(p.act==="go"&&p.target){ const T=CMD_T[p.target]; await move(T.x+(T.x<50?T.w*.6:-T.w*.6), Math.min(96,T.y+4)); did={act:"go"}; msg=deDel("Fui a "+C.esTarget[p.target]+"."); }
    else if(p.ask==="which"){ bub(C.which(L.bare(p.kind))); await anim("shrug",800); }
    else if(!p.obj){ bub("¿Qué cosa? No sé cuál."); await anim("shrug",800); }
    else {
      const o=objPos(p.obj), oe=box.querySelector(`[data-o="${p.obj}"]`);
      if(st.held!==p.obj){ await move(o.x+(o.x<50?6:-6), Math.max(o.y,58)); if(st.held&&st.held!==p.obj){ const h=objPos(st.held); h.x=st.pet[0]+4; h.y=st.pet[1]; const he=box.querySelector(`[data-o="${st.held}"]`); he.style.left=h.x+"%"; he.style.top=h.y+"%"; } st.held=p.obj; await move(st.pet[0],st.pet[1]); }
      st.last=p.obj; const nm=cmdName(p.obj);
      if(p.act==="take"){ msg="¡Listo! Agarré "+nm+"."; did={act:"take",obj:p.obj}; }
      else if(p.act==="bring"){ await move(50,96); msg="¡Acá tenés "+nm+"!"; did={act:"bring",obj:p.obj}; st.held=null; o.x=44; o.y=96; oe.style.left="44%"; oe.style.top="96%"; }
      else if(p.act==="eat"){ if(!/manzana|banana/.test(p.obj)){ msg="¡Eso no se come! 😝"; } else { st.held=null; oe.style.transition="opacity .5s, scale .5s"; oe.style.opacity=0; oe.style.scale=.3; o.gone=true; await anim("dance",700); msg="¡Mmm, qué rico! Me comí "+nm+"."; did={act:"eat",obj:p.obj}; bump("h",5); } }
      else if(p.act==="throw"){ st.held=null; const [nx,ny]=rnd(CMD_SPOTS.filter(([x])=>Math.abs(x-st.pet[0])>20)); o.x=nx; o.y=ny; oe.style.transitionDuration=".7s"; oe.style.left=nx+"%"; oe.style.top=ny+"%"; oe.style.zIndex=Math.round(ny)+1; await wait(750); msg="¡Allá va! Tiré "+nm+"."; did={act:"throw",obj:p.obj}; }
      else if(p.act==="put"){
        if(!p.target){ msg=C.where; }
        else { const prep=p.prep||"on"; const [dx,dy,z]=cmdDest(prep,p.target); const T=CMD_T[p.target];
          await move(dx+(dx<50?8:-8), Math.min(96,Math.max(T.y+2,58))); st.held=null; o.x=dx; o.y=dy; oe.style.transitionDuration=".45s"; oe.style.left=dx+"%"; oe.style.top=dy+"%"; oe.style.zIndex=z<0?Math.round(T.y)-1:Math.round(T.y)+1; await wait(480);
          msg=deDel("¡Listo! Puse "+nm+" "+C.esPrep[prep]+" "+C.esTarget[p.target]+"."); did={act:"put",obj:p.obj,prep,target:p.target}; if(!p.prep) p.tips.push("לא אמרת איפה בדיוק, אז שמתי מעל. אפשר: debajo de / al lado de / adentro de"); }
      }
      if(msg) bub(msg,4000);
    }
    if(p.polite) setTimeout(()=>bub(C.polite,2500),2200);
    if(p.tips.length) tips.innerHTML=`<div class="msg me" style="margin:6px 0"><div lang="es" dir="auto">${esc(text)}</div>${p.tips.map(t=>`<div class="fix">${esc(t)}</div>`).join("")}</div>`;
    const d=gday();
    if(st.mode==="goal"&&st.round<5){
      if(did&&cmdSame(did,st.goal)){ const c=st.hinted?1:3; st.ok++; st.coins+=c; earn(c,root.querySelector("#csend")); G.cmd=G.cmd||{}; G.cmd.wins=(G.cmd.wins||0)+1; saveG(); toast("¡Muy bien! "+cmdEs(st.goal));
        await wait(1800); st.round++; st.hinted=false; if(st.round<5){ st.goal=cmdGoal(); } else { bump("f",10); } st.busy=false; draw(root); return; }
      else if(did){ st.miss=(st.miss||0)+1; tips.insertAdjacentHTML("beforeend",`<div class="fix">${esc(pet()?.name||"")} עשה משהו אחר. נסי שוב, או לחצי על רמז.</div>`); if(st.miss>=3){ st.miss=0; tips.insertAdjacentHTML("beforeend",`<div class="fix">אפשר להגיד: <b lang="es" dir="ltr">${esc(cmdEs(st.goal))}</b></div>`); st.hinted=true; } }
    } else if(did&&(d.cmd||0)<15){ d.cmd=(d.cmd||0)+1; saveG(); earn(1,root.querySelector("#csend")); }
  } finally { st.busy=false; }
}

// ================= story quests & friendship tiers =================
function tierOf(n){ const h=hearts(n); let t=L.tiers[0]; for(const x of L.tiers) if(h>=x.h) t=x; return t; }
function nextTier(n){ const h=hearts(n); return L.tiers.find(x=>x.h>h)||null; }
function questsTick(){
  G.quests=G.quests||{}; const k=dayKey(Date.now());
  for(const Q of L.quests){ if(G.quests[Q.id]||hearts(Q.owner)<Q.req) continue;
    if(G.qday===k && Object.keys(G.quests).length) return;
    G.quests[Q.id]={step:0,day:k}; G.qday=k;
    phoneState().msgs.unshift({id:"q"+Q.id+Date.now().toString(36), n:Q.from, type:"quest", qid:Q.id, day:k, at:Date.now(), read:false});
    saveG(); renderPhoneBadge(); setTimeout(()=>toast("📱 "+ART.NPCS[Q.from].name+": הודעה חדשה, משימה חדשה ⭐"),2600); return; }
}
function questAt(n){ for(const Q of L.quests){ const st=G.quests?.[Q.id]; if(!st||st.done) continue; const s=Q.steps[st.step]; if(s&&s.at===n) return Q; } return null; }
function questDone(Q){
  const st=G.quests[Q.id], R0=Q.reward; st.done=true; st.at=Date.now();
  earn(R0.coins); for(const [n,v] of Object.entries(R0.pts||{})) addPts(n,v);
  if(R0.furn) G.furn.push({u:R0.furn+Date.now().toString(36), id:R0.furn, room:null, x:50, y:70});
  for(const [f,c] of Object.entries(R0.food||{})) G.fridge[f]=(G.fridge[f]||0)+c;
  bump("f",20); saveG();
}
function questAdvance(Q){ const st=G.quests[Q.id], s=Q.steps[st.step]; st.step++; st.tries=0; delete st.order; saveG();
  if(s.after){ toast(s.after.es); setTimeout(()=>say(s.after.es),300); }
  if(st.step>=Q.steps.length) questDone(Q); }
function renderStep(el, Q, redraw){
  const st=G.quests[Q.id], s=Q.steps[st.step], who=ART.NPCS[s.at||Q.from];
  const sb=sayBlock(who.draw(), s.es, s.he, S.settings.listenFirst&&canSpeak()&&s.t==="listen");
  if(s.t==="listen"||s.t==="choose"){
    const order=st.order||(st.order=shuffle(s.opts.map((_,i)=>i)));
    el.innerHTML=`${sb}<h3>${esc(s.q)}</h3><div class="col">${order.map(i=>`<button class="choice wide" data-qa="${i}" ${s.t==="choose"?'lang="es" dir="ltr"':""}>${esc(s.opts[i])}</button>`).join("")}</div>`;
    wireSay(el, s.es); if(S.settings.autoplay) say(s.es);
    el.querySelectorAll("[data-qa]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.qa;
      if(i!==0){ b.classList.add("wrongx"); toast(s.t==="choose"?"Mmm… no sé si le va a gustar. קראי שוב את הרמז.":"לא בדיוק. הקשיבי שוב 🎧"); return; }
      if(s.cost){ if(G.coins<s.cost){ toast("חסרים מטבעות. צריך "+s.cost); return; } G.coins-=s.cost; renderHud(); }
      b.classList.add("right"); questAdvance(Q); setTimeout(redraw,700); });
  } else if(s.t==="bring"){
    const have=STAPLES.includes(s.item)||(G.fridge[s.item]||0)>0;
    const opts=shuffle(STAPLES.concat(EATS.filter(t=>G.fridge[t]>0)).filter(x=>x!==s.item)).slice(0,5).concat(have?[s.item]:[]);
    el.innerHTML=`${sb}${have?`<p class="muted">מה ${esc(who.name)} ביקש/ה?</p><div class="choices">${shuffle(opts).map(id=>`<button class="choice" data-qg="${id}">${ART.ITEMS[id]}<span class="es" lang="es">${esc(L.bare(id))}</span></button>`).join("")}</div>`
      :`<p class="muted">אין לך את זה במקרר. אפשר לקנות בשוק (לשונית אוכל) ולחזור.</p><button class="pri" id="qmarket">🛒 לשוק ולחזור אל ${esc(who.name)}</button>`}`;
    wireSay(el, s.es); if(S.settings.autoplay) say(s.es);
    el.querySelector("#qmarket")?.addEventListener("click",()=>{ const vn=s.at; closeSheet(); openShop({n:vn,atMyHome:false,food:s.item,es:s.es,he:s.he}); });
    el.querySelectorAll("[data-qg]").forEach(b=>b.onclick=()=>{ const id=b.dataset.qg;
      if(id!==s.item){ b.classList.add("wrongx"); const m="No, eso es "+L.noun(id)+"."; say(m); toast(m+" ("+L.he(id)+")"); return; }
      if(EATS.includes(id)) G.fridge[id]--; b.classList.add("right"); meet(wordFor(L.noun(id))?.id||""); questAdvance(Q); setTimeout(redraw,900); });
  } else if(s.t==="say"){
    el.innerHTML=`${sb}<h3>${esc(s.prompt)}</h3>${(st.tries||0)>=2?`<div class="say"><div class="txt"><div class="es" lang="es" dir="ltr">${esc(s.target)}</div><div class="row">${canSpeak()?`<button class="ghost icon" id="qtsay" style="padding:4px 8px">${SPK}</button>`:""}</div></div></div>`:""}
      <div class="composer">${canListen()?`<button class="icon" id="qmic" aria-label="לדבר">${MIC}</button>`:""}<input id="qin" lang="es" dir="auto" placeholder="Escribí acá…" autocomplete="off"><button class="pri" id="qsend">שלח</button></div>${canListen()?"":`<p class="muted kbtip">${KB_TIP}</p>`}<div id="qfb"></div>`;
    wireSay(el, s.es); if(S.settings.autoplay) say(s.es);
    el.querySelector("#qtsay")?.addEventListener("click",()=>say(s.target));
    const inp=el.querySelector("#qin");
    const check=()=>{ const v=inp.value.replace(/…$/,"").trim(); if(!v) return; const n=norm(v);
      const ok=similarity(v,s.target)>=.6||s.keys.every(k=>n.includes(k));
      if(ok){ earn((st.tries||0)?2:4,el.querySelector("#qsend")); el.querySelector("#qfb").innerHTML=`<div class="fix">¡Perfecto! ${s.tip?esc(s.tip):""}</div>`; questAdvance(Q); setTimeout(redraw,1600); }
      else { st.tries=(st.tries||0)+1; saveG(); if(st.tries>=2) redraw(); else el.querySelector("#qfb").innerHTML=`<div class="fix">כמעט! נסי שוב. ${esc(s.tip||"")}</div>`; } };
    el.querySelector("#qsend").onclick=check; inp.onkeydown=e=>{ if(e.key==="Enter") check(); };
    const mic=el.querySelector("#qmic"); if(mic) mic.onclick=()=>{ if(mic.dataset.on){ stopListen(); return; } mic.dataset.on="1"; mic.style.background="var(--sun)"; inp.value="";
      listen(x=>{ inp.value=x.trim(); stopListen(); check(); }, x=>{ inp.value=x+"…"; }, z=>{ if(z==="idle"){ delete mic.dataset.on; mic.style.background=""; } }); };
  }
}
function questLogHTML(){
  return L.quests.map(Q=>{ const st=G.quests?.[Q.id], O=ART.NPCS[Q.owner];
    if(!st) return `<div class="qcard locked"><b>🔒 ${esc(Q.he)}</b><small class="muted">נפתח כשיש ${Q.req} לבבות עם ${esc(L.people[Q.owner].he)} (עכשיו ${hearts(Q.owner)})</small></div>`;
    if(st.done) return `<div class="qcard done"><b>✓ ${esc(Q.he)}</b><small class="muted">הושלם</small></div>`;
    const s=Q.steps[st.step];
    return `<div class="qcard"><b>⭐ ${esc(Q.he)}</b><div class="progress"><i style="width:${Math.round(100*st.step/Q.steps.length)}%"></i></div><small>שלב ${st.step+1}/${Q.steps.length}: ${esc(s.goal)}</small><button class="pri" data-qo="${Q.id}">להמשיך</button></div>`; }).join("");
}
function openQuest(id){
  const Q=L.quests.find(q=>q.id===id); if(!Q) return;
  const draw=root=>{ const st=G.quests?.[Q.id]; if(!st){ root.innerHTML=`<p class="muted">המשימה עוד לא נפתחה.</p>`; return; }
    if(st.done){ const R0=Q.reward; root.innerHTML=`<h3>🎉 ¡Lo lograste!</h3><p>סיימת את "${esc(Q.he)}".</p><p>קיבלת ${R0.coins} מטבעות${R0.furn?`, ו${esc(L.he(R0.furn))} (<span lang="es">${esc(L.bare(R0.furn))}</span>) מחכה לך במחסן של הבית`:""}${R0.food?", ועוגה במקרר":""}. החברות התחזקה ♥</p><div class="row">${R0.furn?`<span style="width:80px">${ART.ITEMS[R0.furn]}</span>`:""}</div>`; return; }
    const s=Q.steps[st.step];
    root.innerHTML=`<div class="qsteps">${Q.steps.map((x,i)=>`<div class="${i<st.step?"ok":i===st.step?"cur":""}">${i<st.step?"✓":i===st.step?"⭐":"○"} ${esc(x.goal)}</div>`).join("")}</div>
      ${st.step===0?sayBlock(ART.NPCS[Q.from].draw(),Q.intro.es,Q.intro.he,false):""}<div id="qstep"></div>`;
    if(st.step===0) wireSay(root, Q.intro.es);
    const el=root.querySelector("#qstep");
    if(s.at){ const P=L.people[s.at]; el.innerHTML=`<div class="task">⭐ ${esc(s.goal)}<button class="pri" id="qgo">ללכת לבית של ${esc(P.he)}</button></div>`; el.querySelector("#qgo").onclick=()=>{ closeSheet(); enterRoom("visit-"+s.at); }; }
    else renderStep(el, Q, ()=>draw(root));
  };
  openSheet(Q.he, "", draw);
}

// ================= kitchen: cooking =================
function openCook(){
  const C=L.cook; G.recipes=G.recipes||{};
  let cur=null, si=0, bowl={}, num=null, miss=0;
  const owned=r=>!r.cost||G.recipes[r.id];
  const draw=root=>{
    if(!cur){
      root.innerHTML=`${sayBlock(ART.NPCS.nigiri.draw(),"¿Cocinamos algo rico? Elegí una receta.","נבשל משהו טעים? בחרי מתכון.",false)}
       <p class="muted">המתכון כתוב בספרדית, בציווי כמו שמדברים בארגנטינה (Cortá, Batí, Agregá…). מקשיבים, בוחרים מצרכים וכמות, ולוחצים על הפעולה הנכונה. המנה נכנסת למקרר.</p>
       <div class="col">${C.recipes.map(r=>`<div class="qcard ${owned(r)?"":"locked"}"><div class="row" style="flex-wrap:nowrap"><span style="width:56px;flex:none">${ART.ITEMS[r.dish]}</span><div style="flex:1"><b lang="es">${esc(r.es)}</b><br><small class="muted">${esc(r.he)} · ${r.steps.length} שלבים${G.recipes[r.id+"_n"]?" · בישלת "+G.recipes[r.id+"_n"]+" פעמים":""}</small></div>
         ${owned(r)?`<button class="pri" data-r="${r.id}">לבשל</button>`:`<button class="pri" data-buyr="${r.id}" ${G.coins<r.cost?"disabled":""}><span class="price"><i></i>${r.cost}</span></button>`}</div></div>`).join("")}</div>`;
      wireSay(root,"");
      root.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ cur=C.recipes.find(r=>r.id===b.dataset.r); si=0; bowl={}; num=null; miss=0; draw(root); });
      root.querySelectorAll("[data-buyr]").forEach(b=>b.onclick=()=>{ const r=C.recipes.find(x=>x.id===b.dataset.buyr); if(G.coins<r.cost) return; G.coins-=r.cost; G.recipes[r.id]=1; saveG(); renderHud(); say("¡Receta nueva! "+r.es); draw(root); });
      return;
    }
    const r=cur;
    if(si>=r.steps.length){
      root.innerHTML=`<div style="width:120px;margin:10px auto">${ART.ITEMS[r.dish]}</div><h3 style="text-align:center" lang="es">¡Qué rico! ${esc(r.es)}</h3><p style="text-align:center">${r.n} מנות של ${esc(L.he(r.dish))} נכנסו למקרר. אפשר להאכיל את ${esc(pet()?.name||"")} או לתת במתנה לחברים.</p><button class="pri big" id="cback">עוד מתכון</button>`;
      root.querySelector("#cback").onclick=()=>{ cur=null; draw(root); }; return;
    }
    const s=r.steps[si];
    const ings=[...new Set(Object.keys(s.ing||{}).concat(r.steps.flatMap(x=>Object.keys(x.ing||{}))))];
    const shelf=shuffle([...new Set(ings.concat(shuffle(C.pantry.filter(x=>!ings.includes(x))).slice(0,Math.max(3,8-ings.length))))]).slice(0,10);
    if(!draw.shelf||draw.shelfFor!==r.id+si) { draw.shelf=shelf; draw.shelfFor=r.id+si; }
    root.innerHTML=`<div class="progress"><i style="width:${Math.round(100*si/r.steps.length)}%"></i></div>
      <p class="muted" style="margin:4px 0" lang="es">${esc(r.es)} · ${si+1}/${r.steps.length}</p>
      ${sayBlock("",s.es,s.he,S.settings.listenFirst&&canSpeak())}
      <h3>מצרכים <small class="muted">(לחיצה מוסיפה, עוד לחיצה מוסיפה עוד)</small></h3>
      <div class="shelf">${draw.shelf.map(id=>`<button class="ing ${bowl[id]?"on":""}" data-i="${id}">${ART.ITEMS[id]}<span lang="es">${esc(L.bare(id))}</span>${bowl[id]?`<b class="cnt">${bowl[id]}</b>`:""}</button>`).join("")}</div>
      <div class="row" style="margin:6px 0"><span class="muted">בקערה:</span> ${Object.keys(bowl).length?Object.entries(bowl).map(([k,n])=>`<span lang="es">${n}× ${esc(L.bare(k))}</span>`).join(", "):`<span class="muted">ריק</span>`} <button class="ghost" id="cclear" style="padding:2px 10px;min-height:34px">לרוקן</button></div>
      <h3>כמה? <small class="muted">(דקות או פעמים, רק אם נאמר)</small></h3>
      <div class="chips">${C.nums.map(n=>`<button data-n="${n}" aria-pressed="${num===n}">${n}</button>`).join("")}</div>
      <h3>מה עושים?</h3>
      <div class="acts">${Object.entries(C.acts).map(([a,e])=>`<button data-act="${a}"><span>${e}</span><span lang="es">${esc(C.actEs[a]||a)}</span></button>`).join("")}</div>
      <div id="cfb"></div>`;
    wireSay(root,s.es); if(S.settings.autoplay&&!draw.spoke){ draw.spoke=r.id+si; say(s.es); } else if(draw.spoke!==r.id+si){ draw.spoke=r.id+si; if(S.settings.autoplay) say(s.es); }
    root.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ const id=b.dataset.i; bowl[id]=(bowl[id]||0)+1; if(bowl[id]>12) delete bowl[id]; say(L.bare(id)); draw(root); });
    root.querySelector("#cclear").onclick=()=>{ bowl={}; draw(root); };
    root.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ const n=+b.dataset.n; num=num===n?null:n; draw(root); });
    root.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{ const a=b.dataset.act; const fb=root.querySelector("#cfb");
      const want=s.ing||null; const ingOk=!want||(Object.keys(want).length===Object.keys(bowl).length&&Object.entries(want).every(([k,n])=>bowl[k]===n));
      const numOk=!s.num||num===s.num; const actOk=a===s.act;
      if(actOk&&ingOk&&numOk){ b.classList.add("right"); for(const k of Object.keys(s.ing||{})) meet(wordFor(L.noun(k))?.id||""); toast("¡Muy bien!"); si++; bowl={}; num=null; miss=0;
        if(si>=r.steps.length){ const fresh=[...new Set(r.steps.flatMap(x=>Object.keys(x.ing||{})))].filter(x=>CROPS.includes(x)&&G.fridge[x]>0); for(const x of fresh) G.fridge[x]--; if(fresh.length){ G.fridge[r.dish]=(G.fridge[r.dish]||0)+1; setTimeout(()=>toast("🌱 עם ירקות מהגינה שלך: עוד מנה!"),1200); } G.fridge[r.dish]=(G.fridge[r.dish]||0)+r.n; G.recipes[r.id+"_n"]=(G.recipes[r.id+"_n"]||0)+1; saveG(); earn(10); bump("f",10); say("¡Qué rico! "+r.es); }
        setTimeout(()=>draw(root),500); return; }
      miss++; b.classList.add("wrongx");
      const why=[]; if(!actOk) why.push("הפעולה לא נכונה"); if(!ingOk) why.push(want?"המצרכים או הכמות לא מתאימים":"בשלב הזה לא צריך להוסיף מצרכים, אפשר לרוקן את הקערה"); if(!numOk) why.push("המספר לא נכון");
      fb.innerHTML=`<div class="fix">${esc(why.join(" · "))}.${miss>=2?` רמז: <span>${esc(s.he)}</span>`:""}${miss>=3?` · הפעולה: <b lang="es">${esc(C.actEs[s.act]||s.act)}</b>`:""}</div>`; });
  };
  openSheet("המטבח", "", draw);
}
// ================= paint walls & floors =================
function openPaint(hk){
  const P=L.paint; G.house.look=G.house.look||{};
  const draw=root=>{ const cur=G.house.look[hk]||ROOM_LOOK[hk]||["#ffe9ef","#ffd9e3","#e9c79a","#d8b080"];
    const sw=(arr,kind,price)=>`<div class="opts">${arr.map(([es,he,a,b],i)=>{ const on=(kind==="w"?cur[0]===a:cur[2]===a); return `<button class="paint ${on?"on":""}" data-p="${kind}${i}" aria-pressed="${on}"><span class="sw" style="background:linear-gradient(${a} 50%,${b} 50%)"></span><span lang="es">${esc(es)}</span><small class="muted">${esc(he)}</small>${on?"":`<small class="price"><i></i>${price}</small>`}</button>`; }).join("")}</div>`;
    root.innerHTML=`<p class="muted">צבע חדש לחדר הזה. לוחצים על צבע וקונים.</p><h3>Las paredes · קירות</h3>${sw(P.walls,"w",P.wallPrice)}<h3>El piso · רצפה</h3>${sw(P.floors,"f",P.floorPrice)}`;
    root.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ const kind=b.dataset.p[0], i=+b.dataset.p.slice(1); const it=(kind==="w"?P.walls:P.floors)[i]; const price=kind==="w"?P.wallPrice:P.floorPrice;
      if(b.classList.contains("on")) return; if(G.coins<price){ toast("חסרים מטבעות ("+price+")"); say(it[0]); return; }
      G.coins-=price; const look=cur.slice(); if(kind==="w"){ look[0]=it[2]; look[1]=it[3]; } else { look[2]=it[2]; look[3]=it[3]; } G.house.look[hk]=look; saveG(); renderHud();
      say(kind==="w"?P.wallSay(it[0]):P.floorSay(it[0])); enterRoom(room,true); startEdit(); draw(root); });
  };
  openSheet("צבעים לחדר", "", draw);
}

// ================= listening: Radio Che & mate circle =================
async function aiReply(n, ctxEs, text, model){
  const P=L.people[n];
  if(sample){ try{ const r=await sample.json(`${P.p} Vivís en una isla japonesa donde todos hablan castellano rioplatense. Estás tomando mate en ronda con tu amiga (aprendiz de castellano, habla hebreo, nivel conversación simple). Le preguntaste: "${ctxEs}"
Ella contestó: "${text}"
Hablá como una persona real de Argentina en una charla cotidiana: frases simples, lógicas y con sentido en el contexto. Nada de fantasía, exageraciones absurdas ni cosas imposibles (no tenés cien años, no volaste a la luna, no hacés magia). Si contás una anécdota, que sea realista y corta.
Si podés, usá alguna de las palabras del día: ${focusEsList().join(" | ")}
Respondé SOLO JSON: {"fix":"en hebreo, 1-2 frases amables: corregí si hay error; si está bien, elogiala brevemente","better":"cómo lo diría un argentino (voseo), o vacío si estaba perfecto","reply":"tu respuesta, 1-2 oraciones cortas, rioplatense, cálida","he":"traducción al hebreo de reply"}`,{modelTier:"default",cache:false});
    const better=String(r.better||"").trim(); return {fix:String(r.fix||"").trim(), better:norm(better)===norm(text)?"":better, reply:String(r.reply||"").trim()||"¡Qué bueno!", he:String(r.he||"")}; }
    catch(e){ if(e&&e.code==="not_granted") sample=null; } }
  return {fix:"", better:norm(model||"")===norm(text)?"":(model||""), reply:"¡Qué bueno! Gracias por contarme.", he:"איזה יופי! תודה שסיפרת."};
}
function radioToday(off){ const pool=L.radio, d=Math.floor(dayStart(Date.now())/DAY); return [0,1,2].map(j=>pool[(d*3+j+(off||0))%pool.length]); }
function openListen(kind){
  G.listen=G.listen||{}; let cur=null, tok=null, rate=S.settings.rate||1;
  const list = () => kind==="radio" ? radioToday() : kind==="tv" ? radioToday(5) : L.ronda;
  const ava = w => w==="loc" ? EXTRA_IC.radio : ART.NPCS[w].draw();
  const nm = w => w==="loc" ? "Radio Che" : ART.NPCS[w].name;
  const draw=root=>{
    if(!cur){
      root.innerHTML=kind!=="ronda"
        ?`${sayBlock(EXTRA_IC.radio,"¡Estás escuchando Radio Che, la radio de la isla!","את מאזינה לרדיו צ'ה, הרדיו של האי!",false)}<p class="muted">ספרדית ארגנטינאית טבעית, בלי טקסט. מקשיבים (כמה פעמים שצריך), עונים על שאלות, ורק אחר כך מציצים בתמליל. כל יום 3 תוכניות חדשות.</p>`
        :`${sayBlock(ART.NPCS.panda.draw(),"¡Hola! Sentate, que la ronda recién empieza.","היי! שבי, הסבב רק מתחיל.",false)}<p class="muted">התושבים יושבים לשתות מאטה ומדברים ביניהם בקצב רגיל. מקשיבים, עונים על שאלות, ובסוף מישהו שואל אותך משהו.</p>`;
      root.innerHTML+=`<div class="col">${list().map(x=>{ const st=G.listen[x.id]; const done=st&&st.q&&st.q.length===x.qs.length; return `<button class="qcard" data-li="${x.id}" style="text-align:start"><b lang="es">${done?"✓ ":"🎧 "}${esc(x.es)}</b><small class="muted">${esc(x.he)} · ${x.lines.length} משפטים${done?` · ${st.q.filter(a=>a===0).length}/${x.qs.length} נכון`:""}</small></button>`; }).join("")}</div>`;
      wireSay(root,"");
      root.querySelectorAll("[data-li]").forEach(b=>b.onclick=()=>{ cur=list().find(x=>x.id===b.dataset.li); draw(root); });
      return;
    }
    const x=cur, st=G.listen[x.id]||(G.listen[x.id]={q:[]}); const who=[...new Set(x.lines.map(l=>l[0]))];
    const allQ=st.q.length===x.qs.length;
    root.innerHTML=`<button class="ghost" id="lback" style="margin-bottom:6px">→ חזרה</button><h3 lang="es" style="margin:0">${esc(x.es)}</h3>
      <div class="lwho">${who.map(w=>`<div class="lav" data-w="${w}">${ava(w)}<small lang="es">${esc(nm(w).replace(" la kitsune",""))}</small></div>`).join("")}</div>
      <div class="row"><button class="pri" id="lplay">▶ להאזין</button><div class="chips" style="margin:0">${[[0.8,"לאט"],[1,"רגיל"],[1.15,"מהיר"]].map(([r,h])=>`<button data-rate="${r}" aria-pressed="${rate==r}">${h}</button>`).join("")}</div></div>
      <div id="lnow" class="muted" style="min-height:22px"></div>
      ${st.heard?`<div class="col">${x.qs.map((q,qi)=>{ const ord=st["o"+qi]||(st["o"+qi]=shuffle([0,1,2])); const a=st.q[qi]; return `<h3>${esc(q.q)}</h3>${ord.map(i=>`<button class="choice wide ${a!=null?(i===0?"right":a===i?"wrongx":""):""}" data-q="${qi}:${i}" ${a!=null?"disabled":""}>${esc(q.opts[i])}</button>`).join("")}`; }).join("")}</div>`:`<p class="muted">קודם מקשיבים. השאלות יופיעו אחרי ההאזנה.</p>`}
      ${allQ?`<details id="ltr" ${st.tr?"open":""}><summary style="min-height:44px;display:flex;align-items:center"><b>📜 תמליל</b></summary>${x.lines.map(([w,es,he],i)=>`<div class="row" style="flex-wrap:nowrap;align-items:start"><button class="sent" data-ls="${i}"><small class="muted" lang="es">${esc(nm(w))}</small><span class="es" lang="es">${esc(es)}</span><div class="he">${esc(he)}</div></button><button class="ghost" data-ladd="${i}" aria-label="להוסיף לחזרות" style="padding:6px;font-weight:700">+</button></div>`).join("")}</details>`:""}
      ${allQ&&x.ask?`<h3>${esc(ART.NPCS[x.ask.who].name)} שואל/ת אותך:</h3>${sayBlock(ART.NPCS[x.ask.who].draw(),x.ask.es,x.ask.he,false)}
        ${st.reply?`<div class="chat"><div class="msg me"><div lang="es" dir="auto">${esc(st.reply)}</div>${st.fix?`<div class="fix">${esc(st.fix)}</div>`:""}${st.better?`<div class="fix"><span class="muted">אפשר גם:</span> <b lang="es" dir="ltr">${esc(st.better)}</b></div>`:""}</div>${st.resp?`<div class="msg them"><div class="who" lang="es">${esc(ART.NPCS[x.ask.who].name)}</div><div lang="es" dir="ltr">${esc(st.resp)}</div><div class="tr">${esc(st.respHe||"")}</div><button class="ghost" id="lrtr" style="padding:2px 10px;min-height:36px;font-size:14px">תרגום</button></div>`:`<div class="msg them"><div class="muted">…</div></div>`}</div>`
        :`<p class="muted"><button class="ghost" id="lhint" style="padding:4px 10px;font-size:14px">רמז</button></p><div class="composer">${canListen()?`<button class="icon" id="lmic" aria-label="לדבר">${MIC}</button>`:""}<input id="lin" lang="es" dir="auto" placeholder="Escribí acá…" autocomplete="off"><button class="pri" id="lsend">שלח</button></div>${canListen()?"":`<p class="muted kbtip">${KB_TIP}</p>`}`}`:""}`;
    wireSay(root, x.ask?.es||"");
    root.querySelector("#lback").onclick=()=>{ tok=null; stopSpeak(); cur=null; draw(root); };
    root.querySelectorAll("[data-rate]").forEach(b=>b.onclick=()=>{ rate=+b.dataset.rate; root.querySelectorAll("[data-rate]").forEach(c=>c.setAttribute("aria-pressed",c===b)); });
    root.querySelector("#lplay").onclick=async()=>{ const me={}; tok=me; const btn=root.querySelector("#lplay"); btn.disabled=true;
      for(let i=0;i<x.lines.length;i++){ if(tok!==me||!$("sheet").classList.contains("on")) break; const [w,es]=x.lines[i];
        root.querySelectorAll(".lav").forEach(a=>a.classList.toggle("on",a.dataset.w===w)); const now=root.querySelector("#lnow"); if(now) now.textContent="🎙 "+nm(w)+"…";
        await say(es,{rate,who:w}); await new Promise(r=>setTimeout(r,350)); }
      root.querySelectorAll(".lav").forEach(a=>a.classList.remove("on")); btn.disabled=false;
      if(tok===me&&!st.heard){ st.heard=1; saveG(); draw(root); } else if(tok===me){ const now=root.querySelector("#lnow"); if(now) now.textContent=""; } };
    root.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{ const [qi,i]=b.dataset.q.split(":").map(Number); if(st.q[qi]!=null) return; st.q[qi]=i; if(i===0) earn(3,b); else toast("התשובה הנכונה: "+x.qs[qi].opts[0]); if(st.q.filter(a=>a!=null).length===x.qs.length){ bump("f",8); } saveG(); draw(root); });
    root.querySelector("#ltr")?.addEventListener("toggle",e=>{ st.tr=e.target.open?1:0; });
    root.querySelectorAll("[data-ls]").forEach(b=>b.onclick=()=>{ b.classList.toggle("open"); say(x.lines[+b.dataset.ls][1],{rate,who:x.lines[+b.dataset.ls][0]}); });
    root.querySelectorAll("[data-ladd]").forEach(b=>b.onclick=()=>{ const l=x.lines[+b.dataset.ladd]; addCustom(l[1],l[2],kind==="radio"?"רדיו":"מאטה"); });
    root.querySelector("#lrtr")?.addEventListener("click",e=>e.target.closest(".msg").classList.toggle("open"));
    root.querySelector("#lhint")?.addEventListener("click",e=>{ e.target.parentElement.innerHTML=`${esc(x.ask.hint)}<br><b lang="es" dir="ltr">${esc(x.ask.model)}</b>`; st.model=1; });
    const inp=root.querySelector("#lin");
    if(inp){ const send=async()=>{ const v=inp.value.replace(/…$/,"").trim(); if(!v) return; st.reply=v; saveG(); earn(st.model?1:3); addPts(x.ask.who,1); draw(root);
        const r=await aiReply(x.ask.who, x.ask.es, v, x.ask.model); st.fix=r.fix; st.better=r.better; st.resp=r.reply; st.respHe=r.he; saveG(); if($("sheet").classList.contains("on")&&cur===x) draw(root); if(S.settings.autoplay) say(r.reply); };
      root.querySelector("#lsend").onclick=send; inp.onkeydown=e=>{ if(e.key==="Enter") send(); };
      const mic=root.querySelector("#lmic"); if(mic) mic.onclick=()=>{ if(mic.dataset.on){ stopListen(); return; } mic.dataset.on="1"; mic.style.background="var(--sun)"; let base=inp.value;
        listen(t=>{ base=inp.value=(base+" "+t).trim(); }, t=>{ inp.value=(base+" "+t).trim()+"…"; }, z=>{ if(z==="idle"){ delete mic.dataset.on; mic.style.background=""; inp.value=inp.value.replace(/…$/,""); } }); }; }
  };
  openSheet(kind==="radio"?"Radio Che":kind==="tv"?"La tele":"סבב מאטה", "", draw, ()=>{ tok=null; });
}

// ================= daily focus words (palabras del día) =================
function focusToday(){
  const k=dayKey(Date.now());
  if(G.focus&&G.focus.day===k&&G.focus.lang===G.lang) return G.focus;
  const N=S.settings.newPerDay||10, all=items();
  const unseen=all.filter(it=>!S.cards[it.id+"|r"]);
  const metU=unseen.filter(it=>G.met[G.lang]?.[it.id]).slice(0,Math.min(3,N));
  let nw=metU.map(it=>it.id), theme="";
  const rest=unseen.filter(it=>!nw.includes(it.id));
  if(rest.length){ const lv=Math.min(...rest.map(it=>it.l||1)); const atLv=rest.filter(it=>(it.l||1)===lv);
    const byT={}; for(const it of atLv) (byT[it.t||""]=byT[it.t||""]||[]).push(it);
    const topics=Object.entries(byT).sort((a,b)=>b[1].length-a[1].length);
    for(const [t,arr] of topics){ if(nw.length>=N) break; if(!theme) theme=t; for(const it of arr){ if(nw.length>=N) break; nw.push(it.id); } } }
  const now=Date.now(), eod=dayAt(now,1);
  const rv=[...new Set(Object.keys(S.cards).filter(c=>S.cards[c].ivl&&S.cards[c].due<eod).sort((a,b)=>S.cards[a].due-S.cards[b].due).map(c=>c.split("|")[0]))].filter(id=>itemById(id)&&!nw.includes(id)).slice(0,8);
  G.focus={day:k, lang:G.lang, theme, nw, rv, hits:{}}; saveG(); return G.focus;
}
function focusItems(){ const f=focusToday(); return f.nw.concat(f.rv).map(id=>itemById(id)).filter(Boolean); }
function focusHit(id){ const f=focusToday(); if(!f.nw.includes(id)&&!f.rv.includes(id)) return; f.hits[id]=(f.hits[id]||0)+1; saveG(); }
function focusEsList(){ return focusItems().map(x=>x.es).slice(0,14); }
function openFocus(){
  const f=focusToday(); const nw=f.nw.map(itemById).filter(Boolean), rv=f.rv.map(itemById).filter(Boolean);
  const row=it=>{ const c=S.cards[it.id+"|r"]; const h=f.hits[it.id]||0; return `<div class="it"><button class="ghost icon" data-fs="${esc(it.id)}" style="padding:4px">${SPK}</button><div><div class="es" lang="es" style="font-size:17px">${esc(it.es)}</div><div class="muted">${esc(it.he)}</div></div><small class="muted">${c?(c.ivl?"בחזרה":"בלמידה"):"עוד לא"}${h?" · "+"●".repeat(Math.min(5,h)):""}</small></div>`; };
  openSheet("📌 המילים של היום", `<p class="muted">כל יום יש סט אחד ממוקד: מילים חדשות מנושא אחד${f.theme?` (היום: <b>${esc(f.theme)}</b>)`:""}, ועוד מילים שהגיע הזמן לחזור עליהן לפי עקומת השכחה. המשחקים בעולם (דיג, שיחות, הודעות) משתמשים בהן כדי שיחזרו אלייך כמה פעמים באותו יום.</p>
    <button class="pri big" id="fgo">ללמוד אותן עכשיו בבית התה</button>
    <h3>חדשות היום (${nw.length})</h3><div class="list">${nw.map(row).join("")||`<p class="muted">אין חדשות היום.</p>`}</div>
    <h3>חזרות של היום (${rv.length})</h3><div class="list">${rv.map(row).join("")||`<p class="muted">אין חזרות שמחכות היום.</p>`}</div>
    <p class="muted">● = כמה פעמים פגשת את המילה היום במשחקים.</p>`,
  root=>{ root.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>{ const it=itemById(b.dataset.fs); it&&say(it.es); });
    root.querySelector("#fgo").onclick=()=>{ closeSheet(); enterRoom("teahouse"); setTimeout(()=>openReview(),400); }; });
}

// ================= garden =================
const OUTDOOR=["jardin","terraza","quincho"];
const PLOTS=[[24,64],[50,64],[76,64],[37,82],[63,82]];
function garden(){ G.garden=G.garden||{plots:PLOTS.map(()=>({}))}; while(G.garden.plots.length<PLOTS.length) G.garden.plots.push({}); return G.garden; }
function plotState(p){ const GD=L.garden, now=Date.now(); if(!p.c) return "empty"; const C=GD.crops[p.c]; const ripeAt=p.t0+C.grow*HOUR;
  if(now<ripeAt){ if(now-(p.lw||p.t0)>GD.dry*HOUR) return "dead"; if(p.weeds) return "weeds"; if(now-(p.lw||p.t0)>GD.thirsty*HOUR) return "thirsty"; return "growing"; }
  if((p.lw||p.t0)<ripeAt-GD.dry*HOUR) return "dead";
  if(now>ripeAt+GD.window*HOUR) return "rotten"; if(p.weeds) return "weeds"; return "ripe"; }
function plotIcon(p){ const st=plotState(p); if(st==="empty") return ART.ITEMS.tierra; if(st==="dead"||st==="rotten") return ART.ITEMS.seco; if(st==="ripe") return ART.ITEMS[p.c];
  const fr=(Date.now()-p.t0)/(L.garden.crops[p.c].grow*HOUR); return (fr<.45?ART.ITEMS.brote:ART.ITEMS.planta2)+(p.weeds?`<span class="wd">${ART.ITEMS.yuyo}</span>`:""); }
const PLOT_LBL={empty:["libre","פנוי"],growing:["creciendo","גדל"],thirsty:["¡tiene sed!","צמא!"],weeds:["yuyos","עשבים"],ripe:["¡maduro!","בשל!"],dead:["seco","יבש"],rotten:["podrido","רקוב"]};
function gardenAlerts(){ const gd=G.garden; if(!gd||!G.house?.rooms?.includes("jardin")) return null; const sts=gd.plots.map(plotState);
  if(sts.includes("ripe")) return ["🧺 יש ירקות בשלים בגינה! צריך לקטוף לפני שיירקבו","¡Hay verduras maduras en la huerta!"];
  if(sts.includes("thirsty")) return ["💧 הצמחים בגינה צמאים","¡Las plantas tienen sed!"]; if(sts.includes("weeds")) return ["🌿 יש עשבים שוטים בגינה","Hay yuyos en la huerta."]; return null; }
function openPlot(i){
  const GD=L.garden, gd=garden(), p=gd.plots[i];
  const draw=root=>{ const st=plotState(p), C=p.c&&GD.crops[p.c], pl=C?C.pl:"";
    const hrsLeft=C?Math.max(1,Math.ceil((p.t0+C.grow*HOUR-Date.now())/HOUR)):0, ripeLeft=C?Math.max(1,Math.ceil((p.t0+(C.grow+GD.window)*HOUR-Date.now())/HOUR)):0;
    const line = st==="empty"?GD.say.empty: st==="thirsty"?GD.say.thirsty(pl): st==="weeds"?GD.say.weeds: st==="growing"?GD.say.growing(pl,hrsLeft): st==="ripe"?GD.say.ripe(pl,ripeLeft): st==="dead"?GD.say.dead: GD.say.rotten(pl);
    const want = st==="empty"?"plantar": st==="thirsty"?"regar": st==="weeds"?"yuyos": st==="ripe"?"cosechar": (st==="dead"||st==="rotten")?"sacar": null;
    root.innerHTML=`<div style="width:90px;margin:0 auto">${plotIcon(p)}</div>${sayBlock(petMini(),line[0],line[1],false)}
      ${st==="empty"?`<h3>מה לשתול? (זרעים)</h3><div class="choices">${Object.entries(GD.crops).map(([c,x])=>`<button class="choice" data-c="${c}" ${G.coins<x.seed?"disabled":""}>${ART.ITEMS[c]}<span class="es" lang="es">${esc(L.bare(c))}</span><small class="muted">${x.grow} שעות · <span class="price"><i></i>${x.seed}</span></small></button>`).join("")}</div>`:""}
      ${st!=="empty"?`<h3>מה עושים?</h3><div class="acts">${Object.entries(GD.acts).filter(([a])=>a!=="plantar").map(([a,e])=>`<button data-ga="${a}"><span>${e}</span><span lang="es">${esc(GD.actEs[a])}</span></button>`).join("")}</div>`:""}
      ${st==="growing"?`<p class="muted">הכול בסדר כרגע. צריך להשקות לפחות פעם ב-${GD.thirsty} שעות, ולקטוף תוך ${GD.window} שעות מהרגע שהם מבשילים.</p>`:""}<div id="gfb"></div>`;
    wireSay(root,line[0]); if(S.settings.autoplay) say(line[0]);
    let picked=null;
    root.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const c=b.dataset.c; picked=c; const x=GD.crops[c]; if(G.coins<x.seed) return; G.coins-=x.seed; renderHud();
      Object.assign(p,{c, t0:Date.now(), lw:Date.now(), weeds:false}); saveG(); say("¡Plantamos "+GD.crops[c].pl+"!"); meet(wordFor(L.noun(c))?.id||""); enterRoom(room,true); draw(root); });
    root.querySelectorAll("[data-ga]").forEach(b=>b.onclick=()=>{ const a=b.dataset.ga;
      if(a!==want){ b.classList.add("wrongx"); say(GD.say.wrong[0]); root.querySelector("#gfb").innerHTML=`<div class="fix">${esc(GD.say.wrong[1])}${want?"":" כרגע לא צריך לעשות כלום, רק לחכות."}</div>`; return; }
      if(a==="regar"){ p.lw=Date.now(); if(Math.random()<.35) p.weeds=true; bump("f",4); say("¡Gracias! Qué rica el agua."); }
      else if(a==="yuyos"){ p.weeds=false; say("¡Chau, yuyos!"); earn(1,b); }
      else if(a==="cosechar"){ const n=C.yield; G.fridge[p.c]=(G.fridge[p.c]||0)+n; earn(4,b); say("¡Cosechamos "+pl+"!"); toast(`קטפת ${n} ${L.he(p.c)}. הם במקרר: אפשר לבשל, להאכיל או למכור בשוק.`); meet(wordFor(L.noun(p.c))?.id||""); for(const k in p) delete p[k]; }
      else if(a==="sacar"){ for(const k in p) delete p[k]; say("Bueno, empezamos de nuevo."); }
      saveG(); enterRoom(room,true); draw(root); });
  };
  openSheet("הערוגה", "", draw);
}

// ================= functional furniture =================
const FURN_ACT={tele:"tv",estante:"books",tocadiscos:"music",guitarra:"music",piano:"music",karaoke:"karaoke",telescopio:"stars",cama:"sleep",futon:"sleep",dosel:"sleep",heladera:"food",hornalla:"cook",banadera:"wash",onsen:"wash",mate:"mate",pecera:"fish",sillon:"rest",sofa:"rest",mesa:"host",kotatsu:"host",parrilla:"host"};
function furnAct(f){
  const a=FURN_ACT[f.id]; const k=dayKey(Date.now()); G.fun=G.fun||{};
  const once=(key,ms)=>{ const t=G.fun[key]||0; if(Date.now()-t<ms) return false; G.fun[key]=Date.now(); saveG(); return true; };
  if(!a){ petBubble(L.noun(f.id[0])?"":"",""); say(L.noun(f.id)); toast(L.noun(f.id)+" = "+L.he(f.id)); return; }
  if(a==="tv") return openListen("tv");
  if(a==="books") return openStories();
  if(a==="music"||a==="karaoke") return openSongs(a==="karaoke");
  if(a==="stars") return openStars();
  if(a==="sleep") return care("sleep"); if(a==="food") return care("food"); if(a==="wash") return care("wash"); if(a==="cook") return openCook(); if(a==="host") return openHost();
  if(a==="mate"){ if(once("mate",30*MIN)) bump("f",8); petBubble("¿Unos mates? ¡Qué rico!","נשתה מאטה? איזה טעים!"); say("¿Unos mates? ¡Qué rico!"); return; }
  if(a==="fish"){ if(once("fish",30*MIN)) bump("f",5); petBubble("Mirá los pececitos, ¡qué lindos!","תראי את הדגיגים, כמה חמודים!"); say("Mirá los pececitos, ¡qué lindos!"); return; }
  if(a==="rest"){ if(once("rest",30*MIN)) bump("s",8); petBubble("Ahhh, qué cómodo es este sillón.","אהה, כמה נוחה הכורסה הזאת."); say("Ahhh, qué cómodo es este sillón."); return; }
}
function openSongs(karaoke){
  let si=Math.floor(Math.random()*L.songs.length), li=0, score=0;
  const draw=root=>{ const sg=L.songs[si];
    root.innerHTML=`<div class="chips">${L.songs.map((x,i)=>`<button data-sg="${i}" aria-pressed="${i===si}" lang="es">${esc(x.es)}</button>`).join("")}</div>
      <button class="pri" id="sall">▶ להשמיע את כל השיר</button>
      <div class="col" style="margin-top:8px">${sg.lines.map(([es,he],i)=>`<button class="sent ${karaoke&&i===li?"playing":""}" data-sl="${i}"><span class="es" lang="es">${esc(es)}</span><div class="he">${esc(he)}</div></button>`).join("")}</div>
      ${karaoke?`<h3>🎤 קריוקי: שורה ${li+1}/4. תגידי או תכתבי אותה</h3><div class="composer">${canListen()?`<button class="icon" id="kmic">${MIC}</button>`:""}<input id="kin" lang="es" dir="auto" placeholder="Cantá acá…" autocomplete="off"><button class="pri" id="ksend">שלח</button></div>${canListen()?"":`<p class="muted kbtip">${KB_TIP}</p>`}<p class="muted">${score} שורות נכונות</p>`
        :`<p class="muted">לחיצה על שורה: לשמוע ולראות תרגום. ${esc(pet()?.name||"")} רוקד!</p>`}`;
    root.querySelectorAll("[data-sg]").forEach(b=>b.onclick=()=>{ si=+b.dataset.sg; li=0; draw(root); });
    root.querySelectorAll("[data-sl]").forEach(b=>b.onclick=()=>{ b.classList.toggle("open"); say(sg.lines[+b.dataset.sl][0],{rate:.9}); });
    root.querySelector("#sall").onclick=async()=>{ for(const [es] of sg.lines){ if(!$("sheet").classList.contains("on")) break; await say(es,{rate:.9}); await new Promise(r=>setTimeout(r,250)); } G.fun=G.fun||{}; if(Date.now()-(G.fun.music||0)>30*MIN){ G.fun.music=Date.now(); bump("f",12); } };
    const inp=root.querySelector("#kin"); if(inp){ const check=()=>{ const v=inp.value.replace(/…$/,"").trim(); if(!v) return; if(similarity(v,sg.lines[li][0])>=.6){ score++; earn(2,root.querySelector("#ksend")); toast("¡Muy bien!"); li++; if(li>=4){ bump("f",15); toast("¡Bravo! שרת את כל השיר"); li=0; si=(si+1)%L.songs.length; } draw(root); } else { toast("כמעט! תקשיבי לשורה ונסי שוב"); say(sg.lines[li][0],{rate:.85}); } };
      root.querySelector("#ksend").onclick=check; inp.onkeydown=e=>{ if(e.key==="Enter") check(); };
      const mic=root.querySelector("#kmic"); if(mic) mic.onclick=()=>{ if(mic.dataset.on){ stopListen(); return; } mic.dataset.on="1"; mic.style.background="var(--sun)"; inp.value=""; listen(t=>{ inp.value=t.trim(); stopListen(); check(); }, t=>{ inp.value=t+"…"; }, z=>{ if(z==="idle"){ delete mic.dataset.on; mic.style.background=""; } }); }; }
  };
  openSheet(karaoke?"קריוקי":"מוזיקה", "", draw);
}
function openStars(){ const T=L.stars;
  openSheet("הטלסקופ", `${sayBlock(petMini(),T.intro,T.introHe,false)}<p class="muted"><button class="ghost" id="shint" style="padding:4px 10px;font-size:14px">רמז</button></p><div class="composer"><input id="sin" lang="es" dir="auto" placeholder="Quiero…" autocomplete="off"><button class="pri" id="ssend">שלח</button></div><div id="sfb"></div>`,
  root=>{ wireSay(root,T.intro); if(S.settings.autoplay) say(T.intro);
    root.querySelector("#shint").onclick=e=>{ e.target.parentElement.innerHTML=`${esc(T.hint)}<br><b lang="es" dir="ltr">${esc(T.model)}</b>`; };
    root.querySelector("#ssend").onclick=()=>{ const v=root.querySelector("#sin").value.trim(); if(v.split(" ").length<2){ toast("תכתבי משאלה קצרה בספרדית"); return; } G.fun=G.fun||{}; const k=dayKey(Date.now()); if(G.fun.star!==k){ G.fun.star=k; earn(3); bump("f",10); } G.wishes=(G.wishes||[]).concat([v]).slice(-20); saveG(); root.querySelector("#sfb").innerHTML=`<div class="fix">✨ המשאלה נשמרה בין הכוכבים.</div>`; say("¡Que se cumpla!"); }; });
}

// ================= hosting friends =================
function openHost(){
  const k=dayKey(Date.now()); G.hostDay=G.hostDay||""; let who=null, dish=null, stage=0, tries=0;
  const draw=root=>{
    if(G.hostDay===k&&stage===0){ root.innerHTML=`<p>כבר אירחת היום. מחר אפשר להזמין שוב 🍽</p>`; return; }
    if(stage===0){ const foods=EATS.filter(t=>G.fridge[t]>0).sort((a,b)=>(DISHES.includes(b)?1:0)-(DISHES.includes(a)?1:0));
      root.innerHTML=`<p class="muted">מזמינים חבר לארוחה, מגישים משהו שבישלת (או קנית), ומדברים. מנה מבושלת או האוכל האהוב על החבר שווים יותר לבבות.</p>
        <h3>את מי להזמין?</h3><div class="choices">${Object.keys(L.people).map(n=>`<button class="choice ${who===n?"right":""}" data-w="${n}"><span style="width:52px">${ART.NPCS[n].draw()}</span><span lang="es">${esc(ART.NPCS[n].name.replace(" la kitsune",""))}</span><small style="color:var(--pinkd)">${"♥".repeat(hearts(n))||"·"}</small></button>`).join("")}</div>
        <h3>מה להגיש?</h3>${foods.length?`<div class="choices">${foods.map(id=>`<button class="choice ${dish===id?"right":""}" data-d="${id}">${ART.ITEMS[id]}<span class="es" lang="es">${esc(L.bare(id))}</span><small class="muted">×${G.fridge[id]}</small></button>`).join("")}</div>`:`<p class="muted">אין אוכל במקרר. אפשר לבשל במטבח או לקנות בשוק.</p>`}
        <button class="pri big" id="hgo" ${who&&dish?"":"disabled"}>להזמין!</button>`;
      root.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ who=b.dataset.w; draw(root); });
      root.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ dish=b.dataset.d; draw(root); });
      root.querySelector("#hgo").onclick=()=>{ stage=1; draw(root); }; return; }
    const N=ART.NPCS[who], P=L.people[who], H=L.host;
    if(stage===1){ root.innerHTML=`${sayBlock(N.draw(),H.arrive,H.arriveHe,false)}<h3>תעני: מה הכנת?</h3><p class="muted" id="hh"><button class="ghost" id="hhint" style="padding:4px 10px;font-size:14px">רמז</button></p>
        <div class="composer">${canListen()?`<button class="icon" id="hmic">${MIC}</button>`:""}<input id="hin" lang="es" dir="auto" placeholder="Preparé…" autocomplete="off"><button class="pri" id="hsend">שלח</button></div>${canListen()?"":`<p class="muted kbtip">${KB_TIP}</p>`}`;
      wireSay(root,H.arrive); if(S.settings.autoplay) say(H.arrive);
      root.querySelector("#hhint").onclick=()=>{ root.querySelector("#hh").innerHTML=`<b lang="es" dir="ltr">${esc(H.hint(L.noun(dish)))}</b>`; tries=2; };
      const inp=root.querySelector("#hin"); const check=()=>{ const v=norm(inp.value.replace(/…$/,"")); if(!v) return; const key=norm(L.bare(dish)).split(" ")[0];
        if(v.includes(key.slice(0,Math.max(4,key.length-2)))){ G.fridge[dish]--; const fav=P.fav.includes(dish)||DISHES.includes(dish); stage=2; G.hostDay=k; addPts(who,fav?4:3); earn(tries?6:10); bump("f",15); saveG(); draw(root); }
        else { tries++; toast("הוא לא הבין מה הכנת. תגידי את שם המנה בספרדית"); } };
      root.querySelector("#hsend").onclick=check; inp.onkeydown=e=>{ if(e.key==="Enter") check(); };
      const mic=root.querySelector("#hmic"); if(mic) mic.onclick=()=>{ if(mic.dataset.on){ stopListen(); return; } mic.dataset.on="1"; mic.style.background="var(--sun)"; inp.value=""; listen(t=>{ inp.value=t.trim(); stopListen(); check(); }, t=>{ inp.value=t+"…"; }, z=>{ if(z==="idle"){ delete mic.dataset.on; mic.style.background=""; } }); };
      return; }
    if(stage===2){ const Q=rnd(L.phone.pregunta); const fav=P.fav.includes(dish); const yum=fav?H.fav:H.yum;
      root.innerHTML=`${sayBlock(N.draw(),yum+" "+Q.es,(fav?"אני לא מאמין/ה, זה האוכל האהוב עליי! ":"ממ, איזה טעים! יצא לך מעולה. ")+Q.he,false)}<p class="muted">${esc(Q.hint)}</p>
        <div class="composer"><input id="qin2" lang="es" dir="auto" placeholder="Escribí acá…" autocomplete="off"><button class="pri" id="qsend2">שלח</button></div><div id="qres"></div>`;
      wireSay(root,yum+" "+Q.es); if(S.settings.autoplay) say(yum+" "+Q.es);
      root.querySelector("#qsend2").onclick=async()=>{ const v=root.querySelector("#qin2").value.trim(); if(!v) return; root.querySelector("#qres").innerHTML=`<div class="muted">…</div>`; const r=await aiReply(who,Q.es,v,Q.model);
        root.querySelector("#qres").innerHTML=`<div class="chat"><div class="msg me"><div lang="es">${esc(v)}</div>${r.fix?`<div class="fix">${esc(r.fix)}</div>`:""}${r.better?`<div class="fix">אפשר גם: <b lang="es" dir="ltr">${esc(r.better)}</b></div>`:""}</div><div class="msg them open"><div lang="es" dir="ltr">${esc(r.reply)} ${esc(H.bye)}</div><div class="tr">${esc(r.he)} ${esc(H.byeHe)}</div></div></div>`; say(r.reply+" "+H.bye); earn(2); };
    }
  };
  openSheet("לארח חברים", "", draw);
}

// ================= contractor: Don Ramón =================
function obra(id){ G.obras=G.obras||{}; return G.obras[id]||(G.obras[id]={st:"need"}); }
function openObras(){
  const R0=L.ramon; let cur=null, cart={};
  const draw=root=>{
    if(!cur){ root.innerHTML=`${sayBlock(ART.NPCS.ramon.draw(),R0.hi[0],R0.hi[1],false)}<p class="muted">רמון בונה לך חדרים חדשים. הוא אומר בספרדית מה צריך, את קונה את החומרים בכמות המדויקת, והבנייה לוקחת כמה שעות אמיתיות.</p>
      <div class="col">${L.obras.map(o=>{ const s=obra(o.id); const left=s.until?Math.max(0,Math.ceil((s.until-Date.now())/HOUR)):0;
        return `<div class="qcard ${s.st==="done"?"done":""}"><b lang="es">${esc(o.es)}</b><small class="muted">${esc(o.he)} · ${s.st==="done"?"✓ נבנה":s.st==="building"&&left>0?`🔨 בבנייה, עוד ${left} שעות`:s.st==="building"?"🎨 מוכן לצביעה":`${o.hours} שעות עבודה`}</small>${s.st!=="done"?`<button class="pri" data-o="${o.id}">${s.st==="need"?"לדבר עם רמון":"לבדוק"}</button>`:`<button data-go="${o.id}">להיכנס</button>`}</div>`; }).join("")}</div>`;
      wireSay(root,R0.hi[0]);
      root.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ cur=L.obras.find(o=>o.id===b.dataset.o); cart={}; draw(root); });
      root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ closeSheet(); enterRoom("home-"+b.dataset.go); });
      return; }
    const o=cur, s=obra(o.id);
    if(s.st==="building"&&Date.now()<s.until){ const h=Math.max(1,Math.ceil((s.until-Date.now())/HOUR)); root.innerHTML=`${sayBlock(ART.NPCS.ramon.draw(),R0.working(h),`אני עובד... נשארו ${h} שעות. סבלנות!`,false)}<button class="ghost" id="oback">→ חזרה</button>`; wireSay(root,R0.working(h)); if(S.settings.autoplay) say(R0.working(h)); root.querySelector("#oback").onclick=()=>{ cur=null; draw(root); }; return; }
    if(s.st==="building"){ const opts=o.scene==="garden"?null:L.paint.walls;
      if(!opts){ finishObra(o,null); root.innerHTML=`${sayBlock(ART.NPCS.ramon.draw(),R0.done,"מוכן! יצא מהמם. תהני!",false)}<button class="pri big" id="ogo">להיכנס ל${esc(o.he)}</button>`; wireSay(root,R0.done); say(R0.done); root.querySelector("#ogo").onclick=()=>{ closeSheet(); enterRoom("home-"+o.id); }; return; }
      root.innerHTML=`${sayBlock(ART.NPCS.ramon.draw(),R0.paint,"סיימתי! באיזה צבע נצבע את הקירות?",false)}<h3>תעני בספרדית: איזה צבע?</h3><div class="composer"><input id="pin2" lang="es" dir="auto" placeholder="De color…" autocomplete="off"><button class="pri" id="psend2">שלח</button></div><p class="muted">הצבעים: ${opts.map(x=>`<span lang="es">${esc(x[0])}</span>`).join(", ")}</p>`;
      wireSay(root,R0.paint); if(S.settings.autoplay) say(R0.paint);
      root.querySelector("#psend2").onclick=()=>{ const v=norm(root.querySelector("#pin2").value); const pick=opts.slice().sort((a,b)=>b[0].length-a[0].length).find(x=>v.includes(norm(x[0]))); if(!pick){ toast("לא הבנתי איזה צבע. כתבי למשל: de color celeste"); return; }
        finishObra(o,pick); say(R0.done); root.innerHTML=`${sayBlock(ART.NPCS.ramon.draw(),R0.done,"מוכן! יצא מהמם. תהני!",false)}<button class="pri big" id="ogo">להיכנס ל${esc(o.he)}</button>`; wireSay(root,R0.done); root.querySelector("#ogo").onclick=()=>{ closeSheet(); enterRoom("home-"+o.id); }; };
      return; }
    const total=Object.entries(cart).reduce((a,[m,n])=>a+n*L.mats[m],0);
    root.innerHTML=`${sayBlock(ART.NPCS.ramon.draw(),o.ask,o.askHe,S.settings.listenFirst&&canSpeak())}
      <h3>חומרי בנייה</h3><div class="mats">${Object.entries(L.mats).map(([m,pr])=>`<div class="mat"><span class="mi">${ART.ITEMS[m]}</span><span lang="es">${esc(L.bare(m))}</span><small class="muted"><span class="price"><i></i>${pr}</span></small><div class="row" style="flex-wrap:nowrap;gap:4px"><button data-m="${m}" data-d="-10">−10</button><button data-m="${m}" data-d="-1">−</button><b>${cart[m]||0}</b><button data-m="${m}" data-d="1">+</button><button data-m="${m}" data-d="10">+10</button></div></div>`).join("")}</div>
      <p>סה"כ: <span class="price"><i></i>${total}</span></p><button class="pri big" id="obuy" ${total?"":"disabled"}>קניתי הכול, להביא לרמון</button><button class="ghost" id="oback">→ חזרה</button><div id="ofb"></div>`;
    wireSay(root,o.ask); if(S.settings.autoplay&&!draw.said){ draw.said=o.id; say(o.ask); }
    root.querySelector("#oback").onclick=()=>{ cur=null; draw(root); };
    root.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ const m=b.dataset.m; cart[m]=Math.max(0,(cart[m]||0)+ +b.dataset.d); if(!cart[m]) delete cart[m]; if(+b.dataset.d===1&&cart[m]===1) say(L.noun(m)); draw(root); });
    root.querySelector("#obuy").onclick=()=>{ const miss=[], extra=[];
      for(const [m,n] of Object.entries(o.need)){ if((cart[m]||0)<n) miss.push(L.matsPl[m]); else if(cart[m]>n) extra.push(L.matsPl[m]); }
      for(const m of Object.keys(cart)) if(!o.need[m]) extra.push(L.matsPl[m]);
      if(miss.length||extra.length){ const msg=[miss.length?R0.missing(miss.join(" y ")):"", extra.length?R0.extra(extra.join(" y ")):""].join(" ").trim(); say(msg); root.querySelector("#ofb").innerHTML=`<div class="fix" lang="es" dir="ltr">${esc(msg)}</div><div class="fix">${miss.length?"חסר: "+esc(miss.join(", "))+". ":""}${extra.length?"יש יותר מדי: "+esc(extra.join(", "))+". ":""}הקשיבי שוב לכמויות.</div>`; return; }
      if(G.coins<total){ toast("חסרים מטבעות: צריך "+total); return; }
      G.coins-=total; s.st="building"; s.until=Date.now()+o.hours*HOUR; saveG(); renderHud(); for(const m of Object.keys(o.need)) meet(wordFor(L.noun(m))?.id||"");
      const t=R0.ok(o.hours); say(t); root.innerHTML=`${sayBlock(ART.NPCS.ramon.draw(),t,`מושלם, יש הכול! מתחיל עכשיו. חוזר בעוד ${o.hours} שעות.`,false)}<button class="ghost" id="oback">→ חזרה</button>`; wireSay(root,t); root.querySelector("#oback").onclick=()=>{ cur=null; draw(root); }; };
  };
  openSheet("שיפוצים עם רמון", "", draw);
}
function finishObra(o, paint){ const s=obra(o.id); s.st="done"; if(!G.house.rooms.includes(o.id)) G.house.rooms.push(o.id);
  if(paint){ G.house.look=G.house.look||{}; G.house.look[o.id]=[paint[2],paint[3],"#c9a27a","#b88a5a"]; }
  if(o.id==="quincho") G.furn.push({u:"parrilla"+Date.now().toString(36), id:"parrilla", room:"quincho", x:50, y:70});
  earn(15); bump("f",20); saveG(); }

// ================= nav & boot =================
$("nav").querySelectorAll("button").forEach(b=>b.onclick=()=>{ const n=b.dataset.n; if(n==="dict") openDict(); else enterRoom(n); });
$("gear").onclick=openSettings; $("phone").onclick=()=>openPhone(); $("focus").onclick=()=>openFocus();
function saveHot(){ }
window.claude?.hot?.snapshot?.(()=>({room, chat:{scene:chat.scene,msgs:chat.msgs,autoSpeak:chat.autoSpeak}}));
setInterval(()=>{ decay(); renderHud(); drawPet(); }, 60e3);
function start(d){
  if(d&&d.chat) chat={...chat,...d.chat,busy:false};
  decay(); const nm=phoneDaily(); questsTick(); renderHud();
  if(nm) setTimeout(()=>toast("📱 "+nm+" הודעות חדשות בטלפון"),1500);
  const ga=gardenAlerts(); if(ga) setTimeout(()=>toast(ga[0]),4200);
  for(const o of (L.obras||[])){ const st=G.obras?.[o.id]; if(st&&st.st==="building"&&Date.now()>=st.until){ setTimeout(()=>toast("🔨 רמון סיים לבנות את "+o.he+"! לכי לראות"),6500); break; } }
  if(!pet()){ enterRoom("map",true); openCreator(true); } else { enterRoom(d&&d.room||"home", true); }
  G.last=Date.now(); saveG(); initCaps(); initCloud();
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
function wake(){ if(!pet()) return; decay(); const nm=phoneDaily(); questsTick(); renderHud(); drawPet(); if(nm) toast("📱 "+nm+" הודעות חדשות בטלפון"); else { const ga=gardenAlerts(); if(ga) toast(ga[0]); } }
window.__mm={toast,exportText,initCaps,closeSheet,openSettings,wake,RATE,room:()=>room,openFocus,focusToday,openPlot,openObras,openHost,openSongs,openStars,furnAct,garden,openListen,openCook,openPaint,openQuest,questsTick,addPts,openPhone,openCmd,cmdParse:t=>cmdParse(t,CMD||cmdNew()),phoneDaily,G:()=>G,S:()=>S,sched,makeOrder,level,enterRoom,openFishing,openRamen,care,openShop,openReview,openStories,openChat,openDict,openCloset};
}
