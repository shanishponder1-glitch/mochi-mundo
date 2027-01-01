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
const ltr = s => "\u2066"+s+"\u2069", rtl = s => "\u2067"+s+"\u2069"; // keep ¡! and ?¿ in place inside mixed text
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
const bootU=G.u||0; let cloudRead=false;
let L = LANGS[G.lang] || LANGS.es;
const SKEY = () => G.lang==="es" ? "che-hablemos-v1" : "che-hablemos-v1-"+G.lang;
let S;
function loadS(){ S={cards:{}, custom:{}, days:{}, settings:{newPerDay:10, autoplay:true, listenFirst:true, rate:1}};
  try{ const raw=localStorage.getItem(SKEY()); if(raw){ const o=JSON.parse(raw); S={...S,...o,settings:{...S.settings,...(o.settings||{})}}; } }catch(e){} }
loadS();
function saveS(){ try{ localStorage.setItem(SKEY(), JSON.stringify(S)); }catch(e){} }
let gTimer=null;
function saveG(){ G.u=Date.now(); try{ localStorage.setItem(GKEY, JSON.stringify(G)); }catch(e){} clearTimeout(gTimer); gTimer=setTimeout(()=>{ if(cloudRead) cloudWrite("lists/meta/game",G); },1500); }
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
    for(const s of ds.docs){ const v=s.data(); if(!v||!v.k) continue; const m=S.days[v.k]||{}; S.days[v.k]={n:Math.max(m.n||0,v.n||0),nw:Math.max(m.nw||0,v.nw||0),ok:Math.max(m.ok||0,v.ok||0),np:Math.max(m.np||0,v.np||0),xt:Math.max(m.xt||0,v.xt||0)}; }
    for(const s of cu.docs){ const v=s.data(); if(v&&v.id&&!S.custom[v.id]) S.custom[v.id]={...v}; }
    if(st.exists){ const v={...st.data()}; delete v.u; S.settings={...S.settings,...v}; }
    if(gm.exists){ const v=gm.data(); if((v.u||0)>bootU){ G={...G,...JSON.parse(JSON.stringify(v))}; } }
    moveCards(); const creatorOpen=creating; cloudRead=!(gm.metadata&&gm.metadata.fromCache&&!gm.exists);
    if(!fromCache){
      const ck=new Set(cs.docs.map(s=>s.data()&&s.data().k)); for(const k in S.cards) if(!ck.has(k)) cloudWrite(cardPath(k),{...S.cards[k],k});
      const uk=new Set(cu.docs.map(s=>s.data()&&s.data().id)); for(const k in S.custom) if(!uk.has(k)) putCustom(k);
      if(!gm.exists) cloudWrite("lists/meta/game",G);
    }
    saveS(); try{ localStorage.setItem(GKEY, JSON.stringify(G)); }catch(e){}
    phoneDaily(); questsTick(); renderHud(); if(!pet()) openCreator(true); else { if(creatorOpen) closeSheet(); decay(); enterRoom(room, true); if(creatorOpen) greetDay(); else if(!$("sheet").classList.contains("on")) levelCheck(); }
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
  if(!WHO_CACHE){ WHO_CACHE={}; for(const i of (L.islanders||[])) WHO_CACHE[i.svg]="i:"+i.n; for(const k in ART.NPCS) WHO_CACHE[ART.NPCS[k].draw()]=k; WHO_CACHE[EXTRA_IC.radio]="loc"; }
  return WHO_CACHE[svg]||null; }
async function say(text, opts={}){ heard(text); SND.duck++; try{ return await sayRaw(text,opts); } finally{ SND.duck--; } }
// The phone's voice reads a long line in one flat breath. So a line is cut where a person breathes: a short pause at a comma, a longer one
// at the end of a sentence, and a question gets its own pitch: higher when the answer is yes or no, a little higher after qué, cómo, dónde…
const WH=/^[¿¡"“\s]*(?:(?:y|pero|entonces|a|de|con|para|por|en|desde|hasta)\s+)*(?:qué|quién|quiénes|cómo|cuándo|dónde|adónde|cuál|cuáles|cuánto|cuánta|cuántos|cuántas)(?=[\s?,]|$)/i;
function prosody(text){ const out=[], T=String(text||"").replace(/\s+/g," ").replace(/([.!?…,;:])(?=[¿¡])/g,"$1 ").trim(); if(!T) return out;
  for(const sen of T.split(/(?<=[.!?…]["”»)]?)\s+/)){ const parts=sen.split(/(?<=[,;:])\s+|\s+(?=[¿¡])/).filter(x=>/[\p{L}\d]/u.test(x)), openQ=sen.includes("¿"); let q=!openQ&&sen.includes("?"), x=!sen.includes("¡")&&sen.includes("!"), kind="";
    parts.forEach((p,i)=>{ const startQ=p.includes("¿"); if(startQ) q=true; if(p.includes("¡")) x=true; if(startQ||(q&&!kind)) kind=WH.test(p.replace(/^.*¿/,""))?"wh":"sn";
      let t=p; if(q&&!p.includes("¿")) t="¿"+t; else if(x&&!q&&!p.includes("¡")&&p.includes("!")) t="¡"+t;
      const end=/[?]/.test(p), last=i===parts.length-1, e=p.match(/[.!?…,;:](?=["”»)]*$)/)?.[0]||"";
      out.push({t, k:q?kind:x?"ex":"", up:q?(kind==="wh"?1.07:end||last?1.16:1.06):x?1.05:1, r:q&&kind==="sn"&&end?.97:x?1.03:1, gap:e===","?150:e===";"||e===":"?230:e==="…"?380:e==="."?330:e?350:60});
      if(end){ q=false; kind=""; } if(p.includes("!")) x=false; }); }
  if(out.length) out.at(-1).gap=0; return out; }
let sayTok=0;
async function sayRaw(text, opts={}){
  const tok=++sayTok;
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
    speechSynthesis.cancel(); const v=deviceVoice(), base=1+((vp.p||1)-1)*.6; // very high or low voices sound like a machine, so characters stay closer to a real voice
    for(const x of prosody(text)){ if(tok!==sayTok) return;
      await new Promise(res=>{ const u=new SpeechSynthesisUtterance(x.t); u.voice=v; u.lang=v?v.lang:L.tts; u.rate=Math.min(2,rate*x.r); u.pitch=clamp(base*x.up,.5,2); u.onend=u.onerror=res; speechSynthesis.speak(u); setTimeout(res,3000+x.t.length*160/rate); });
      if(x.gap&&tok===sayTok) await wait(x.gap/rate); }
  }
}
const canSpeak = () => !!tts || ("speechSynthesis" in window);
function stopSpeak(){ sayTok++; try{ tts&&tts.stop(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} }
let dictTarget=null, srec=null;
const SRClass = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let srBlocked=false;
const canListen = () => !!dict || (!!SRClass && !srBlocked);
const KB_TIP="כאן אי אפשר להקליט מתוך האפליקציה. אפשר לדבר בכל זאת: לחצי על תיבת הכתיבה, ואז על המיקרופון במקלדת (Gboard), אחרי שמוסיפים לה ספרדית.";
function stopListen(){ setTimeout(()=>{ SND.mic=false; },400); try{ dict&&dict.stop(); }catch(e){} try{ srec&&srec.stop(); }catch(e){} }
function listenBrowser(onFinal,onPartial,onState){
  if(!SRClass){ toast("הדפדפן הזה לא מאפשר הקלטה. נסי בכרום או בטלפון, או כתבי."); onState?.("idle"); return false; }
  try{ const r=new SRClass(); srec=r; r.lang=L.tts||"es-AR"; r.interimResults=true; r.continuous=false; r.maxAlternatives=1;
    r.onresult=e=>{ let fin="", part=""; for(let i=e.resultIndex;i<e.results.length;i++){ const t=e.results[i][0].transcript; if(e.results[i].isFinal) fin+=t; else part+=t; } if(part) onPartial?.(part); if(fin) onFinal?.(fin); };
    r.onerror=e=>{ if(e.error==="not-allowed"||e.error==="service-not-allowed"){ srBlocked=true; toast("המיקרופון חסום כאן. אפשר לדבר דרך המיקרופון של המקלדת"); document.querySelectorAll("#pmic,#cmic,#mic").forEach(b=>{ b.insertAdjacentHTML("afterend",""); b.remove(); }); document.querySelectorAll(".composer").forEach(c=>{ if(!c.nextElementSibling?.classList?.contains("kbtip")) c.insertAdjacentHTML("afterend",`<p class="muted kbtip">${KB_TIP}</p>`); }); } else if(e.error==="no-speech") toast("לא שמעתי כלום, נסי שוב"); else if(e.error!=="aborted") toast("ההקלטה לא עבדה, נסי שוב או כתבי"); };
    r.onend=()=>{ if(srec===r) srec=null; onState?.("idle"); };
    r.start(); onState?.("listening"); return true;
  }catch(e){ toast("ההקלטה לא עבדה, נסי שוב או כתבי"); onState?.("idle"); return false; }
}
function listen(onFinal,onPartial,onState0){
  sayTok++;   SND.mic=true; if(SND.ctx) mixTick(); const onState=(st,r)=>{ if(st==="idle") SND.mic=false; onState0?.(st,r); };
  if(!dict) return listenBrowser(onFinal,onPartial,onState);
  dictTarget={onFinal,onPartial,onState};
  if(!listen.wired){ listen.wired=true;
    dict.onPartial(({text})=>dictTarget?.onPartial?.(text)); dict.onFinal(({text})=>dictTarget?.onFinal?.(text)); dict.onState(({state,reason})=>dictTarget?.onState?.(state,reason)); }
  dict.start().catch(e=>{ const t=dictTarget; if(e&&e.code==="not_granted"){ dict=null; } if(SRClass){ listenBrowser(t.onFinal,t.onPartial,t.onState); } else { toast("המיקרופון לא זמין כרגע"); t?.onState?.("idle"); } });
  return true;
}

// ================= coins =================
function earn(n, el){
  if(!n) return; G.coins+=n; saveG(); renderHud(); sfx("coin");
  const r=(el&&el.getBoundingClientRect&&el.getBoundingClientRect())||{left:innerWidth/2,top:innerHeight/2,width:0};
  const p=document.createElement("div"); p.className="coinpop"; p.textContent="+"+n; p.style.left=(r.left+r.width/2-10)+"px"; p.style.top=(r.top-10)+"px";
  document.body.appendChild(p); setTimeout(()=>p.remove(),1000);
}

// ================= SRS =================
// Every answer moves the word's score: easy +3, remembered +2, hard +1, forgot -2. A word is mastered (c.m) at 8 points,
// with at least 3 right answers on at least 2 different days. Known words get there in 2-3 days, hard ones in about a week.
// A word she says she already knows is mastered at once, and a right answer in the island games gives 1 point a day (credit).
// Breaks grow 10 minutes, 1, 2, 4 days; once mastered 1 week, 3 weeks, 2 months. c.ivl is the break in days, 0 while it is minutes.
const LAD=[1,2,4,7,21,60], GOAL=8, WEEK=3;
const rung = d => { let i=0; while(i<LAD.length-1&&LAD[i+1]<=d) i++; return i; };
// cards from before the score: what was counted stays counted, the rest get the points their answers would have given
function mig(c){ if(c.v===2) return c; const i=c.ivl||0, m=i>=7, n=c.reps||0;
  return {...c, v:2, rl:false, m:m?(c.last||1):0, sc:m?GOAL:i>=2?(n<2?3:6):i?4:c.step?2:0, ok:m?3:Math.min(3,n), dn:m||(i>=2&&n>1)?2:i?1:0, ld:"", ...(c.rl&&!m?{ivl:0,step:1}:{})}; }
const mastered = c => !!c&&(c.v===2?!!c.m:(c.ivl||0)>=7);
const score = c => c?Math.min(GOAL,mig(c).sc):0;
function sched(c0,g,now){
  const c={...mig(c0), reps:(c0.reps||0)+1, last:now}, day=dayKey(now), days=n=>{ c.ivl=n; c.due=dayAt(now,n); }, mins=(st,n)=>{ c.ivl=0; c.step=st; c.due=now+n*MIN; };
  if(g===1){ if(c0.ivl) c.lapses=(c.lapses||0)+1;
    if(c.m){ c.m=0; c.sc=Math.floor(c.sc/2); c.ok=c.dn=0; c.ld=""; mins(1,10); return c; }
    const r=c.ivl?rung(c.ivl):-1; c.sc=Math.max(0,c.sc-2); if(r>=2) days(LAD[r-2]); else if(r===1) mins(1,10); else mins(0,1); return c; }
  c.sc=Math.min(10,c.sc+g-1); c.ok++; if(c.ld!==day){ c.dn++; c.ld=day; }
  if(!c.m&&c.sc>=GOAL&&c.ok>=3&&c.dn>=2){ c.m=now; days(LAD[WEEK]); return c; }
  if(!c.ivl){ if(c.step||g===4) days(LAD[0]); else mins(1,g===2?5:10); return c; }
  let r=rung(c.ivl); if(g>2){ const waited=Math.round((now-(c0.last||now))/DAY), top=c.m?LAD.length-1:WEEK; r=Math.min(top,r+1); while(r<top&&LAD[r+1]<=waited) r++; }
  days(LAD[r]); return c;
}
function fmtGap(ms){ const m=Math.round(ms/MIN); if(m<60) return m<=1?"דקה":m+" דק׳"; const d=Math.round(ms/DAY); if(d<1) return "היום"; if(d===1) return "מחר"; if(d<30) return d+" ימים"; const mo=Math.round(d/30); return mo===1?"חודש":mo+" חודשים"; }
let ITEMS_CACHE=null;
function items(){
  if(!ITEMS_CACHE){ const d=L.deck.slice(), v=L.vocab.slice().sort((a,b)=>a.l-b.l), out=[]; while(d.length||v.length){ if(d.length) out.push(d.shift()); if(v.length) out.push(v.shift()); } ITEMS_CACHE=out; }
  return ITEMS_CACHE.concat(Object.values(S.custom).filter(x=>!setAside(x)).sort((a,b)=>a.at-b.at));
}
// Study holds words and short expressions. Whole sentences she once added are set aside: out of the cards and the games, still listed in the dictionary.
const LINES=["סיפור","רדיו","מאטה"];
const isSentence = (es,line) => { const t=String(es).trim(), n=norm(t).split(" ").filter(Boolean).length; return n>6||(n>2&&/[.,;:!?]\s+\S/.test(t.replace(/^[¿¡—"«\s]+/,"")))||!!line&&(n>3||n>2&&/[.!?]["”»]?$/.test(t)); };
const setAside = x => !x.wd&&isSentence(x.es,LINES.includes(x.t));
const studies = id => !(L.gone&&L.gone[id])&&!(S.custom[id]&&setAside(S.custom[id]));
// a phrase card that became a word keeps its progress on the word
function moveCards(){ for(const [a,b] of Object.entries(L.gone||{})) for(const d of ["|r","|p"]) if(S.cards[a+d]&&!S.cards[b+d]){ S.cards[b+d]={...S.cards[a+d]}; putCard(b+d); } }
const byId = {}; function itemById(id){ if(!studies(id)) return undefined; if(!byId[id]) byId[id]=items().find(x=>x.id===id); return byId[id] || S.custom[id]; }
function level(){ const m=Object.entries(S.cards).filter(([k,c])=>k.endsWith("|r")&&c.ivl>=2).length; return m>=200?3:m>=60?2:1; }
function prodUnlocked(){ return items().filter(it=>{ const r=S.cards[it.id+"|r"]; return r && !S.cards[it.id+"|p"] && (r.ivl>=2 || mastered(r)); }); }
function counts(){ const now=Date.now(); let due=0,learning=0; const eod=dayAt(now,1);
  for(const k in S.cards){ if(!studies(k.split("|")[0])) continue; const c=S.cards[k]; if(!c.ivl||c.rl){ if(c.due<=now+20*MIN) learning++; } else if(c.due<eod) due++; }
  const left=newLeft(), prod=prodNew().length; return {due,learning,newToday:Math.min(left,items().length)+prod, left}; }
// New words a day: the setting, plus the ones she asked for on top. The say-it-aloud side of a word has its own small quota.
const newLeft = () => Math.max(0,S.settings.newPerDay+(today().xt||0)-(today().nw||0));
const prodNew = () => prodUnlocked().slice(0,Math.max(0,Math.ceil(S.settings.newPerDay/2)-(today().np||0))).map(it=>it.id+"|p");
function buildQueue(){
  const now=Date.now(), eod=dayAt(now,1);
  const q=Object.keys(S.cards).filter(k=>itemById(k.split("|")[0])).filter(k=>{ const c=S.cards[k]; return (c.ivl&&!c.rl)?c.due<eod:c.due<=now+20*MIN; }).sort((a,b)=>S.cards[a].due-S.cards[b].due);
  const left=newLeft(), prod=prodNew();
  const fz=focusToday().nw; const metFirst=fz.map(itemById).filter(it=>it&&!S.cards[it.id+"|r"]).concat(items().filter(it=>!S.cards[it.id+"|r"]&&!fz.includes(it.id)));
  const rec=metFirst.slice(0,left).map(it=>it.id+"|r");
  const fresh=[]; while(prod.length||rec.length){ if(rec.length) fresh.push(rec.shift()); if(prod.length) fresh.push(prod.shift()); }
  const out=[]; let i=0; for(const k of q){ out.push(k); if(++i%4===0&&fresh.length) out.push(fresh.shift()); } return out.concat(fresh);
}
function meet(id){ if(id&&G.focus) focusHit(id); G.met[G.lang]=G.met[G.lang]||{}; if(!G.met[G.lang][id]){ G.met[G.lang][id]=Date.now(); saveG(); } }
// Words she runs into on the island. seen = days she heard or read it, n = right answers in games (one a day), want = she asked for it.
const expo = id => { G.exp=G.exp||{}; const E=G.exp[G.lang]=G.exp[G.lang]||{}; return E[id]||(E[id]={}); };
function sawWord(id){ const e=expo(id), d=dayKey(Date.now()); if(e.sd===d) return false; e.sd=d; e.seen=(e.seen||0)+1; return true; }
function credit(id){ if(!id||!studies(id)) return; meet(id); const e=expo(id), now=Date.now(), d=dayKey(now); if(e.nd===d) return; e.nd=d; e.n=(e.n||0)+1; saveG();
  const k=id+"|r", c0=S.cards[k]; if(!c0||mastered(c0)) return; const c={...mig(c0)}; c.sc=Math.min(10,c.sc+1); c.ok++; if(c.ld!==d){ c.dn++; c.ld=d; }
  if(c.sc>=GOAL&&c.ok>=3&&c.dn>=2){ c.m=now; c.ivl=LAD[WEEK]; c.due=dayAt(now,LAD[WEEK]); c.step=0; toast(`⭐ ${ltr(itemById(id).es)} נטמעה!`); sfx("star"); } S.cards[k]=c; putCard(k); if(c.m) setTimeout(levelCheck,1200); }
// what she already did with a word on the island counts from its first card
const headStart = id => { const n=Math.min(2,expo(id).n||0); return n?{v:2,sc:n,ok:n,dn:1,ld:"",m:0,reps:0}:{}; };
// the word behind a form in a sentence: the glossary of the stories first, then the word list, then regular endings
let FORMS=null;
function forms(){ if(FORMS&&FORMS.l===L) return FORMS.m; const m=new Map(), put=(k,v)=>{ if(k.length>2&&!m.has(k)) m.set(k,v); };
  for(const v of L.vocab){ const w=norm(v.es).replace(/^(el|la|los|las|un|una) /,""); if(w&&!w.includes(" ")&&!m.has(w)) m.set(w,v); }
  for(const v of L.vocab){ const raw=v.es.toLowerCase(), w=norm(v.es).replace(/^(el|la|los|las|un|una) /,""); if(!w||w.includes(" ")) continue;
    const vb=/^(el|la|los|las) /.test(raw)?null:w.match(/^(.{2,})(ar|er|ir)(se)?$/);
    if(vb){ const [,st,e]=vb, a=e==="ar"; for(const x of a?["o","as","a","amos","an","e","aste","aron","aba","abas","aban","ando","ado","ada","ate","ame"]:["o","es","e","en",e==="er"?"emos":"imos",e==="er"?"es":"is","i","iste","io","ieron","ia","ias","ian","iendo","ido","ida"]) put(st+x,v); for(const x of ["a","as","an"]) put(st+e+x,v); if(vb[3]) put(st+e,v); }
    else { if(/[aeiou]$/.test(w)){ put(w+"s",v); if(/o$/.test(w)&&!/^(el|la) /.test(raw)){ put(w.slice(0,-1)+"a",v); put(w.slice(0,-1)+"as",v); } } else { put(w+"es",v); if(/z$/.test(w)) put(w.slice(0,-1)+"ces",v); } } }
  FORMS={l:L,m}; return m; }
function wordOf(tok){ const t=String(tok).toLowerCase().replace(/[^\p{L}]/gu,""); if(!t) return null; const pn=window.MM_PARTNER||G.partner; if(pn&&pn.es&&t===pn.es.toLowerCase()) return {es:tok,he:pn.he||"שם",name:1}; const g=L.glosa&&Object.hasOwn(L.glosa,t)?L.glosa[t]:null;
  if(g){ if(g.es==="-") return {es:tok,he:g.he,name:1}; const v=wordFor(g.es); return v?{es:v.es,he:v.he,id:v.id}:{es:g.es,he:g.he}; }
  const v=forms().get(norm(t)); return v?{es:v.es,he:v.he,id:v.id}:null; }
// set expressions of the word list that appear in a sentence (hace calor, no pasa nada)
const phrasesIn = es => { const T=" "+norm(es)+" "; return L.vocab.filter(v=>{ if(/^(el|la|los|las) \S+$/i.test(v.es)) return false; const k=norm(v.es); return k.includes(" ")&&T.includes(" "+k+" "); }); };
// every line heard or read on the island goes through here once a day
let HEARD={d:"",s:new Set()};
function heard(es){ es=String(es||""); if(!pet()||!es.trim().includes(" ")) return; const d=dayKey(Date.now()); if(HEARD.d!==d) HEARD={d,s:new Set()}; if(HEARD.s.has(es)) return; HEARD.s.add(es);
  let any=false; for(const w of new Set(es.split(/\s+/).map(wordOf).filter(w=>w&&w.id).map(w=>w.id).concat(phrasesIn(es).map(v=>v.id)))) any=sawWord(w)||any; if(any) saveG(); }
// words she wrote herself, in a message that needed no correction
function said(text){ const ids=new Set(String(text||"").split(/\s+/).map(wordOf).filter(w=>w&&w.id).map(w=>w.id).concat(phrasesIn(text).map(v=>v.id))); for(const id of ids) credit(id); }
function mastery(it){ const r=S.cards[it.id+"|r"], p=S.cards[it.id+"|p"]; if(!r) return 0; return Math.max(1,Math.round((score(r)*60+score(p)*40)/GOAL)); }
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
  $("coins").textContent=G.coins; renderPhoneBadge(); renderLvBar();
  const p=pet(); $("needs").innerHTML = p&&p.needs ? NEEDS.map(([k,he,c])=>`<div class="need" title="${he}"><span>${he}</span><div class="m"><i style="width:${Math.round(p.needs[k])}%;background:${p.needs[k]<25?"var(--bad)":c}"></i></div></div>`).join("") : "";
}

// ================= world / rooms =================
const R = (es,he) => ({es,he});
const ROOMS_OUT = new Set(["bici","muelle"]); // places on the island without an inside
const ROOMS = {
  map:{scene:"map", title:R("La isla","האי"), floor:[2,98], start:[28,23], spots:L.isla.sitios.map(([id,ic,es,he])=>({id,ic,t:R(es,he),go:ROOMS_OUT.has(id)?null:id,x:MUNDO.sitios[id][0]/MUNDO.W*100,y:MUNDO.sitios[id][1]/MUNDO.H*100}))},
  juegos:{scene:"juegos", title:R("El salón de juegos","חדר המשחקים"), floor:[66,94], start:[30,90], npc:{id:"zoe",x:70,y:80,act:()=>openJuegos()}, spots:[
    {id:"tarjetas",x:20,y:44,em:"🃏",t:R(...L.juegos.tarjetas),act:()=>openTarjetas()},{id:"memo",x:50,y:44,em:"🍥",t:R(...L.juegos.memo),act:()=>openMemo()},{id:"arrastrar",x:80,y:44,em:"🧲",t:R(...L.juegos.arrastrar),act:()=>openArrastrar()},{id:"fotos",x:35,y:60,em:"📸",t:R(...L.juegos.fotos),act:()=>openFotos()},{id:"door",x:10,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]},
  heladeria:{scene:"heladeria", title:R("La heladería","הגלידרייה"), floor:[70,95], start:[30,92], npc:{id:"gigi",x:60,y:66,act:()=>openHelado()}, spots:[{id:"door",x:10,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]},
  granja:{scene:"granja", title:R("La granja","החווה"), floor:[66,95], start:[34,92], npc:{id:"nelly",x:64,y:78,act:()=>openGranja()}, spots:[{id:"door",x:10,y:90,ic:"door",t:R("salir","לאי"),go:"map"}]},
  faro:{scene:"faro", title:R("El faro","המגדלור"), floor:[66,95], start:[30,92], npc:{id:"farero",x:70,y:82,act:()=>openFaro()}, spots:[{id:"door",x:10,y:88,ic:"muelle",t:R("al bote","לסירה"),go:"map"}]},
  plaza:{scene:"plaza", title:R("La plaza","הכיכר"), floor:[64,95], start:[30,92], npc:{id:"coco",x:66,y:74,act:()=>openMemo()}, spots:[{id:"door",x:10,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]},
  playa:{scene:"playa", title:R("La playa","החוף"), floor:[62,95], start:[40,92], npc:{id:"quique",x:62,y:74,act:()=>openTesoro()}, spots:[{id:"door",x:10,y:88,ic:"door",t:R("salir","לאי"),go:"map"}]},
  club:{scene:"home", look:["#fff3e0","#ffe6c4","#a87452","#8e5f40"], title:R("El club del mate","מועדון המאטה"), floor:[66,92], start:[30,88], npc:{id:"panda",x:62,y:78,act:()=>openListen("ronda")}, decor2:[["alfombra",50,88],["sillon",84,70],["guitarra",12,62],["tocadiscos",84,48],["reloj",42,24],["bandoneon",36,62]], spots:[{id:"radio",x:22,y:40,ic:"radio",t:R("Radio Che","רדיו: האזנה"),act:()=>openListen("radio")},{id:"ronda",x:62,y:52,ic:"mate",t:R("la ronda","סבב מאטה"),act:()=>openListen("ronda")},{id:"door",x:10,y:90,ic:"door",t:R("salir","לאי"),go:"map"}]},
  barrio:{scene:"barrio", title:R("El barrio","השכונה"), floor:[70,82], start:[50,76], spots:[{id:"door",x:50,y:90,ic:"door",t:R("salir","לאי"),go:"map"}]},
  home:{scene:"home", title:R("Mi casa","הבית שלי"), floor:[66,90], start:[36,82], spots:[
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
  neko:[["¡Buenas! ¿Qué vas a llevar?","שלום! מה תיקחי?"],["Hoy tenemos cosas re lindas.","היום יש לנו דברים ממש יפים."]],
  coco:[["¿Jugamos al Memotest?","נשחק במשחק הזיכרון?"],["Tranqui, sentate un rato en la plaza.","בנחת, שבי קצת בכיכר."]],
  zoe:[["¿Jugamos con las palabras?","נשחק עם המילים?"],["¡Hoy te gano yo!","היום אני אנצח אותך!"]],
  gigi:[["¡Hola! ¿De qué lo querés?","היי! באיזה טעם את רוצה?"],["Hoy hay dulce de leche casero.","היום יש דולסה דה לצ'ה ביתית."]],
  nelly:[["¡Bienvenida al campo!","ברוכה הבאה לחווה!"],["¿Me ayudás con los animales?","תעזרי לי עם החיות?"]],
  farero:[["¡Una visita! Acá no viene nadie.","אורחת! אף אחד לא בא לכאן."],["Desde arriba se ve todo el lago.","מלמעלה רואים את כל האגם."]],
  quique:[["¡Hay tesoros en la arena!","יש אוצרות בחול!"],["¿Tenés una pala? Vamos a cavar.","יש לך את? בואי נחפור."]]
};
const EXTRA_IC = {
  bath:`<svg viewBox="0 0 60 60"><path d="M6 30 h48 v8 q0 14 -14 14 h-20 q-14 0 -14 -14z" fill="#fff" stroke="#bfe4fb" stroke-width="3"/><circle cx="20" cy="24" r="6" fill="#e6f6ff"/><circle cx="30" cy="20" r="8" fill="#e6f6ff"/><circle cx="40" cy="25" r="6" fill="#e6f6ff"/><path d="M48 30 V10 h-8" stroke="#aaa" stroke-width="3" fill="none"/></svg>`,
  closet:`<svg viewBox="0 0 60 60"><rect x="10" y="4" width="40" height="52" rx="4" fill="#d9a066"/><path d="M30 4 v52" stroke="#a06a40" stroke-width="2"/><circle cx="26" cy="30" r="2" fill="#6a4028"/><circle cx="34" cy="30" r="2" fill="#6a4028"/></svg>`,
  rooms:`<svg viewBox="0 0 60 60"><rect x="6" y="10" width="22" height="20" fill="#ffe9ef" stroke="#ff8fab" stroke-width="2"/><rect x="32" y="10" width="22" height="20" fill="#e9f6ff" stroke="#8fd3f4" stroke-width="2"/><rect x="6" y="34" width="22" height="20" fill="#f3ecff" stroke="#9b7fe0" stroke-width="2"/><rect x="32" y="34" width="22" height="20" fill="#e6fbf3" stroke="#5bbf6a" stroke-width="2"/><path d="M43 39 v10 M38 44 h10" stroke="#5bbf6a" stroke-width="3"/></svg>`,
  deco:`<svg viewBox="0 0 60 60"><rect x="8" y="30" width="44" height="22" rx="8" fill="#ffd23f"/><rect x="14" y="20" width="32" height="14" rx="6" fill="#ffe7a3"/><path d="M40 6 l14 14 l-6 6 l-14 -14z" fill="#ff8fab"/><path d="M34 12 l-6 6" stroke="#ff8fab" stroke-width="4"/></svg>`,
  cmd:`<svg viewBox="0 0 60 60"><path d="M8 10 h44 a6 6 0 0 1 6 6 v20 a6 6 0 0 1 -6 6 h-26 l-10 10 v-10 h-8 a6 6 0 0 1 -6 -6 v-20 a6 6 0 0 1 6 -6z" fill="#ffd23f"/><text x="30" y="33" direction="ltr" unicode-bidi="embed" font-size="16" text-anchor="middle" font-weight="700" fill="#7a4a00">¡Dale!</text></svg>`,
  radio:`<svg viewBox="0 0 60 60"><rect x="6" y="20" width="48" height="32" rx="8" fill="#ff8fab"/><circle cx="20" cy="36" r="9" fill="#fff"/><circle cx="20" cy="36" r="4" fill="#e0587e"/><rect x="34" y="28" width="14" height="6" rx="2" fill="#fff"/><circle cx="38" cy="43" r="3" fill="#fff"/><circle cx="46" cy="43" r="3" fill="#fff"/><path d="M14 20 L40 6" stroke="#555" stroke-width="3"/></svg>`,
  stairs:`<svg viewBox="0 0 60 60"><path d="M6 56V46H18V36H30V26H42V16H54V56z" fill="#d9a066"/><path d="M6 46H18V36H30V26H42V16H54" stroke="#a06a40" stroke-width="3" fill="none"/><path d="M8 34L46 4" stroke="#ff8fab" stroke-width="5" stroke-linecap="round"/><path d="M14 30V40M28 19V30M42 8V18" stroke="#ff8fab" stroke-width="3"/></svg>`,
  door:`<svg viewBox="0 0 60 60"><rect x="14" y="6" width="32" height="50" rx="14" fill="#ffc9d6" stroke="#fff" stroke-width="3"/><circle cx="38" cy="32" r="3" fill="#e0587e"/></svg>`
};
const FURN_POS = {lampara:[30,52],alfombra:[50,80],planta:[66,58],mesa:[34,66],cuadro:[26,26],linterna:[74,22],bonsai:[66,70],almohadon:[60,86],pecera:[40,46],tele:[50,48]};
// ---- house: rooms & furniture instances ----
function migrateHouse(){
  if(!G.house) G.house={rooms:["sala"]};
  if(!G.furn){ G.furn=[]; for(const f of (G.own||[])) if(FURN.includes(f)){ const pos=FURN_POS[f]||[50,70]; G.furn.push({u:f+Date.now().toString(36)+Math.random().toString(36).slice(2,5), id:f, room:(G.placed||[]).includes(f)?"sala":null, x:pos[0], y:pos[1]}); } G.own=(G.own||[]).filter(f=>!FURN.includes(f)); }
  // the fridge, bath, toys, bed and wardrobe used to be nailed to the living room; now they are furniture like the rest
  if(!G.house.base){ G.house.base=1; for(const [id,x,y] of L.casa.base) G.furn.push({u:"base-"+id,id,b:1,room:"sala",x,y}); }
  G.friends=G.friends||{}; G.chatmem=G.chatmem||{};
}
const homeKey = id => id==="home" ? "sala" : id.startsWith("home-") ? id.slice(5) : null;
function getRoom(id){
  const hk=homeKey(id); if(ROOMS[id]&&!hk) return ROOMS[id];
  if(hk){ if(!G.house.rooms.includes(hk)) return null; const t=kindOf(hk), T=L.tipos[t], out=OUTDOOR.includes(hk), nm=roomNm(hk), cook={id:"cook",x:50,y:46,ic:"hornalla",t:R("cocinar","לבשל"),act:()=>openCook()};
    if(id==="home") return {...ROOMS.home, title:t==="sala"?ROOMS.home.title:R(nm[0],nm[1]), look:lookOf(hk), spots:ROOMS.home.spots.concat(t==="cocina"?[cook]:[])};
    return {scene:T.scene||(out?"garden":"home"), look:lookOf(hk), title:R(nm[0],nm[1]), floor:out?[52,92]:[66,90], decor2:t==="quincho"?[["banco",20,70],["farol",86,58]]:null, start:[40,82], spots:[
      {id:"deco",x:80,y:29,ic:"deco",t:R("decorar","לסדר רהיטים"),act:()=>startEdit()}].concat(t==="cocina"?[{...cook,x:28,y:42}]:[],hk==="jardin"?[{id:"galpon",x:20,y:33,ic:"galpon",t:R("el galpón","כלים ושדרוגים"),act:()=>openGalpon()}]:[])}; }
  if(id.startsWith("visit-")){ const n=id.slice(6), P=L.people[n]; if(!P) return null; const nm=ART.NPCS[n].name;
    return {scene:"home", look:P.wall, title:R("La casa de "+nm, "הבית של "+P.he), floor:[66,90], start:[26,86], npc:{id:n,x:62,y:78,act:()=>openVisit(n)}, decor:P.decor, spots:[{id:"door",x:10,y:88,ic:"door",t:R("salir","לשכונה"),go:"barrio"}]}; }
  return null;
}
const PEOPLE_DECOR={maki:[["tele",80,46],["calendario",20,30],["bombo",20,66],["sillon",40,68],["alfombra",50,86]],nigiri:[["cucu",24,26],["cuadro",74,26],["mesa",28,66],["florero",28,54],["cafetera",86,58]],usagi:[["piano",22,62],["cuadro",50,26],["guitarra",88,56],["planta",8,56],["almohadon",40,88]],panda:[["reloj",50,24],["bonsai",16,60],["pava",36,60],["kotatsu",84,68],["farol",90,46]],kitsune:[["linterna",26,22],["reloj",50,24],["globoterraqueo",20,60],["estante",84,54],["espejo",40,60]],tanuki:[["linterna",78,20],["tocadiscos",22,58],["estante",86,54],["kotatsu",34,76],["bandoneon",42,58]]};
let room="map", petPos=[50,62], busy=false, editMode=false;
function enterRoom(id, instant, via){
  migrateHouse(); if(editMode) stopEdit(true); $("pet").querySelector(".bubble")?.remove(); clearTimeout(petBubble.h);
  let R0=getRoom(id); if(!R0||areaLv(id)>playerLv()){ id="map"; R0=ROOMS.map; }
  const from=room; if(!via) houseTok++; standUp(); stopTravel(); if(via) slideOut(via);
  room=id; document.body.classList.toggle("onmap",id==="map");
  $("view-dict").classList.remove("on");
  const navKey = id==="map"||id==="home" ? id : homeKey(id) ? "home" : "";
  document.querySelectorAll("#nav button").forEach(b=>{ if(b.dataset.n===navKey) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current"); });
  { const lk=R0.look; $("bg").innerHTML=lk?ART.SCENES[R0.scene](...lk):ART.SCENES[R0.scene](); }
  const sp=$("spots");
  let html=`<div class="room-title"><span class="es" lang="es">${esc(R0.title.es)}</span>${esc(R0.title.he)}</div>`;
  const hk=homeKey(id);
  if(hk){ for(const f of G.furn.filter(f=>f.room===hk)) html+=furnEl(f); }
  if(hk) html+=doorsHTML(hk);
  if(id==="map") html+=islandHTML();
  if(R0.decor2){ for(const [f,x,y] of R0.decor2) html+=`<div class="spot furn" style="left:${x}%;top:${y}%" data-fx="${f}"><div class="ic" style="width:${SIZE[f]||70}px;height:${SIZE[f]||70}px">${itemPic(f)}</div></div>`; }
  if(id.startsWith("visit-")){ for(const [f,x,y] of (PEOPLE_DECOR[id.slice(6)]||[])) html+=`<div class="spot furn" style="left:${x}%;top:${y}%" data-fx="${f}"><div class="ic" style="width:${SIZE[f]||70}px;height:${SIZE[f]||70}px">${itemPic(f)}</div></div>`; }
  let spots=R0.spots.slice();
  if(id==="home"){ spots=spots.concat([{id:"deco",x:80,y:29,ic:"deco",t:R("decorar","לסדר רהיטים"),act:()=>startEdit()},{id:"cmd",x:20,y:29,ic:"cmd",t:R("¡Dale!","לתת לו הוראות"),act:()=>openCmd()}]); }
  if(id==="barrio"){ spots=Object.keys(L.people).map((n,i)=>({id:"h"+n,x:[20,50,80,20,50,80][i],y:[34,30,34,62,58,62][i],ic:L.people[n].house,t:R((questAt(n)?"⭐ ":"")+ART.NPCS[n].name.replace(" la kitsune",""),(G.friends[n]?"♥".repeat(Math.min(5,Math.floor((G.friends[n].pts||0)/4))):"")||"לבקר"),go:"visit-"+n})).concat(R0.spots); }
  const ev=eventToday(); if(ev&&ev.room===id) spots.push({id:"event",x:ev.x,y:ev.y,em:ev.s,t:R(gday().ev?"¡Otra vez!":"¡La fiesta!",gday().ev?"לשחק שוב":"האירוע של היום"),act:()=>openEvent()});
  for(let s of spots){ if(s.em){ html+=`<button class="spot evs" data-spot="${s.id}" style="left:${s.x}%;top:${s.y}%"><div class="ic em">${s.em}</div><span class="lbl alert" lang="es">${esc(s.t.es)}<small>${esc(s.t.he)}</small></span></button>`; continue; }
    const need=id==="map"?areaLv(s.go):0; if(need>playerLv()){ html+=`<button class="spot locked" data-lock="${need}" style="left:${s.x}%;top:${s.y}%"><div class="ic">${ART.MAPICON[s.ic]}</div><span class="lbl" lang="es">${esc(s.t.es)}<small>🔒 ברמה ${need}</small></span></button>`; continue; }
    if(id==="map"&&ev&&s.id===ev.room) s={...s,t:R(s.t.es,"🎉 "+ev.he)};
    const ic=ART.MAPICON[s.ic]||ART.ITEMS[s.ic]||EXTRA_IC[s.ic]||"";
    html+=`<button class="spot ${id==="map"?"site":""}" data-spot="${s.id}" style="left:${s.x}%;top:${s.y}%"><div class="ic">${ic}</div><span class="lbl" lang="es">${esc(s.t.es)}<small>${esc(s.t.he)}</small></span></button>`; }
  let npc=R0.npc;
  if(id==="home"&&!npc){ const v=friendVisitor(); if(v) npc={id:v,x:72,y:80,act:()=>openVisit(v,true),visiting:true}; }
  if(npc){ const n=ART.NPCS[npc.id]; html+=`<button class="npc" data-npc="1" data-who="${npc.id}" style="left:${npc.x}%;top:${npc.y}%">${n.draw()}<span class="nm" lang="es">${esc(n.name)}</span></button>`; }
  if(id==="home-jardin"){ const gd=garden(); html+=gd.plots.map(plotHTML).join(""); }
  sp.innerHTML=html;
  sp.querySelectorAll("[data-plot]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(editMode) return; const i=+b.dataset.plot; walkTo(PLOTS[i][0],PLOTS[i][1]+8); openPlot(i); });
  sp.querySelectorAll(".furn[data-fu]").forEach(el=>{ const f=G.furn.find(x=>x.u===el.dataset.fu); if(f) el.classList.add("act"); el.addEventListener("click",e=>{ if(editMode) return; e.stopPropagation(); if(f) tapFurn(f.id,el,true); }); });
  sp.querySelectorAll("[data-fx]").forEach(el=>{ el.classList.add("act"); el.addEventListener("click",e=>{ e.stopPropagation(); tapFurn(el.dataset.fx,el,false); }); });
  sp.querySelectorAll("[data-lock]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); toast(`המקום הזה נפתח ברמה ${b.dataset.lock}. עוד ${Math.max(1,lvNeed(+b.dataset.lock)-lvWords().stable)} מילים שנטמעות`); });
  sp.querySelectorAll("[data-spot]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(editMode) return; const s=spots.find(x=>x.id===b.dataset.spot); if(room==="map") return goSite(s);
    walkTo(s.x, clamp(s.y+6,R0.floor[0],R0.floor[1])); if(s.go) setTimeout(()=>enterRoom(s.go),250); else s.act&&s.act(); });
  const nb=sp.querySelector("[data-npc]"); if(nb) nb.onclick=e=>{ e.stopPropagation(); if(editMode) return; walkTo(npc.x-14, clamp(npc.y+4,R0.floor[0],R0.floor[1])); npc.act(); };
  sp.querySelectorAll("[data-room]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); if(!editMode) walkHouse(b.dataset.room); });
  applyLight(); applyLuz(); petPos=via?(via.up?[via.x,via.y]:[via.d>0?5:95,clamp(petPos[1],R0.floor[0]+4,R0.floor[1])]):id==="map"?mapStart(from):R0.start.slice(); if(id==="map") wireIsland(); setCam(); placePet(true); drawPet(); renderPlan(); renderMision(); if(via) slideIn(via); $("emenu").hidden=true; dressEvent(); spawnLife();
  if(npc){ const lines=npc.visiting?[[rnd(L.quest.visit),""]]:id.startsWith("visit-")?[[rnd(L.quest.hi),""]]:NPC_LINES[npc.id]; if(lines) setTimeout(()=>npcSay(nb, rnd(lines)), instant?200:450); }
  if(id==="home"&&!npc&&!via) setTimeout(()=>{ if(room==="home") petGreet(); },600);
  saveHot();
}
function furnEl(f){ const he=f.b&&L.casa.base.find(x=>x[0]===f.id)?.[3], z=furnSize(f); return `<div class="spot furn" data-fu="${esc(f.u)}" style="left:${f.x}%;top:${f.y}%"><div class="ic" style="width:${z}px;height:${z}px;${f.fl?"transform:scaleX(-1)":""}">${itemPic(f.id)}</div>${he?`<span class="lbl" lang="es">${esc(L.noun(f.id))}<small>${esc(he)}</small></span>`:""}</div>`; }
// ---- edit (decorate) mode ----
function startEdit(){
  const hk=homeKey(room); if(!hk) return; if(startEdit.k!==hk){ startEdit.k=hk; undo=[]; } lifeTok++; actors.forEach(a=>a.el.remove()); actors=[]; editMode=true; standUp(); renderEditBar();
  $("spots").querySelectorAll(".spot:not(.furn)").forEach(b=>b.style.opacity=".35");
  $("pet").style.opacity=".35"; wireDrag();
}
let undo=[];
const keep=()=>{ undo.push(JSON.stringify(G.furn)); if(undo.length>25) undo.shift(); };
function stopEdit(silent){ editMode=false; storeOpen=false; picked=null; if(!silent) undo=[]; document.body.classList.remove("editing"); $("editbar")?.remove(); $("pet").style.opacity=""; if(!silent) enterRoom(room,true); }
let storeOpen=false, picked=null;
function renderEditBar(){
  $("editbar")?.remove(); const hk=homeKey(room), store=G.furn.filter(f=>!f.room), f=picked&&G.furn.find(x=>x.u===picked&&x.room===hk);
  document.body.classList.add("editing"); $("spots").querySelectorAll(".furn[data-fu]").forEach(el=>el.classList.toggle("sel",!!f&&el.dataset.fu===f.u));
  const bar=document.createElement("div"); bar.id="editbar"; const rooms=houseRow().filter(k=>k!==hk);
  bar.innerHTML=f?`<div class="row"><b><span class="es" lang="es">${esc(L.noun(f.id))}</span> · ${esc(L.he(f.id))}</b><button data-fz="-1" aria-label="להקטין">➖</button><button data-fz="1" aria-label="להגדיל">➕</button><button id="eflip" aria-label="להפוך כיוון">↔️</button><button id="efront" aria-label="להעביר קדימה או אחורה">🔃</button><button class="pri" id="eok" aria-label="סיימתי עם הרהיט">✓</button></div>
      <div class="store"><span class="muted" style="align-self:center;flex:none">להעביר ל:</span>${rooms.map(k=>`<button data-mv="${k}"><span style="font-size:20px">${roomIc(k)}</span><span class="es" lang="es">${esc(roomNm(k)[0])}</span></button>`).join("")}<button id="eback"><span style="font-size:20px">📦</span><span>מחסן</span></button></div>`
    :`<div class="row"><b>גררי להזזה · לחיצה פותחת אפשרויות</b><button id="eundo" aria-label="לבטל את השינוי האחרון" ${undo.length?"":"disabled"}>↩</button><button id="estore">📦 מחסן (${store.length}) ${storeOpen?"▴":"▾"}</button><button class="pri" id="edone">סיימתי</button></div>
    ${storeOpen?"":`<div class="store tools">${hk!=="jardin"?`<button id="etipo">🔄 אופי החדר</button>`:""}<button id="epaint">🎨 צבע ואור</button><button id="efalta">🧩 מה חסר</button><button id="emap">🗺️ מפת הבית</button><button id="esaves">💾 פריסות</button><button id="eempty">📦 לפנות הכול</button></div>`}
    ${storeOpen?`<div class="store">${store.length?store.map(f=>`<button data-put="${esc(f.u)}">${ART.ITEMS[f.id]}<span class="es" lang="es">${esc(L.bare(f.id))}</span></button>`).join(""):`<span class="muted">המחסן ריק. רהיטים קונים בשוק.</span>`}</div>`:""}`;
  $("stage").appendChild(bar);
  const on=(q,fn)=>bar.querySelector(q)?.addEventListener("click",fn), elOf=()=>$("spots").querySelector(`[data-fu="${CSS.escape(f.u)}"]`);
  on("#edone",()=>stopEdit()); on("#epaint",()=>openPaint(hk)); on("#etipo",()=>openTipo(hk)); on("#efalta",()=>openFalta(hk)); on("#emap",()=>openPlano(hk)); on("#esaves",()=>openSaves());
  on("#eundo",()=>{ const u=undo.pop(); if(!u) return; G.furn=JSON.parse(u); picked=null; saveG(); refreshHome(); });
  on("#eempty",()=>{ if(!G.furn.some(f=>f.room===hk)) return; keep(); for(const f of G.furn) if(f.room===hk) f.room=null; saveG(); refreshHome(); say("Guardamos todo.",{who:"pet"}); toast("כל הרהיטים במחסן. ↩ מחזיר אותם"); });
  on("#efront",()=>{ keep(); const i=G.furn.indexOf(f), last=G.furn.filter(x=>x.room===hk).at(-1)===f; G.furn.splice(i,1); last?G.furn.unshift(f):G.furn.push(f); saveG(); const p=picked; refreshHome(); picked=p; renderEditBar(); toast(last?"עכשיו מאחורה":"עכשיו מקדימה"); }); on("#estore",()=>{ storeOpen=!storeOpen; renderEditBar(); }); on("#eok",()=>{ picked=null; renderEditBar(); });
  const gone=(k,msg)=>{ keep(); elOf()?.remove(); f.room=k; picked=null; saveG(); renderEditBar(); toast(msg); };
  on("#eback",()=>gone(null,"עכשיו במחסן: "+L.he(f.id)));
  const redraw=()=>{ saveG(); const el=elOf(); el.insertAdjacentHTML("afterend",furnEl(f)); el.remove(); wireDrag(); renderEditBar(); };
  on("#eflip",()=>{ keep(); f.fl=f.fl?0:1; redraw(); }); bar.querySelectorAll("[data-fz]").forEach(b=>b.onclick=()=>{ keep(); f.sz=clamp((f.sz||0)+(+b.dataset.fz),-2,4); redraw(); });
  bar.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{ const k=b.dataset.mv; f.y=Math.max(f.y,OUTDOOR.includes(k)?50:f.y); say(deDel(`Llevamos ${L.noun(f.id)} a ${roomNm(k)[0]}.`),{who:"pet"}); gone(k,`עכשיו ב${heOf(roomNm(k)[1])}: ${L.he(f.id)}`); });
  bar.querySelectorAll("[data-put]").forEach(b=>b.onclick=()=>{ keep(); const f=G.furn.find(x=>x.u===b.dataset.put); f.room=hk; f.x=Math.round(25+Math.random()*50); f.y=Math.round(62+Math.random()*22); saveG(); say(L.noun(f.id)); $("spots").insertAdjacentHTML("beforeend",furnEl(f)); storeOpen=false; renderEditBar(); wireDrag(); });
}
function wireDrag(){
  $("spots").querySelectorAll(".furn[data-fu]").forEach(el=>{ if(el.dataset.w) return; el.dataset.w="1"; let sx,sy,moved=false;
    el.onpointerdown=e=>{ if(!editMode) return; e.preventDefault(); el.setPointerCapture(e.pointerId); sx=e.clientX; sy=e.clientY; moved=false; };
    el.onpointermove=e=>{ if(!editMode||sx==null) return; if(Math.hypot(e.clientX-sx,e.clientY-sy)>6) moved=true; if(!moved) return;
      const r=$("stage").getBoundingClientRect(); el.style.left=clamp((e.clientX-r.left)/r.width*100,4,96)+"%"; el.style.top=clamp((e.clientY-r.top)/r.height*100,8,94)+"%"; };
    el.onpointerup=e=>{ if(!editMode||sx==null) return; sx=null; const f=G.furn.find(x=>x.u===el.dataset.fu); if(!f) return;
      if(moved){ keep(); f.x=parseFloat(el.style.left); f.y=parseFloat(el.style.top); saveG(); renderEditBar(); const l=whereLine(f); if(l){ say(l[0],{who:"pet"}); toast(ltr(l[0])+" "+l[1]); } } else { picked=picked===f.u?null:f.u; if(picked) say(L.noun(f.id)); renderEditBar(); } };
  });
}
const EXTRA_MAX=4, extraCost = () => 120+60*ownRooms().filter(k=>/^pieza/.test(k)).length;
function openRooms(){
  const draw=root=>{ const n=ownRooms().filter(k=>/^pieza/.test(k)).length, base=Object.entries(L.homeRooms).filter(([k,v])=>v[2]&&!G.house.rooms.includes(k));
    root.innerHTML=`<p class="muted">כל חדר חדש נכנס למפת הבית, ואפשר לגרור אותו לכל מקום ולשנות את האופי שלו.</p><button class="big" id="rmap" style="margin:0 0 8px">🗺 למפת הבית</button><button class="big" id="ramon" style="margin:0 0 8px">🔨 שיפוצים גדולים עם Don Ramón</button><div class="shop">
      ${n<EXTRA_MAX?`<div class="it choice"><span style="font-size:34px;line-height:1.2">➕</span><span class="es" lang="es" style="font-size:18px">un cuarto nuevo</span><small class="muted">חדר נוסף: עבודה, משחקים, מוזיקה, ספרייה…</small><button class="pri" id="rnew" ${G.coins<extraCost()?"disabled":""}><span class="price"><i></i>${extraCost()}</span></button></div>`:""}
      ${base.map(([k,[es,he,price]])=>`<div class="it choice"><span style="font-size:34px;line-height:1.2">${L.casa.ic[k]}</span><span class="es" lang="es" style="font-size:18px">${esc(es)}</span><small class="muted">${esc(he)}</small><button class="pri" data-buy="${k}" ${G.coins<price?"disabled":""}><span class="price"><i></i>${price}</span></button></div>`).join("")}
      ${houseRow().map(k=>`<div class="it choice owned"><span style="font-size:34px;line-height:1.2">${roomIc(k)}</span><span class="es" lang="es" style="font-size:18px">${esc(roomNm(k)[0])}</span><small class="muted">${esc(roomNm(k)[1])}</small><button data-go="${k}">להיכנס</button></div>`).join("")}</div>`;
    root.querySelector("#ramon").onclick=()=>{ closeSheet(); openObras(); }; root.querySelector("#rmap").onclick=()=>openPlano();
    root.querySelector("#rnew")?.addEventListener("click",()=>{ const c=extraCost(); if(G.coins<c) return; let i=1; while(G.house.rooms.includes("pieza"+i)) i++; const k="pieza"+i; G.coins-=c; G.house.rooms.push(k); (G.house.gratis=G.house.gratis||{})[k]=1; housePos(); saveG(); renderHud(); sfx("star"); say("¡Un cuarto nuevo! ¿Para qué lo usamos?",{who:"ramon"}); openTipo(k); });
    root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ const k=b.dataset.go; onClose=null; closeSheet(); if(homeKey(room)) refreshHome(); walkHouse(k); });
    root.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{ const k=b.dataset.buy, pr=L.homeRooms[k][2]; if(G.coins<pr) return; G.coins-=pr; G.house.rooms.push(k); housePos(); saveG(); renderHud(); say(`¡Qué lindo! Ahora tenemos ${L.homeRooms[k][0]}.`); toast("נוסף חדר: "+L.homeRooms[k][1]); draw(root); });
  };
  openSheet("החדרים בבית", "", draw, ()=>refreshHome());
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
function fitBubble(b){ const r=b.getBoundingClientRect(), s=$("stage").getBoundingClientRect(); const dx=r.left<s.left+4?s.left+4-r.left:r.right>s.right-4?s.right-4-r.right:0; if(dx) b.style.setProperty("--dx",dx+"px"); }
function npcSay(el, [es,he], ms){
  if(!el) return; el.querySelector(".bubble")?.remove();
  const b=document.createElement("span"); b.className="bubble"; b.setAttribute("role","button");
  b.innerHTML=`<span class="es" lang="es">${esc(es)}</span><span class="he">${esc(he)}</span>`;
  b.onclick=e=>{ e.stopPropagation(); b.classList.toggle("open"); say(es,{who:el.dataset.who||null}); };
  el.appendChild(b); fitBubble(b); setTimeout(()=>b.remove(),ms||7000);
}
function petBubble(es,he,ms){
  const el=$("pet"); el.querySelector(".bubble")?.remove(); if(!es) return;
  const b=document.createElement("span"); b.className="bubble";
  b.innerHTML=`<span class="es" lang="es">${esc(es)}</span><span class="he">${esc(he||"")}</span>`;
  b.onclick=e=>{ e.stopPropagation(); b.classList.toggle("open"); say(es,{who:"pet"}); };
  el.appendChild(b); fitBubble(b); clearTimeout(petBubble.h); petBubble.h=setTimeout(()=>b.remove(),ms||6000);
}
function petGreet(){
  const p=pet(); if(!p) return; const n=p.needs; const away=Date.now()-(G.last||Date.now());
  if(away>DAY){ petBubble(L.reply.missed,"התגעגעתי אלייך המון!"); G.last=Date.now(); saveG(); return; }
  const low=NEEDS.map(x=>x[0]).sort((a,b)=>n[a]-n[b])[0];
  if(n[low]<55){ const m={h:["Tengo hambre…","אני רעב/ה..."],c:["Estoy re sucio…","אני ממש מלוכלך/ת..."],f:["Estoy aburrido…","משעמם לי..."],s:["Tengo sueño…","אני עייף/ה..."]}[low]; petBubble(m[0],m[1]); }
  else petBubble(rnd(L.greet),"");
}
function placePet(instant){ const el=$("pet"); if(instant){ el.style.transition="none"; } el.style.left=petPos[0]+"%"; el.style.top=petPos[1]+"%"; if(instant){ el.offsetHeight; el.style.transition=""; } }
function drawPet(){ const p=pet(); if(!p) return; $("pet").querySelector(".flip").innerHTML=ART.pet(p,seat?.pose==="colgado"||seat?.pose==="acostado"?"sleepy":mood())+vehicle(); }
function walkTo(x,y,then,edge){
  standUp(); if(room==="map") return travel([x*MUNDO.W/100,y*MUNDO.H/100],then);
  const R0=getRoom(room); y=clamp(y,R0.floor[0],R0.floor[1]); if(!edge) x=clamp(x,6,94);
  const el=$("pet"); const dir = x<petPos[0] ? -1 : 1; el.querySelector(".flip").style.transform=`scaleX(${dir})`;
  const dist=Math.hypot(x-petPos[0],y-petPos[1]); const t=Math.max(.25,Math.min(1.4,dist/45))*(hurry?.6:1);
  el.style.transitionDuration=t+"s"; el.classList.add("walk"); petPos=[x,y]; placePet(false);
  clearTimeout(walkTo.h); walkTo.h=setTimeout(()=>{ el.classList.remove("walk"); then&&then(); }, t*1000+30);
}
$("stage").addEventListener("click", e=>{
  if(editMode||e.target.closest("button,.bubble,.furn")||$("view-dict").classList.contains("on")) return;
  $("emenu").hidden=true; lastPet=Date.now(); const pr=$("pet").querySelector(".flip").getBoundingClientRect(); if(pet()&&e.clientX>pr.left&&e.clientX<pr.right&&e.clientY>pr.top&&e.clientY<pr.bottom){ touchPet(); return; }
  const r=$("cam").getBoundingClientRect(); walkTo((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);
});

// ================= the house plan: every room sits on a cell of a free map =================
const SIZE={sofa:112,cama:108,futon:92,sillon:84,banco:92,hamaca:96,mesa:88,silla:68,sillajardin:72,banqueta:58,puf:78,mecedora:82,reposera:108,hamacaparaguaya:150,pileta:176,sombrilla:124,mesajardin:92,mesaratona:88,escritorio:98,juguetes:62,banadera:92,heladera:78,ropero:80,...L.muebles.size};
const furnSize = f => Math.round((SIZE[f.id]||70)*(1+.15*(f.sz||0)));
const roomId = k => k==="sala"?"home":"home-"+k;
const GW=6, GH=7;
const kindOf = k => { const t=G.house?.kind?.[k]; return L.tipos[t]?t:L.tipos[k]?k:"estudio"; }; // rooms added later are called pieza1, pieza2…
const ownRooms = () => [...new Set(G.house.rooms)].filter(k=>L.homeRooms[k]||/^pieza\d+$/.test(k));
const roomIc = k => L.tipos[kindOf(k)].ic;
// two bedrooms: el dormitorio, el dormitorio 2
function roomNm(k){ const t=kindOf(k), T=L.tipos[t], n=ownRooms().filter(x=>kindOf(x)===t).indexOf(k); return n>0?[T.es+" "+(n+1),T.he+" "+(n+1)]:[T.es,T.he]; }
const lookOf = k => G.house.look?.[k]||L.tipos[kindOf(k)].look||null;
function housePos(){ const H=G.house, R=ownRooms(), fresh=!H.pos, P=H.pos=H.pos||{}, key=([x,y])=>x+","+y; let ch=fresh;
  if(fresh){ const main=L.casa.fila.filter(k=>R.includes(k)&&k!=="altillo"&&k!=="terraza"), x0=Math.floor((GW-main.length)/2); main.forEach((k,i)=>{ P[k]=[x0+i,3]; }); ["altillo","terraza"].filter(k=>R.includes(k)).forEach((k,i)=>{ P[k]=[x0+i,2]; }); }
  const used=new Set(); for(const k of Object.keys(P)){ const p=P[k]; if(!R.includes(k)||!Array.isArray(p)||!(p[0]>=0&&p[0]<GW&&p[1]>=0&&p[1]<GH)||used.has(key(p))){ delete P[k]; ch=true; } else used.add(key(p)); }
  // a room without a place goes next to the others, as close to the living room as possible
  for(const k of R) if(!P[k]){ ch=true; const o=P.sala||[2,3]; let best=null, bd=1e9; for(let y=0;y<GH;y++) for(let x=0;x<GW;x++){ if(used.has(x+","+y)) continue; const near=!used.size||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>used.has((x+a)+","+(y+b))), d=Math.abs(x-o[0])+Math.abs(y-o[1])*1.1+(near?0:50); if(d<bd){ bd=d; best=[x,y]; } } P[k]=best; used.add(key(best)); }
  if(ch) saveG(); return P; }
const houseRow = () => { const P=housePos(); return ownRooms().sort((a,b)=>P[a][1]-P[b][1]||P[a][0]-P[b][0]); };
// rooms that touch share a door. Rooms standing apart get a path to the nearest one, so every room can always be reached.
function houseLinks(){ const P=housePos(), K=ownRooms(), E=[], g={}; for(const k of K) g[k]=k; const root=k=>{ while(g[k]!==k) k=g[k]; return k; }, d=(a,b)=>Math.abs(P[a][0]-P[b][0])+Math.abs(P[a][1]-P[b][1]);
  K.forEach((a,i)=>K.slice(i+1).forEach(b=>{ if(d(a,b)===1){ E.push([a,b]); g[root(a)]=root(b); } }));
  for(;;){ let best=null; K.forEach((a,i)=>K.slice(i+1).forEach(b=>{ if(root(a)!==root(b)&&(!best||d(a,b)<d(...best))) best=[a,b,1]; })); if(!best) break; E.push(best); g[root(best[0])]=root(best[1]); }
  return E; }
function doorsOf(k){ const P=housePos(), n={l:0,r:0,u:0,d:0}; return houseLinks().filter(e=>e[0]===k||e[1]===k).map(e=>{ const o=e[0]===k?e[1]:e[0], dx=P[o][0]-P[k][0], dy=P[o][1]-P[k][1], side=Math.abs(dx)>=Math.abs(dy)?(dx<0?"l":"r"):(dy<0?"u":"d"), i=n[side]++, out=OUTDOOR.includes(k);
    return {n:o,side,path:!!e[2],x:side==="l"?3:97,y:(out?46:49)+i*21}; }).map((o,i,all)=>{ if(o.side==="u"||o.side==="d") [o.x,o.y]=stairAt(k,o.side,all.filter((x,j)=>j<i||x.side==="l"||x.side==="r")); return o; }); }
// stairs stand where they hide the least: by the wall when it is free, otherwise on open floor
function stairAt(k,side,doors){ const out=OUTDOOR.includes(k), W=390, H=690, box=[];
  const put=(x,y,w,h)=>box.push([x/100*W-w/2,y/100*H-h/2,x/100*W+w/2,y/100*H+h/2]);
  for(const f of G.furn) if(f.room===k){ const z=furnSize(f); put(f.x,f.y,z,z+(f.b?36:0)); }
  for(const d of doors) put(d.side==="l"?10:d.side==="r"?90:d.x,d.y,78,118);
  if(k==="sala"){ put(36,74,90,110); put(36,56,200,60); put(50,92,70,100); put(20,29,90,96); put(80,29,90,96); } if(k==="jardin") for(const [x,y] of PLOTS) put(x,y,66,96);
  let best=null; for(const y of out?[46]:[48,62,75,89]) for(const x of side==="u"?[34,14,50,66,86]:[66,86,50,34,14]){ const l=x/100*W-38, r=l+76, t=y/100*H-52, b=t+104;
    const c=box.reduce((n,q)=>n+Math.max(0,Math.min(r,q[2])-Math.max(l,q[0]))*Math.max(0,Math.min(b,q[3])-Math.max(t,q[1])),0)+(y>50?500:0); if(!best||c<best[0]) best=[c,x,y]; }
  return [best[1],best[2]]; }
function housePath(a,b){ const E=houseLinks(), from={[a]:a}, Q=[a]; while(Q.length&&!(b in from)){ const k=Q.shift(); for(const e of E){ const o=e[0]===k?e[1]:e[1]===k?e[0]:null; if(o&&!(o in from)){ from[o]=k; Q.push(o); } } } if(!(b in from)) return []; const out=[b]; while(out[0]!==a) out.unshift(from[out[0]]); return out; }
let houseTok=0, hurry=false;
function doorsHTML(k){ return doorsOf(k).map(o=>{ const [es,he]=roomNm(o.n); return `<button class="spot doorway ${o.side}" data-room="${o.n}" style="top:${o.y}%${o.side==="u"||o.side==="d"?`;left:${o.x}%`:""}"><div class="ic">${o.side==="u"||o.side==="d"?EXTRA_IC.stairs:EXTRA_IC.door}</div><span class="lbl" lang="es">${esc(es.replace(/^(el|la) /,""))}<small>${esc(he.replace(/^חדר ה/,""))}</small></span></button>`; }).join(""); }
async function walkHouse(k){
  if(!getRoom(roomId(k))) return; if(!homeKey(room)) return enterRoom(roomId(k)); const path=housePath(homeKey(room),k); if(path.length<2) return; const tok=++houseTok;
  hurry=path.length>2; say(deDel(`Vamos a ${roomNm(k)[0]}.`),{who:"pet"}); let last=null;
  for(let i=0;i<path.length-1;i++){ const a=path[i], b=path[i+1], o=doorsOf(a).find(x=>x.n===b), back=doorsOf(b).find(x=>x.n===a), fl=getRoom(room).floor, vert=o.side==="u"||o.side==="d"; last=o;
    await new Promise(r=>walkTo(o.x,vert?clamp(o.y+6,...fl):clamp(petPos[1],fl[0]+6,fl[1]),r,true)); if(tok!==houseTok) break;
    enterRoom(roomId(b),true,vert?{d:0,up:o.side==="u"?1:-1,x:back.x,y:clamp(back.y+8,...getRoom(roomId(b)).floor)}:{d:o.side==="r"?1:-1,up:0}); await wait(calm()?30:hurry?300:400); if(tok!==houseTok) break; }
  if(tok===houseTok) walkTo(last.side==="r"?30:last.side==="l"?70:50,clamp(petPos[1]+(last.side==="u"||last.side==="d"?10:0),...getRoom(room).floor)); hurry=false;
}
// the room you leave slides away while the next one slides in, like one long house
function slideOut(via){ $("ghost")?.remove(); if(calm()) return; const g=$("cam").cloneNode(true); g.id="ghost"; g.querySelector("#pet")?.remove(); for(const id of ["bg","spots"]) g.querySelector("#"+id)?.removeAttribute("id"); $("stage").insertBefore(g,$("cam")); }
function slideIn(via){ const g=$("ghost"), o={duration:hurry?280:380,easing:"ease-in-out"}, at=n=>via.up?`translateY(${-via.up*n}%)`:`translateX(${via.d*n}%)`; if(!g) return; const done=()=>g.remove();
  $("cam").animate([{transform:at(100)},{transform:"none"}],o); g.animate([{transform:"none"},{transform:at(-100)}],{...o,fill:"forwards"}).onfinish=done; setTimeout(done,700); }
function renderPlan(){ const el=$("plan"), hk=homeKey(room); el.hidden=!hk; if(!hk) return;
  el.innerHTML=`<button id="planmap" aria-label="המפה של הבית">🗺️</button>`+houseRow().map(k=>`<button data-rm="${k}" ${k===hk?'aria-current="true"':""} aria-label="${esc(roomNm(k)[1])}">${roomIc(k)}</button>`).join("")+`<button id="planadd" aria-label="להוסיף חדרים">＋</button>`;
  el.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>walkHouse(b.dataset.rm)); el.querySelector("#planadd").onclick=()=>openRooms(); el.querySelector("#planmap").onclick=()=>openPlano(); const c=el.querySelector("[aria-current]"); if(c) el.scrollLeft=c.offsetLeft-(el.clientWidth-c.offsetWidth)/2; }

// ================= designing the house: the map, kinds of rooms, saved layouts =================
const relEs = (rel,b) => deDel(`${rel} ${b}`), heOf = he => he.replace(/^ה/,""), thisRoom = k => homeKey(room)===k;
const isPl = es => /^(los|las) /.test(es);
// redraw the room behind the sheet, and stay in edit mode if we were in it
function refreshHome(){ if(!homeKey(room)) return; const ed=editMode; enterRoom(room,true); if(ed) startEdit(); }
function openPlano(sel){
  let line=L.plano.hi, cur=sel||null;
  const draw=root=>{ const P=housePos(), E=houseLinks(), mid=k=>[(P[k][0]+.5)*100,(P[k][1]+.5)*100], here=homeKey(room);
    root.innerHTML=`${sayBlock(petMini(),line[0],line[1],false)}
      <div class="plano" id="plano"><svg viewBox="0 0 ${GW*100} ${GH*100}" preserveAspectRatio="none">${E.map(([a,b,path])=>{ const [x,y]=mid(a),[u,v]=mid(b); return `<path d="M${x} ${y} L${u} ${v}" class="${path?"camino":"puerta"}"/>`; }).join("")}</svg>
      ${ownRooms().map(k=>{ const lk=lookOf(k)||["#c4e2f7","#e9f6ff","#a8dc8c","#8fcf6a"], [es,he]=roomNm(k); return `<button class="cuarto ${k===cur?"sel":""}" data-k="${k}" aria-label="${esc(he)}" style="left:${P[k][0]/GW*100}%;top:${P[k][1]/GH*100}%;background:linear-gradient(${lk[0]} 62%,${lk[2]} 62%)"><span>${roomIc(k)}</span><small lang="es">${esc(es.replace(/^(el|la) /,"").replace(/^(cuarto|sala) de /,""))}</small>${k===here?`<i>${petMini()}</i>`:""}</button>`; }).join("")}</div>
      ${cur?`<div class="task"><div style="flex:1 1 100%"><b lang="es" class="es">${esc(roomNm(cur)[0])}</b> <span class="muted">${esc(roomNm(cur)[1])}</span></div><button class="pri" id="pgo">להיכנס</button>${cur!=="jardin"?`<button id="ptipo">🔄 אופי החדר</button>`:""}<button id="pcol">🎨 צבע ואור</button><button id="pset">🧩 מה חסר</button></div>`:`<p class="muted">גוררים חדר לכל מקום במפה. שני חדרים צמודים מקבלים דלת ביניהם, חדר רחוק מקבל שביל, וגרירה על חדר אחר מחליפה ביניהם. לחיצה על חדר פותחת אפשרויות.</p>`}
      <div class="row"><button id="padd">➕ חדר חדש</button><button id="psave">💾 פריסות שמורות</button></div>`;
    wireSay(root,line[0]); const box=root.querySelector("#plano"), on=(q,f)=>root.querySelector(q)?.addEventListener("click",f);
    on("#pgo",()=>{ const k=cur; onClose=null; closeSheet(); homeKey(room)?(refreshHome(),walkHouse(k)):enterRoom(roomId(k)); }); on("#ptipo",()=>openTipo(cur)); on("#pcol",()=>openPaint(cur)); on("#pset",()=>openFalta(cur)); on("#padd",()=>openRooms()); on("#psave",()=>openSaves());
    box.querySelectorAll("[data-k]").forEach(el=>{ const k=el.dataset.k; let s=null;
      el.onpointerdown=e=>{ e.preventDefault(); el.setPointerCapture(e.pointerId); s={x:e.clientX,y:e.clientY,mv:false}; };
      el.onpointermove=e=>{ if(!s) return; const dx=e.clientX-s.x, dy=e.clientY-s.y; if(!s.mv&&Math.hypot(dx,dy)<7) return; s.mv=true; el.classList.add("drag"); el.style.translate=`${dx}px ${dy}px`; };
      el.onpointercancel=()=>{ s=null; draw(root); };
      el.onpointerup=e=>{ if(!s) return; const q=s; s=null; if(!q.mv){ cur=cur===k?null:k; if(cur) say(roomNm(k)[0],{who:"pet"}); return draw(root); }
        const r=box.getBoundingClientRect(), nx=clamp(Math.round(P[k][0]+(e.clientX-q.x)/(r.width/GW)),0,GW-1), ny=clamp(Math.round(P[k][1]+(e.clientY-q.y)/(r.height/GH)),0,GH-1); moveRoom(k,nx,ny); sfx("pop"); line=placeLine(k)||line; cur=k; draw(root); say(line[0],{who:"pet"}); };
    }); };
  openSheet("המפה של הבית","",draw,()=>refreshHome());
}
function moveRoom(k,x,y){ const P=housePos(), o=ownRooms().find(a=>a!==k&&P[a][0]===x&&P[a][1]===y); if(o) P[o]=P[k]; P[k]=[x,y]; saveG(); }
function placeLine(k){ const P=housePos(), o=doorsOf(k).filter(x=>!x.path)[0]; if(!o) return [`Ponemos ${roomNm(k)[0]} lejos, con un caminito.`,`שמנו את ${roomNm(k)[1]} רחוק, עם שביל קטן.`]; const [rel,he]=L.plano.lado[o.side], [es2,he2]=roomNm(o.n); return [relEs(`Ponemos ${roomNm(k)[0]} ${rel}`,es2)+".",`שמנו את ${roomNm(k)[1]} ${he}${he.endsWith("ל")?heOf(he2):he2}.`]; }
// what a room is for. The first change to each kind costs coins, going back to a kind the room already had is free.
const TIPO_COST=40;
const tipoCost = (k,t) => t===k||G.house.gratis?.[k]||G.house.had?.[k]?.includes(t)?0:TIPO_COST;
function setKind(k,t){ const H=G.house, old=kindOf(k); if(old===t) return; H.kind=H.kind||{}; H.look=H.look||{}; H.stash=H.stash||{}; H.had=H.had||{};
  if(H.look[k]) H.stash[k+"|"+old]=H.look[k]; const s=H.stash[k+"|"+t]; if(s) H.look[k]=s; else delete H.look[k]; H.had[k]=uniq((H.had[k]||[]).concat(old,t)); H.kind[k]=t; }
function openTipo(k){ const out=OUTDOOR.includes(k);
  const draw=root=>{ const now=kindOf(k), l=L.plano.tipo(roomNm(k)[0]), list=Object.entries(L.tipos).filter(([t,T])=>!!T.out===out&&t!=="jardin"&&(t!=="altillo"||k==="altillo"));
    root.innerHTML=`${sayBlock(ART.NPCS.ramon.draw(),l[0],l[1],false)}<div class="col" style="margin-top:10px">${list.map(([t,T])=>{ const c=tipoCost(k,t), on=t===now&&!G.house.gratis?.[k]; return `<div class="qcard tipo ${on?"done":""}"><span class="tic" style="${T.look?`background:linear-gradient(${T.look[0]} 62%,${T.look[2]} 62%)`:""}">${T.ic}</span><button class="ghost" data-th="${t}"><b lang="es" class="es">${esc(T.es)}</b><span lang="es" dir="ltr">${esc(T.para[0])}</span><small class="muted" hidden>${esc(T.he)}: ${esc(T.para[1])}</small></button>${on?`<small>✓ עכשיו</small>`:`<button class="pri" data-t="${t}" ${G.coins<c?"disabled":""} aria-label="${esc(T.he)}">${c?`<span class="price"><i></i>${c}</span>`:"חינם"}</button>`}</div>`; }).join("")}</div><p class="muted">לחיצה על השם משמיעה אותו ומראה תרגום. הרהיטים נשארים בחדר, ומעבר חזרה לאופי קודם הוא חינם.</p>`;
    wireSay(root,l[0]);
    root.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>{ const T=L.tipos[b.dataset.th]; b.querySelector("small").hidden=false; say(`${cap(T.es)}, ${T.para[0]}.`,{who:"ramon"}); meet(wordFor(T.es)?.id||""); });
    root.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{ const t=b.dataset.t, c=tipoCost(k,t); if(G.coins<c) return; G.coins-=c; setKind(k,t); if(G.house.gratis) delete G.house.gratis[k]; saveG(); renderHud(); sfx("star"); confetti(30); refreshHome(); say(L.plano.ahora(L.tipos[t].es)[0],{who:"pet"}); meet(wordFor(L.tipos[t].es)?.id||""); openFalta(k); }); };
  openSheet("אופי החדר","",draw,()=>refreshHome()); }
// the things that make a room complete: put them from the storage or buy them
function openFalta(k){
  const draw=root=>{ const t=kindOf(k), T=L.tipos[t], l=L.plano.falta(T.es), inR=id=>G.furn.some(f=>f.id===id&&f.room===k), st=id=>G.furn.find(f=>f.id===id&&!f.room), all=T.need.every(inR), won=G.house.sets?.[t];
    root.innerHTML=`${sayBlock(petMini(),...(all?L.plano.completo:l),false)}<div class="shop">${T.need.map(id=>{ const pr=priceOf(id); return `<div class="it choice ${inR(id)?"owned":""}"><button class="ghost" data-hear="${id}" style="padding:0;min-height:0">${itemPic(id)}</button><span class="es" lang="es">${esc(L.noun(id))}</span><small class="muted" data-he hidden>${esc(L.he(id))}</small>${inR(id)?`<small>✓ בחדר</small>`:st(id)?`<button class="pri" data-pon="${id}">לשים מהמחסן</button>`:`<button class="pri" data-com="${id}" ${G.coins<pr?"disabled":""}><span class="price"><i></i>${pr}</span></button>`}</div>`; }).join("")}</div>
      <p class="muted">${won?"כבר קיבלת את הפרס על החדר הזה.":"חדר שלם מזכה ב-15 מטבעות."} לחיצה על ציור משמיעה את השם.</p><button class="pri big" id="fgo2">להיכנס לחדר ולסדר</button><button class="big" id="fmap">🗺 למפת הבית</button>`;
    wireSay(root,all?L.plano.completo[0]:l[0]);
    root.querySelectorAll("[data-hear]").forEach(b=>b.onclick=()=>{ const id=b.dataset.hear; say(L.noun(id),{who:"pet"}); b.parentElement.querySelector("[data-he]").hidden=false; meet(wordFor(L.noun(id))?.id||""); });
    const put=(f)=>{ f.room=k; f.x=Math.round(18+Math.random()*64); f.y=Math.round(64+Math.random()*20); if(!G.house.sets?.[t]&&T.need.every(inR)){ (G.house.sets=G.house.sets||{})[t]=1; earn(15); confetti(50); sfx("level"); say(L.plano.completo[0],{who:"pet"}); } else say(`Ponemos ${L.noun(f.id)} en ${roomNm(k)[0]}.`,{who:"pet"}); saveG(); renderHud(); refreshHome(); draw(root); };
    root.querySelectorAll("[data-pon]").forEach(b=>b.onclick=()=>put(st(b.dataset.pon)));
    root.querySelectorAll("[data-com]").forEach(b=>b.onclick=()=>{ const id=b.dataset.com, pr=priceOf(id); if(G.coins<pr) return; G.coins-=pr; sfx("coin"); const f={u:id+Date.now().toString(36)+G.furn.length,id}; G.furn.push(f); put(f); });
    root.querySelector("#fgo2").onclick=()=>{ onClose=null; closeSheet(); if(!thisRoom(k)) enterRoom(roomId(k),true); if(!editMode) startEdit(); }; root.querySelector("#fmap").onclick=()=>openPlano(k); };
  openSheet("מה חסר בחדר","",draw,()=>refreshHome()); }
// ---- saved layouts: where the rooms are, what they are, and where everything stands ----
const snapHome = () => { const H=G.house; return JSON.parse(JSON.stringify({at:Date.now(),pos:housePos(),kind:H.kind||{},look:H.look||{},luz:H.luz||{},furn:G.furn.map(f=>[f.u,f.room,Math.round(f.x*10)/10,Math.round(f.y*10)/10,f.fl||0,f.sz||0])})); };
function loadHome(s){ const H=G.house, own=ownRooms(), q=JSON.parse(JSON.stringify(s)), P=housePos(), by=new Map(G.furn.map(f=>[f.u,f])), old=G.furn;
  for(const k of own) if(q.pos[k]){ const was=kindOf(k), t=q.kind[k]||k; P[k]=q.pos[k]; if(was!==kindOf2(t,k)) setKind(k,kindOf2(t,k)); H.look=H.look||{}; if(q.look[k]) H.look[k]=q.look[k]; else delete H.look[k]; H.luz=H.luz||{}; if(q.luz[k]) H.luz[k]=q.luz[k]; else delete H.luz[k]; }
  const taken=new Set(own.filter(k=>q.pos[k]).map(k=>P[k].join())); for(const k of own) if(!q.pos[k]&&P[k]&&taken.has(P[k].join())) delete P[k]; // rooms built since then move aside
  const front=[]; for(const [u,r,x,y,fl,sz] of q.furn){ const f=by.get(u); if(!f) continue; by.delete(u); Object.assign(f,{room:r&&own.includes(r)?r:null,x,y,fl,sz}); front.push(f); }
  G.furn=old.filter(f=>by.has(f.u)).concat(front); housePos(); saveG(); }
const kindOf2 = (t,k) => L.tipos[t]?t:L.tipos[k]?k:"estudio";
function openSaves(){ const H=G.house; let msg=null;
  const draw=root=>{ const S0=H.saves=H.saves||{}, l=msg||L.plano.guardar;
    root.innerHTML=`${sayBlock(petMini(),l[0],l[1],false)}<div class="col" style="margin-top:10px">${L.plano.nombres.map(([es,he],i)=>{ const s=S0[i]; return `<div class="qcard"><div><b class="es" lang="es">${esc(es)}</b> <span class="muted">${esc(he)}${s?" · נשמר ב־"+new Date(s.at).toLocaleDateString("he-IL"):" · ריק"}</span></div><div class="row">${s?`<button class="pri" data-ld="${i}">להחיל על הבית</button>`:""}<button data-sv="${i}">${s?"לשמור מחדש":"לשמור את הבית כמו שהוא"}</button></div></div>`; }).join("")}</div>${H.antes?`<button class="big" id="shz">↩ להחזיר את הבית כמו שהיה לפני ההחלפה</button>`:""}<p class="muted">פריסה שומרת את מפת החדרים, אופי החדרים, הצבעים, התאורה ומקום כל הרהיטים. מה שקנית אחרי השמירה לא נעלם.</p>`;
    wireSay(root,l[0]);
    root.querySelectorAll("[data-sv]").forEach(b=>b.onclick=()=>{ const i=b.dataset.sv; if(S0[i]&&!b.dataset.ok){ b.dataset.ok=1; b.textContent="ללחוץ שוב כדי להחליף את הישנה"; return; } S0[i]=snapHome(); saveG(); const t=L.plano.guardada(L.plano.nombres[i][0]); msg=[t,"שמרנו את הבית: "+L.plano.nombres[i][1]]; sfx("star"); draw(root); say(t,{who:"pet"}); });
    root.querySelectorAll("[data-ld]").forEach(b=>b.onclick=()=>{ const i=b.dataset.ld; H.antes=snapHome(); loadHome(S0[i]); refreshHome(); const t=L.plano.cambiada(L.plano.nombres[i][0]); msg=[t,"הבית עבר לסידור: "+L.plano.nombres[i][1]]; sfx("star"); draw(root); say(t,{who:"pet"}); });
    root.querySelector("#shz")?.addEventListener("click",()=>{ const s=H.antes; H.antes=null; loadHome(s); refreshHome(); msg=["Todo como antes.","הכול כמו קודם."]; draw(root); say(msg[0],{who:"pet"}); }); };
  openSheet("פריסות שמורות","",draw,()=>refreshHome()); }
// where a piece stands, said next to the closest other piece
function whereLine(f){ const s=$("stage").getBoundingClientRect(), O=G.furn.filter(x=>x.room===f.room&&x!==f&&x.id!==f.id).map(x=>({x,dx:(f.x-x.x)*s.width/100,dy:(f.y-x.y)*s.height/100})).map(o=>({...o,d:Math.hypot(o.dx,o.dy)})).sort((a,b)=>a.d-b.d)[0]; if(!O||O.d>s.width*.62) return null;
  const [rel,he]=L.plano.pos[Math.abs(O.dx)>=Math.abs(O.dy)*.8?(O.dx<0?"l":"r"):(O.dy<0?"u":"d")], a=L.noun(f.id); return [relEs(`${cap(a)} ${isPl(a)?"están":"está"} ${rel}`,L.noun(O.x.id))+".",`${cap2(L.he(f.id))} ${he}${cap2(L.he(O.x.id))}`]; }
function applyLuz(){ $("luz")?.remove(); const hk=homeKey(room), l=hk&&G.house.luz?.[hk]; if(!l||l==="dia") return; const d=document.createElement("div"); d.id="luz"; d.className=l; $("spots").before(d); }

// ================= sitting down =================
let seat=null;
function sitOn(id,el){ const a=L.asientos[id]; if(!el.isConnected||editMode) return; const c=$("cam"), h=el.querySelector(".ic").offsetHeight, p=$("pet");
  petPos=[el.offsetLeft/c.clientWidth*100,(el.offsetTop-el.offsetHeight/2+h*(1-a.up))/c.clientHeight*100]; seat={id,el,pose:a.pose||"sit"};
  p.style.setProperty("--k",(a.k*h/(SIZE[id]||70)).toFixed(3)); p.classList.remove("walk"); p.classList.add("seated",seat.pose); p.style.transitionDuration=".35s"; placePet(false); if(room==="map") p.style.zIndex=zOf(petPos[1])+20; drawPet(); sfx("pop");
  const l=L.meSiento[id]||L.meSiento.def(L.noun(id)); petBubble(l[0],l[1],4500); say(l[0],{who:"pet"}); if(once("sit",10*MIN)){ bump("s",10); bump("f",5); } }
function standUp(){ if(!seat) return; const f=getRoom(room).floor; $("pet").classList.remove("seated",seat.pose); seat=null; petPos=[petPos[0],clamp(petPos[1]+aside(4),f[0],f[1])]; drawPet(); }

// ================= the island: a big map, a camera, walking, cycling and sailing =================
const aside = d => room==="map"?d*.26:d; // distances written for one screen, on a map several screens wide
const zOf = y => 10+Math.round(y*10);
const petPx = () => [petPos[0]*MUNDO.W/100,petPos[1]*MUNDO.H/100], pct = ([x,y]) => [x/MUNDO.W*100,y/MUNDO.H*100];
const rented = k => (G.alq?.[k]||0)>Date.now();
let trip=null, sail=false, camAt=[0,0];
const vehicle = () => room!=="map"?"":sail?ART.BOTE:rented("bici")&&!seat?ART.BICI:"";
function setCam(){ const c=$("cam"), m=room==="map"; c.style.width=m?MUNDO.W+"px":""; c.style.height=m?MUNDO.H+"px":""; c.style.transform=""; $("pet").style.zIndex=m?zOf(petPos[1]):""; if(m) camTo(...petPx(),1); }
function camSet(x,y){ const s=$("stage"), fit=(v,w,W)=>w>=W?(W-w)/2:clamp(v,0,W-w); camAt=[fit(x,s.clientWidth,MUNDO.W),fit(y,s.clientHeight,MUNDO.H)]; $("cam").style.transform=`translate3d(${-camAt[0].toFixed(1)}px,${-camAt[1].toFixed(1)}px,0)`; }
function camTo(x,y,k){ const s=$("stage"), fit=(v,w,W)=>w>=W?(W-w)/2:clamp(v,0,W-w), gx=fit(x-s.clientWidth/2,s.clientWidth,MUNDO.W), gy=fit(y-s.clientHeight*.55,s.clientHeight,MUNDO.H); camSet(camAt[0]+(gx-camAt[0])*k,camAt[1]+(gy-camAt[1])*k); return Math.hypot(gx-camAt[0],gy-camAt[1]); }
addEventListener("resize",()=>{ if(room==="map"&&!trip) camTo(...petPx(),1); });
function mapStart(from){ const s=from.startsWith("visit-")?"barrio":homeKey(from)?"home":from; if(s==="map") return petPos; sail=s==="faro"; return pct(MUNDO.node[s]||MUNDO.node.home); }
function stopTravel(){ if(trip){ cancelAnimationFrame(trip.raf); trip=null; $("pet").classList.remove("walk","ride"); } }
// p is a point in map pixels. The way is made of legs: on land, on water, and a hop in or out of the boat.
function travel(p,then,site){
  stopTravel(); standUp(); const M=MUNDO, at=petPx(), legs=[], go=(mode,from,to)=>{ for(const q of M.route(from,to,mode)) legs.push({to:q,mode}); }; let q=[clamp(p[0],30,M.W-30),clamp(p[1],50,M.H-20)];
  if(M.enIslote(...q)) q=M.node.faro;
  if(!M.land(...q)&&!M.water(...q)){ let best=null; for(let r=8;r<60&&!best;r+=8) for(let i=0;i<12&&!best;i++){ const t=i*Math.PI/6, c=[q[0]+Math.cos(t)*r,q[1]+Math.sin(t)*r]; if((sail?M.water:M.land)(...c)) best=c; } if(!best) return; q=best; }
  if(sail){ if(M.water(...q)&&!M.land(...q)) go("water",at,q); else { const l=M.landing(q); if(!l) return; go("water",at,l.boat); legs.push({to:l.shore,mode:"hop",sail:false}); go("land",l.shore,q); } }
  else if(M.land(...q)) go("land",at,q);
  else { if(!rented("bote")){ petBubble(...L.isla.agua,6000); say(L.isla.agua[0],{who:"pet"}); return; } go("land",at,M.node.muelle); const b=[735,890]; legs.push({to:b,mode:"hop",sail:true}); go("water",b,q); }
  let len=0, a=at; for(const l of legs){ len+=M.dist(a,l.to); a=l.to; }
  trip={legs,then,site,rush:len/6,t:0}; lastPet=Date.now(); trip.raf=requestAnimationFrame(step);
}
function step(ts){ const T=trip; if(!T||room!=="map") return; const dt=Math.min(.05,T.t?(ts-T.t)/1000:.016); T.t=ts; const el=$("pet"), l=T.legs[0], [x,y]=petPx();
  if(l){ const bike=rented("bici")&&!sail, v=Math.max(T.rush,l.mode==="water"?330:l.mode==="hop"?200:bike?430:235)*(calm()?2:1)*dt, d=Math.hypot(l.to[0]-x,l.to[1]-y), k=d<=v?1:v/d, n=[x+(l.to[0]-x)*k,y+(l.to[1]-y)*k];
    if(Math.abs(l.to[0]-x)>3) el.querySelector(".flip").style.transform=`scaleX(${l.to[0]<x?-1:1})`; el.classList.toggle("ride",bike||sail); el.classList.toggle("walk",!bike&&!sail);
    petPos=pct(n); placePet(true); el.style.zIndex=zOf(petPos[1]); pickStar(n);
    if(k===1){ T.legs.shift(); if("sail" in l){ sail=l.sail; drawPet(); sfx("pop"); petBubble(...(sail?L.isla.sube:L.isla.baja),2500); } } }
  const rest=camTo(...petPx(),Math.min(1,dt*7)); if(!T.legs.length){ if(!T.end){ T.end=1; el.classList.remove("walk","ride"); const f=T.then; T.then=null; if(f){ f(); if(trip!==T) return; } } if(rest<1){ trip=null; return; } }
  T.raf=requestAnimationFrame(step); }
// looking around by dragging
{ let d=null; const st=$("stage");
  st.addEventListener("pointerdown",e=>{ d=room==="map"&&!e.target.closest("#emo,#emenu,#mapbtn,#mision,.bubble")?{x:e.clientX,y:e.clientY,c:camAt.slice(),on:false}:null; });
  addEventListener("pointermove",e=>{ if(!d||room!=="map") return; const x=e.clientX-d.x, y=e.clientY-d.y; if(!d.on&&Math.hypot(x,y)<9) return; if(!d.on){ d.on=true; if(trip&&!trip.legs.length) stopTravel(); } if(!trip) camSet(d.c[0]-x,d.c[1]-y); });
  addEventListener("pointerup",()=>{ if(d?.on){ const stop=e=>{ e.stopPropagation(); e.preventDefault(); }; st.addEventListener("click",stop,{capture:true,once:true}); setTimeout(()=>st.removeEventListener("click",stop,true),60); } d=null; }); addEventListener("pointercancel",()=>{ d=null; }); }

const sitePic = ic => ART.MAPICON[ic]||ART.ITEMS[ic];
const siteName = id => { if(id==="home") return ["casa","הבית"]; const f=L.isla.fuentes[id]; if(f) return f; const s=L.isla.sitios.find(x=>x[0]===id); return [s[2].replace(/^./,c=>c.toLowerCase()),s[3].replace(/[:(].*/,"").trim()]; };
function goSite(s){ const again=trip?.site===s.id; sfx("pop"); if(again){ stopTravel(); petPos=pct(MUNDO.node[s.id]); return arrive(s); }
  if(s.id==="faro"&&!sail&&!rented("bote")){ petBubble(...L.isla.agua,6000); say(L.isla.agua[0],{who:"pet"}); return travel(MUNDO.node.muelle,()=>openAlquiler("bote"),"faro!"); }
  say(s.t.es+".",{who:"pet"}); travel(MUNDO.node[s.id],()=>arrive(s),s.id); }
function arrive(s){ if(reach(s.id)) return; if(s.id==="muelle") openAlquiler("bote"); else if(s.id==="bici") openAlquiler("bici"); else enterRoom(s.id); }
// fountains, benches, signs and today's stars
const starsToday = () => seeded(MUNDO.estrellas.map((_,i)=>i),"st"+dayKey(Date.now())).slice(0,10);
function islandHTML(){ const M=MUNDO, at=o=>{ const [x,y]=pct([o.x,o.y]); return `left:${x}%;top:${y}%`; }, got=gday().st||[];
  return M.fuentes.map(f=>`<button class="spot thing" data-fuente="${f.id}" style="${at(f)}" aria-label="${esc(L.isla.fuentes[f.id][1])}"><div class="ic fnt">${ART.ITEMS.fuente}</div></button>`).join("")+M.bancos.map(b=>`<div class="spot furn thing" data-fx="banco" style="${at(b)}"><div class="ic" style="width:84px;height:84px">${ART.ITEMS.banco}</div></div>`).join("")
    +M.carteles.map((c,i)=>`<button class="spot thing" data-cartel="${i}" style="${at(c)}" aria-label="שלט"><div class="ic" style="width:64px;height:64px">${ART.MAPICON.cartel}</div></button>`).join("")
    +starsToday().filter(i=>!got.includes(i)).map(i=>`<span class="estrella" data-star="${i}" style="${at({x:M.estrellas[i][0],y:M.estrellas[i][1]})}">⭐</span>`).join(""); }
function wireIsland(){ const sp=$("spots"); for(const e of sp.children) if(e.style.top) e.style.zIndex=zOf(parseFloat(e.style.top));
  sp.querySelectorAll("[data-fuente]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const f=MUNDO.fuentes.find(x=>x.id===b.dataset.fuente); travel([f.x,f.y+52],()=>{ if(!reach(f.id)) wish(b); }); });
  sp.querySelectorAll("[data-cartel]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); const c=MUNDO.carteles[+b.dataset.cartel]; travel([c.x+4,c.y+44],()=>openCartel(c)); }); }
function wish(el){ if(G.coins<1) return moment("fuente",el); G.coins--; saveG(); renderHud(); sfx("coin"); fly(el,"🪙",2); const l=rnd(L.isla.deseo); petBubble(l[0],l[1],7000); $("pet").querySelector(".bubble")?.classList.add("open"); say(l[0],{who:"pet"}); if(once("wish",30*MIN)) bump("f",10); }
function pickStar([x,y]){ const d=gday(), got=d.st||(d.st=[]); for(const i of starsToday()){ if(got.includes(i)) continue; const [a,b]=MUNDO.estrellas[i]; if(Math.hypot(a-x,b-y)>48) continue; got.push(i); const el=$("spots").querySelector(`[data-star="${i}"]`); el?.classList.add("got"); setTimeout(()=>el?.remove(),500); sfx("star");
    const W=focusItems(), w=W.length?W[(got.length-1)%W.length]:null; if(w){ meet(w.id); petBubble(w.es,w.he,5000); $("pet").querySelector(".bubble")?.classList.add("open"); say(w.es,{who:"pet"}); } const all=got.length===10; earn(all?10:1,$("pet")); saveG(); if(all) setTimeout(()=>{ toast("⭐ "+L.isla.estrella[1]+" בונוס 10 מטבעות"); confetti(40); },1200); return; } }
function nearActor([x,y],me,max=600){ let best=null, bd=max; for(const a of actors){ if(a===me||a.busy||a.kind==="mascota") continue; const d=Math.hypot((a.x-x)*MUNDO.W,(a.y-y)*MUNDO.H)/100; if(d<bd&&MUNDO.clear([a.x*MUNDO.W/100,a.y*MUNDO.H/100],[x*MUNDO.W/100,y*MUNDO.H/100],MUNDO.land)){ bd=d; best=a; } } return best; }
function islandSpot(me){ const M=MUNDO, near=!me&&actors.length<4, c=me?[me.x*M.W/100,me.y*M.H/100]:near?petPx():null; let last=null;
  for(let i=0;i<60;i++){ const t=Math.random()*7, r=(near?90:60)+Math.random()*(near?150:220), p=c?[c[0]+Math.cos(t)*r,c[1]+Math.sin(t)*r]:[190+Math.random()*1120,180+Math.random()*1340]; if(!M.land(...p)||c&&!M.clear(c,p,M.land)) continue; last=p; if(Object.values(M.sitios).every(s=>Math.hypot(s[0]-p[0],s[1]-p[1])>62)&&actors.every(a=>a===me||Math.hypot(a.x*M.W/100-p[0],a.y*M.H/100-p[1])>70)) break; }
  return pct(last||(me?c:M.node.home)); }

// ---- finding the way by Spanish directions ----
function reach(id){ const m=G.mision; if(!m||m.s[m.i]!==id) return false; m.i++; sfx("star"); act($("pet"),"jump"); const X=L.isla.mision;
  if(m.i>=m.s.length){ G.mision=null; const d=gday(); d.mis=(d.mis||0)+1; saveG(); confetti(50); earn(d.mis<=3?8:2,$("pet")); bump("f",12); petBubble(...X.fin,5000); say(X.fin[0],{who:"pet"}); } else { saveG(); petBubble(...X.ok,3500); say(X.ok[0],{who:"pet"}); }
  renderMision(); return true; }
function newMision(){ const at=petPx(), ids=L.isla.sitios.map(x=>x[0]).filter(id=>areaLv(id)<=playerLv()&&(id!=="faro"||rented("bote"))).concat(Object.keys(L.isla.fuentes)), pos=id=>MUNDO.node[id]||(f=>[f.x,f.y])(MUNDO.fuentes.find(f=>f.id===id));
  G.mision={s:shuffle(ids.filter(id=>MUNDO.dist(pos(id),at)>120)).slice(0,Math.random()<.5?2:3),i:0}; saveG(); renderMision(); hearMision(); }
const misionText = () => { const n=G.mision.s.map(siteName); return [deDel(L.isla.mision.es(n.map(x=>x[0]))),L.isla.mision.he(n.map(x=>x[1]))]; };
const hearMision = () => G.mision&&say(misionText()[0],{who:"pet"});
let misOpen=0;
function renderMision(){ const el=$("mision"), m=G.mision; el.hidden=room!=="map"||!m; if(el.hidden){ misOpen=0; return; } const [es,he]=misionText();
  el.innerHTML=`<span>🧭 ${m.i}/${m.s.length}</span><button class="icon" id="mhear" aria-label="להשמיע">${SPK}</button><div>${misOpen?`<div class="es" lang="es" dir="ltr">${esc(es)}</div>${misOpen>1?`<small>${esc(he)}</small>`:""}`:"לאן ללכת? הקשיבי"}</div>${misOpen<2?`<button id="mtxt">${misOpen?"תרגום":"טקסט"}</button>`:""}<button id="mno" class="ghost" aria-label="לבטל">✕</button>`;
  el.querySelector("#mhear").onclick=hearMision; el.querySelector("#mtxt")?.addEventListener("click",()=>{ misOpen++; renderMision(); }); el.querySelector("#mno").onclick=()=>{ G.mision=null; saveG(); renderMision(); }; }
function openCartel(c){ const D=L.isla.dir, H=L.isla.dirHe, list=L.isla.sitios.map(([id,ic])=>{ const [x,y]=MUNDO.sitios[id], dx=x-c.x, dy=y-c.y, k=[]; if(Math.abs(dy)>Math.abs(dx)*.4) k.push(dy>0?"d":"u"); if(Math.abs(dx)>Math.abs(dy)*.4) k.push(dx>0?"r":"l"); return {id,ic,d:Math.hypot(dx,dy),es:k.map(z=>D[z]).join(" y "),he:k.map(z=>H[z]).join(" ו")}; }).filter(x=>x.id!=="faro"&&areaLv(x.id)<=playerLv()).sort((a,b)=>a.d-b.d).slice(0,6);
  openSheet("השלט",`${sayBlock(petMini(),...L.isla.cartel,false)}<div class="col" style="margin-top:12px">${list.map(x=>{ const [es,he]=siteName(x.id); return `<button class="choice wide" data-cs="${x.id}" style="display:flex;flex-direction:row;gap:10px;align-items:center"><span style="width:44px;flex:none">${sitePic(x.ic)}</span><span style="flex:1"><span class="es" lang="es" dir="ltr" style="display:block">${esc(es==="casa"?"Casa":cap(es))}: ${esc(x.es)}</span><small class="muted">${esc(he)}: ${esc(x.he)}</small></span></button>`; }).join("")}</div><button class="pri big" id="cmis">🧭 משימת ניווט: שומעים לאן ללכת</button>`,
  root=>{ wireSay(root,L.isla.cartel[0]); if(S.settings.autoplay) say(L.isla.cartel[0],{who:"pet"}); root.querySelectorAll("[data-cs]").forEach((b,i)=>b.onclick=()=>say(b.querySelector(".es").textContent+".",{who:"pet"})); root.querySelector("#cmis").onclick=()=>{ closeSheet(); newMision(); }; }); }
function openMapa(){ const st=k=>rented(k)?" · שלך עד "+new Date(G.alq[k]).toTimeString().slice(0,5):"";
  openSheet("כל המקומות באי",`<p class="muted">לחיצה מביאה ישר לשם. אפשר גם ללכת ברגל: לוחצים על כל נקודה באי, וגוררים כדי להסתכל מסביב.</p><div class="choices" style="grid-template-columns:repeat(auto-fill,minmax(104px,1fr))">${L.isla.sitios.map(([id,ic,es,he])=>{ const n=areaLv(id), lock=n>playerLv(); return `<button class="choice" data-go="${id}" ${lock?"disabled":""}>${sitePic(ic)}<span class="es" lang="es" style="font-size:14px;line-height:1.15">${esc(es)}</span><small class="muted">${lock?"🔒 ברמה "+n:esc(he.replace(/:.*/,""))+(id==="bici"?st("bici"):id==="muelle"?st("bote"):"")}</small></button>`; }).join("")}</div>`,
  root=>root.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{ const id=b.dataset.go; if(id==="faro"&&!rented("bote")){ toast("למגדלור מגיעים רק בסירה. שוכרים אותה במזח"); return; } closeSheet(); if(!ROOMS_OUT.has(id)) return enterRoom(id); stopTravel(); sail=false; petPos=pct(MUNDO.node[id]); setCam(); placePet(true); drawPet(); openAlquiler(id==="bici"?"bici":"bote"); })); }
$("mapbtn").onclick=e=>{ e.stopPropagation(); openMapa(); };

// ---- renting a bike or a boat: a short talk in Spanish ----
function openAlquiler(k){ const A=L.alquiler, X=A[k], who=ART.NPCS[X.npc].draw(), V={who:X.npc}, q=rnd(X.q);
  const talk=(root,l,html)=>{ root.innerHTML=sayBlock(who,l[0],l[1],false)+html; wireSay(root,l[0]); say(l[0],V); };
  const have=root=>{ talk(root,X.ya,`<p class="muted">שלך עד ${new Date(G.alq[k]).toTimeString().slice(0,5)}.</p><button class="pri big" id="amis">🧭 טיול ניווט: שומעים בספרדית לאן ללכת</button>${k==="bote"?`<button class="big" id="afaro">⛵ לשוט למגדלור</button>`:""}<button class="big" id="aok">לצאת לסיבוב</button>`);
    root.querySelector("#amis").onclick=()=>{ closeSheet(); newMision(); }; root.querySelector("#aok").onclick=closeSheet; root.querySelector("#afaro")?.addEventListener("click",()=>{ closeSheet(); goSite(getRoom("map").spots.find(s=>s.id==="faro")); }); };
  const ask=root=>{ const o=shuffle(q.o.map((t,i)=>({t,ok:!i}))); talk(root,q.q,`<h3>מה עונים?</h3><div class="col">${o.map((x,i)=>`<button class="choice wide" data-ao="${i}"><span class="es" lang="es" dir="ltr" style="font-size:18px">${esc(x.t)}</span></button>`).join("")}</div>`);
    root.querySelectorAll("[data-ao]").forEach(b=>b.onclick=()=>{ const x=o[+b.dataset.ao]; if(!x.ok){ b.classList.add("wrongx"); say(x.t); toast("זה לא מתאים לשאלה. נסי תשובה אחרת"); return; } b.classList.add("right"); sfx("star"); say(x.t,{who:"pet"}); setTimeout(()=>root.contains(b)&&time(root),1500); }); };
  const time=root=>{ talk(root,A.cuanto,`<div class="col" style="margin-top:12px">${A.tiempo.map(([es,he,pr],i)=>`<button class="choice wide" data-at="${i}" ${G.coins<pr?"disabled":""} style="display:flex;flex-direction:row;justify-content:space-between;align-items:center"><span><span class="es" lang="es" style="font-size:19px">${esc(es)}</span> <small class="muted">${esc(he)}</small></span><span class="price"><i></i>${pr}</span></button>`).join("")}</div>${G.coins<A.tiempo[0][2]?`<p class="muted">חסרות לך מטבעות. כמה כרטיסים בבית התה, וחוזרים.</p>`:""}`);
    root.querySelectorAll("[data-at]").forEach(b=>b.onclick=()=>{ const [es,he,pr,h]=A.tiempo[+b.dataset.at]; G.coins-=pr; (G.alq=G.alq||{})[k]=Date.now()+h*HOUR; saveG(); renderHud(); sfx("coin"); drawPet(); talk(root,[`Son ${L.numM(pr)} pesos, por ${es}. ${X.fin[0]}`,`${pr} פסו, ל${he}. ${X.fin[1]}`],`<button class="pri big" id="agot">יאללה!</button>`); root.querySelector("#agot").onclick=()=>have(root); }); };
  openSheet(X.he,"",root=>rented(k)?have(root):ask(root)); }


// ================= sheet =================
let onClose=null;
function openSheet(title, html, mount, close){ speakerCtx=null; $("sh-title").textContent=title; $("sh-body").innerHTML=html; $("sheet").classList.add("on"); $("sh-body").scrollTop=0; onClose=close||null; mount&&mount($("sh-body")); }
function closeSheet(){ $("sheet").classList.remove("on"); stopSpeak(); const f=onClose; onClose=null; f&&f(); renderHud(); drawPet(); }
$("sh-close").onclick=closeSheet;
$("sheet").addEventListener("click",e=>{ if(e.target.id==="sheet") closeSheet(); });
function sayBlock(whoSvg, es, he, hideText){ heard(es);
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
const MK=LANGS.es.market, uniq=a=>[...new Set(a)];
const TREATS=uniq(Object.values(MK.food).flatMap(x=>x.ids));
const MEALS=MK.meals, INGR=uniq(Object.values(MK.ing).flatMap(x=>x.ids));
const DISHES=uniq(["ensalada","panqueques","milanesa","chocotorta"].concat(LANGS.es.cook.recipes.map(r=>r.dish))).filter(x=>!TREATS.includes(x));
const CROPS=["tomate","cebolla","papa","choclo","aji"];
const EATS=uniq(TREATS.concat(MEALS,DISHES,CROPS,["zanahoria","lechuga","choclo"]));
// home cooked fills most, then a bought meal, a snack, and last the plain things from the fridge
const FILL = f => DISHES.includes(f)?80:MEALS.includes(f)?55:EATS.includes(f)?38:22;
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
// a dish the pet would like now: one she can cook, with as few missing things as possible
const hasFurn = id => G.furn.some(f=>f.id===id);
const canCook = r => !r.need||(r.need==="cocina"?G.house.rooms.some(k=>kindOf(k)==="cocina")||hasFurn("hornalla"):hasFurn(r.need)||(r.id==="empanadas"&&!!G.recipes?.empanadas));
const lacking = r => Object.entries(needOf(r)).filter(([k,n])=>!STAPLES.includes(k)&&(G.fridge[k]||0)<n).map(([k,n])=>[k,n-(G.fridge[k]||0)]);
function wishDish(){ const w=G.wish, R=L.cook.recipes, ok=r=>r&&(!r.cost||G.recipes?.[r.id])&&canCook(r); if(w&&Date.now()-w.at<6*HOUR&&ok(R.find(r=>r.id===w.id))) return R.find(r=>r.id===w.id);
  const P=shuffle(R.filter(r=>r.need&&ok(r)&&r.id!==w?.id)).sort((a,b)=>lacking(a).length-lacking(b).length).slice(0,4); if(!P.length) return null; const r=rnd(P); G.wish={id:r.id,at:Date.now()}; saveG(); return r; }
function hungryHTML(){ const r=wishDish(), F=L.fuego; if(!r) return `<div class="task">🍳 <span style="flex:1">עם מטבח בבית אפשר לבשל לו ארוחה חמה, והיא משביעה הרבה יותר.</span><button id="hroom">להוסיף מטבח</button></div>`;
  const d=L.indef(r.dish), m=lacking(r).length; return `<div class="task hungry"><span style="width:58px">${ART.ITEMS[r.dish]}</span><div style="flex:1"><b class="es" lang="es" id="hes">${esc(F.hambre(d)[0])}</b><br><small class="muted">${esc(F.hambreHe(L.he(r.dish)))} · ${m?`חסרים ${m} מצרכים`:"יש לך הכול"}</small></div><button class="ghost icon" id="hsay" aria-label="להשמיע">${SPK}</button><button class="pri" id="hcook">${{horno:"🔥 לבשל בתנור",parrilla:"♨️ לבשל על האש"}[r.need]||"🍳 לבשל על הכיריים"}</button><button id="hother">מתכון אחר</button></div>`; }
function wireHungry(root){ const r=wishDish(), on=(q,f)=>root.querySelector(q)?.addEventListener("click",f); on("#hroom",()=>openRooms()); on("#hsay",()=>say(L.fuego.hambre(L.indef(r.dish))[0],{who:"pet"})); on("#hcook",()=>openCook(r.need,r.id)); on("#hother",()=>openCook()); }
function careFood(lv){
  const avail=STAPLES.concat(EATS.filter(t=>G.fridge[t]>0));
  const want=rnd(avail.filter(x=>x!==careFood.last)); careFood.last=want;
  const es=L.ask.food[lv](L.indef(want));
  const he=L.ask.foodHe[lv](L.he(want));
  const opts=shuffle([want,...shuffle(avail.filter(x=>x!==want)).slice(0,5)]);
  let wrong=0;
  openSheet("להאכיל", `${sayBlock(petMini(),es,he,S.settings.listenFirst&&canSpeak())}
    ${hungryHTML()}<p class="muted">או משהו מהמקרר: מה ${esc(pet().name)} ביקש/ה?</p>
    <div class="choices">${opts.map(f=>`<button class="choice" data-f="${f}">${ART.ITEMS[f]}<span class="es" lang="es">${esc(L.bare(f))}</span>${EATS.includes(f)?`<small class="muted">×${G.fridge[f]}</small>`:""}</button>`).join("")}</div>`,
  root=>{ wireSay(root,es); if(S.settings.autoplay) say(es); wireHungry(root);
    root.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{
      const f=b.dataset.f; meet(wordFor(L.noun(f))?.id||"");
      if(f===want){ b.classList.add("right"); const treat=EATS.includes(f); if(treat){ G.fridge[f]--; } bump("h",FILL(f)); if(treat) bump("f",10);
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
const WEAR={hat:["monio","flor","gorro","sombrero","hachimaki","corona","orejas","boina","galera"], body:[], neck:["bufanda","mono","collar","capa"], face:["anteojos","lentes"], back:[], hand:[]};
for(const k in WEAR) WEAR[k].push(...Object.keys(ART.GEARX[k]||{}));
const slotOf = id => Object.keys(WEAR).find(s=>WEAR[s].includes(id));
const PRICES={telescopio:300,dosel:350,karaoke:450,piano:500,onsen:700,monio:20,flor:15,gorro:30,sombrero:35,hachimaki:25,corona:80,orejas:40,bufanda:30,mono:20,collar:35,anteojos:30,lentes:40,
  lampara:40,alfombra:35,planta:25,mesa:45,cuadro:50,linterna:40,bonsai:60,almohadon:20,pecera:70,tele:90,sillon:60,estante:55,reloj:30,florero:25,kotatsu:80,banco:45,cerezo:90,farol:70,
  sofa:90,guitarra:45,tocadiscos:70,lamparapie:40,biombo:65,futon:70,ropero:80,mesita:35,espejo:40,heladera:85,hornalla:90,pava:20,mate:30,banadera:95,toalla:15,hamaca:75,parrilla:100,maceta:25,fuente:120,peluche:25,
  onigiri:6,mochi:6,helado:8,frutilla:4,durazno:4,galletitas:5,te:3,jugo:3,torta:10,alfajor:6,empanada:7,dulcedeleche:8,ramen:9};
Object.assign(PRICES,MK.prices,L.muebles.prices);
const FURN_BY_ROOM={living:["sofa","sillon","tele","tocadiscos","guitarra","lamparapie","lampara","alfombra","almohadon","cuadro","reloj","estante","pecera","florero","planta","cucu","calendario","globoterraqueo","bombo"],
  cocina:["heladera","hornalla","horno","licuadora","cafetera","mesa","pava","mate","kotatsu"], dormitorio:["cama","futon","ropero","mesita","espejo","biombo","peluche","juguetes","linterna"], bano:["banadera","toalla","espejo"], sentarse:["silla","banqueta","puf","mecedora","sillajardin","reposera","hamacaparaguaya"], mesas:["mesaratona","escritorio","mesajardin"], jardin:["pileta","sombrilla","parrilla","hamaca","fuente","maceta","banco","cerezo","farol","bonsai"], especial:["telescopio","dosel","karaoke","piano","bandoneon","onsen"]};
for(const [k,v] of Object.entries(L.muebles.shop)) FURN_BY_ROOM[k]=uniq((FURN_BY_ROOM[k]||[]).concat(v));
const FURN=[...new Set(Object.values(FURN_BY_ROOM).flat())];
const tintName = (id,t) => { const c=L.colors[t]; if(!c) return L.noun(id); const n=L.noun(id); return n+" "+(/^la /.test(n)?c[1]:c[0]); };
function openCloset(){
  const slots=Object.keys(WEAR); let cat=slots.find(s=>WEAR[s].some(x=>G.own.includes(x)))||"hat";
  const draw=root=>{ const p=pet(); p.wear=p.wear||{}; const own=WEAR[cat].filter(x=>G.own.includes(x)), cur=p.wear[cat];
    root.innerHTML=`<div class="preview">${ART.pet(p,"happy")}</div>
     <div class="chips">${slots.map(s=>`<button data-cat="${s}" aria-pressed="${s===cat}">${MK.slots[s][1]}${p.wear[s]?" •":""}</button>`).join("")}</div>
     <div class="opts" style="margin-top:10px"><button class="txt" data-w="" aria-pressed="${!cur}">בלי</button>${own.map(id=>`<button data-w="${id}" aria-pressed="${cur===id}" title="${esc(L.he(id))}">${ART.wearPreview(cat,id,p.wear.tint)}<span class="es" lang="es" style="font-size:12px">${esc(L.bare(id))}</span></button>`).join("")}</div>
     ${own.length?"":`<p class="muted">אין לך עדיין משהו מהסוג הזה. יש הרבה בשוק.</p>`}
     ${cat==="body"&&ART.TINTABLE.includes(cur)?`<h3>באיזה צבע?</h3><div class="tints">${Object.entries(ART.TINT).map(([k,c])=>`<button data-tint="${k}" aria-pressed="${(p.wear.tint||"rojo")===k}" aria-label="${esc(L.colors[k][2])}" style="background:${c[0]}"></button>`).join("")}</div><p class="es" lang="es" style="text-align:center">${esc(tintName(cur,p.wear.tint||"rojo"))}</p>`:""}
     <button class="pri big" id="toshop">🛍 לשוק, לקנות בגדים</button><p class="muted">רהיטים מסדרים בכפתור "decorar" בכל חדר.</p>
     <button class="big" id="edit">לשנות את הדמות עצמה</button>`;
    const wearSay=id=>{ say("Me pongo "+(cat==="body"&&ART.TINTABLE.includes(id)?tintName(id,p.wear.tint||"rojo"):L.noun(id))+".",{who:"pet"}); meet(wordFor(L.noun(id))?.id||""); };
    root.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{ cat=b.dataset.cat; say(MK.slots[cat][0]); draw(root); });
    root.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ const id=b.dataset.w; p.wear[cat]=id||undefined; if(id) wearSay(id); saveG(); draw(root); });
    root.querySelectorAll("[data-tint]").forEach(b=>b.onclick=()=>{ p.wear.tint=b.dataset.tint; meet(wordFor(L.colors[b.dataset.tint][0])?.id||""); wearSay(cur); saveG(); draw(root); });
    root.querySelector("#toshop").onclick=()=>{ onClose=null; closeSheet(); enterRoom("market"); openShop(null,"ropa"); };
    root.querySelector("#edit").onclick=()=>{ closeSheet(); openCreator(false); };
  };
  openSheet("הארון", "", draw, ()=>enterRoom(room,true));
}

// ================= shop =================
// three things a day are cheaper
function ofertas(){ const k=dayKey(Date.now()); if(ofertas.k!==k){ ofertas.k=k; const all=Object.keys(PRICES).filter(x=>PRICES[x]>=20&&(slotOf(x)||FURN.includes(x))&&!G.own.includes(x)); ofertas.v=seeded(all,"oferta"+k).slice(0,3).concat(seeded(MEALS,"menu"+k).slice(0,1)); } return ofertas.v; }
const priceOf = id => ofertas().includes(id) ? Math.ceil(PRICES[id]*.7) : PRICES[id];
function openShop(back,tab0,sub0){
  const HOUSE={living:["","סלון"],cocina:["","מטבח"],dormitorio:["","חדר שינה"],bano:["","אמבטיה"],sentarse:["","🪑 לשבת ולנוח"],mesas:["","שולחנות"],jardin:["","גינה ובריכה"],especial:["","✨ מיוחדים"]};
  const obj=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,[v.he,v.ids]]));
  const T={ comida:["🍡 חטיפים",obj(MK.food)], platos:["🍽 ארוחות",{all:["",MEALS]}], cocinar:["🥕 לבישול",obj(MK.ing)],
    ropa:["👗 בגדים",Object.fromEntries(Object.keys(WEAR).map(s=>[s,[MK.slots[s][1],WEAR[s].filter(x=>PRICES[x])]]))], casa:["🛋 לבית",Object.fromEntries(Object.entries(FURN_BY_ROOM).map(([k,v])=>[k,[(HOUSE[k]||["",L.tipos[k].he])[1],v]]))] };
  let tab=T[tab0]?tab0:"comida", sub=T[tab][1][sub0]?sub0:Object.keys(T[tab][1])[0], line=null, browse=!!sub0;
  if(back?.food) for(const t in T) for(const u in T[t][1]) if(T[t][1][u][1].includes(back.food)&&!STAPLES.includes(back.food)){ tab=t; sub=u; }
  const isFood=()=>tab==="comida"||tab==="platos"||tab==="cocinar";
  const cell=id=>{ const cl=slotOf(id), own=cl&&G.own.includes(id), nF=FURN.includes(id)?G.furn.filter(f=>f.id===id).length:0, pic=cl?ART.wearPreview(cl,id,"rojo"):itemPic(id), pr=priceOf(id), of=pr<PRICES[id], n=MK.pack[id]||1;
    return `<div class="it choice ${own?"owned":""} ${of?"of":""}">${of?`<span class="tag">−30%</span>`:""}<button class="ghost" data-hear="${id}" style="padding:0;min-height:0">${pic}</button><span class="es" lang="es">${esc(L.noun(id))}</span><small class="muted" data-he hidden>${esc(L.he(id))}</small>
      ${own?`<small>כבר שלך</small>`:`<button class="pri" data-buy="${id}" ${G.coins<pr?"disabled":""} style="min-height:36px;padding:4px 12px"><span class="price"><i></i>${of?`<s>${PRICES[id]}</s> `:""}${pr}</span></button>`}${n>1?`<small class="muted">${MK.packHe[id]||"מספיק ל-"+n+" פעמים"}</small>`:""}${G.fridge[id]>0?`<small class="muted">יש לך: ${G.fridge[id]}</small>`:""}${nF?`<small class="muted">יש לך: ${nF}</small>`:""}</div>`; };
  const draw=root=>{ const subs=T[tab][1], ids=subs[sub][1], keys=Object.keys(subs);
    const bn=back?(()=>{ const N=ART.NPCS[back.n]; if(!back.food) return `<div class="task"><button class="pri" id="sback">↩ חזרה אל ${esc(N.name)}</button></div>`;
      const have=STAPLES.includes(back.food)||(G.fridge[back.food]||0)>0;
      return `${sayBlock(N.draw(),back.es,back.he,false)}<div class="task ${have?"done":""}">${have?`✓ יש לך את <bdi lang="es">${esc(L.bare(back.food))}</bdi>, אפשר לחזור`:`🛒 צריך לקנות: <b><bdi lang="es">${esc(L.bare(back.food))}</bdi></b> (${esc(L.he(back.food))})`}<button class="pri" id="sback">↩ חזרה אל ${esc(N.name)}</button></div>`; })():"";
    const li=line||["¿Qué vas a llevar? Tocá una cosa para escuchar cómo se llama.","מה תיקחי? לחצי על משהו כדי לשמוע איך קוראים לו."];
    root.innerHTML=`${bn}${sayBlock(ART.NPCS.neko.draw(),li[0],li[1],false)}
     ${back?.food||browse?"":`<div class="ofertas"><b class="es" lang="es">¡Ofertas!</b> <span class="muted">מבצעי היום</span><div>${ofertas().map(id=>`<button data-of="${id}">${slotOf(id)?ART.wearPreview(slotOf(id),id,"rojo"):itemPic(id)}<small>${priceOf(id)}</small></button>`).join("")}</div></div>`}
     <div class="tabs" style="margin-top:12px">${Object.entries(T).map(([k,[he]])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${he}</button>`).join("")}</div>
     ${keys.length>1?`<div class="chips" style="margin-top:8px">${keys.map(k=>`<button data-sub="${k}" aria-pressed="${k===sub}">${subs[k][0]}</button>`).join("")}</div>`:""}
     ${tab==="cocinar"?`<p class="muted">מצרכים למתכונים במטבח. מה שגדל בגינה נחשב גם.</p>`:tab==="platos"?`<p class="muted">ארוחה שלמה משביעה הרבה יותר מחטיף.</p>`:""}
     <div class="shop">${ids.map(cell).join("")}</div>`;
    wireSay(root,li[0]); root.querySelector("#sback")?.addEventListener("click",()=>closeSheet());
    const say1=k=>{ const e=tab==="ropa"?MK.slots[k]?.[0]:tab==="comida"?MK.food[k]?.es:tab==="cocinar"?MK.ing[k]?.es:null; if(e) say(e,{who:"neko"}); };
    root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{ tab=b.dataset.tab; sub=Object.keys(T[tab][1])[0]; browse=true; draw(root); });
    root.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>{ sub=b.dataset.sub; say1(sub); draw(root); });
    root.querySelectorAll("[data-of]").forEach(b=>b.onclick=()=>{ const id=b.dataset.of; for(const t in T) for(const u in T[t][1]) if(T[t][1][u][1].includes(id)){ tab=t; sub=u; } browse=true; line=[`¡Hoy ${L.noun(id)} está de oferta!`.replace(/(los|las) (.*) está/,"$1 $2 están"),L.he(id)+": היום במבצע!"]; draw(root); say(line[0],{who:"neko"}); root.querySelector(`.it.of [data-hear="${id}"]`)?.scrollIntoView({block:"center"}); });
    root.querySelectorAll("[data-hear]").forEach(b=>b.onclick=()=>{ const id=b.dataset.hear; say(L.noun(id),{who:"neko"}); b.parentElement.querySelector("[data-he]").hidden=false; meet(wordFor(L.noun(id))?.id||""); });
    root.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{ const id=b.dataset.buy, pr=priceOf(id), cl=slotOf(id); if(G.coins<pr) return;
      G.coins-=pr; if(cl) G.own.push(id); else if(FURN.includes(id)) G.furn.push({u:id+Date.now().toString(36)+G.furn.length,id,room:null,x:50,y:70}); else G.fridge[id]=(G.fridge[id]||0)+(MK.pack[id]||1);
      sfx("coin"); saveG(); renderHud(); meet(wordFor(L.noun(id))?.id||""); line=[`Acá tenés ${L.noun(id)}. Son ${L.numM?L.numM(pr):pr} pesos. ¡Gracias!`,`הנה ${L.he(id)}. ${pr} פסו. תודה!`];
      const y=$("sh-body").scrollTop; draw(root); $("sh-body").scrollTop=back&&id===back.food?0:y; say(line[0],{who:"neko"});
      toast("נקנה! "+(cl?"אפשר ללבוש מהארון בבית.":FURN.includes(id)?"במחסן. בבית לוחצים על decorar כדי לשים אותו.":tab==="cocinar"?"זה מחכה במטבח.":"זה במקרר בבית.")); });
  };
  openSheet("השוק של מיצ'י", "", draw, back?()=>openVisit(back.n,back.atMyHome):null);
}

// ================= tea house: SRS =================
let sess=null, autoT=null;
function openReview(){
  const c=counts(); const total=c.due+c.learning+c.newToday;
  const now=Date.now(); const fc=[]; for(let d=0;d<7;d++){ const from=d===0?0:dayAt(now,d), to=dayAt(now,d+1); let n=0; for(const k in S.cards){ if(!studies(k.split("|")[0])) continue; const x=S.cards[k]; if(x.ivl&&x.due>=from&&x.due<to) n++; } fc.push(n); }
  const max=Math.max(1,...fc), wd=["א׳","ב׳","ג׳","ד׳","ה׳","ו׳","ש׳"];
  openSheet("בית התה: חזרות", `${sayBlock(ART.NPCS.mochiAbuela.draw(), total?`Hoy tenemos ${total} tarjetas. ¿Arrancamos?`:"¡Terminaste todo por hoy! Volvé mañana.", total?`יש לנו היום ${total} כרטיסים. מתחילות?`:"סיימת הכל להיום! תחזרי מחר.", false)}
    <button class="pri big" id="go" ${total?"":"disabled"}>${total?`להתחיל: ${total} כרטיסים`:"סיימת להיום"}</button>${total?"":`<button class="pri big" id="masnew">🌱 עוד 5 מילים חדשות</button>`}
    <p class="muted">כל כרטיס = מטבע, וזכירה טובה = עוד מטבע. סיום כל החזרות של היום = בונוס 10. מילים ששמעת או פגשת באי נכנסות ראשונות, ומילה שכבר מוכרת לך אפשר לסמן מיד ולא לחזור עליה.</p>
    <h3>החזרות בשבוע הקרוב</h3><div class="bars">${fc.map((n,d)=>`<div class="bar"><span>${d===0?"היום":d===1?"מחר":"יום "+wd[new Date(dayAt(now,d)).getDay()]}</span><i style="width:${Math.round(100*n/max)}%"></i><b>${n}</b></div>`).join("")}</div>
    <details style="margin-top:14px"><summary class="muted">איך עובדת החזרה המרווחת</summary><p class="muted">כל לחיצה נותנת למילה נקודות: קל 3, זכרתי 2, קשה 1, ושכחתי מוריד 2. ב־8 נקודות, אחרי לפחות 3 תשובות נכונות ביומיים שונים, המילה נטמעה ונספרת לרמה. תשובה נכונה במשחק באי נותנת עוד נקודה, פעם ביום לכל מילה. מילה שסימנת כמוכרת נספרת מיד, מילה רגילה תוך 4 ימים בערך, וקשה תוך שבוע. בינתיים היא חוזרת אחרי 10 דקות, יום, יומיים ו־4 ימים. גם מילה שנטמעה חוזרת, רק לעיתים רחוקות: אחרי שבוע, 3 שבועות וחודשיים. שכחת אותה? היא מאבדת חצי מהנקודות וחוזרת לחזרות תכופות. קודם לומדים להבין, ואחרי כמה ימים נפתח גם כרטיס "להגיד בקול".</p></details>`,
  root=>{ wireSay(root,""); root.querySelector("#masnew")?.addEventListener("click",moreNew); const g=root.querySelector("#go"); if(g) g.onclick=()=>{ sess={queue:buildQueue(),cur:null,done:0,gained:0,streak:0}; nextCard(); }; });
}
function nextCard(){
  const now=Date.now(); let idx=sess.queue.findIndex(k=>{ const c=S.cards[k]; return !c||c.due<=now||(c.ivl&&!c.rl); });
  if(idx<0&&sess.queue.length) idx=0; sess.cur=idx<0?null:sess.queue.splice(idx,1)[0]; sess.shown=false; sess.heard=null; sess.showText=!S.settings.listenFirst;
  renderCard(); const k=sess.cur;
  if(k&&S.settings.autoplay&&k.endsWith("|r")) autoT=setTimeout(()=>{ if(sess&&sess.cur===k&&!partyOpen()){ const it=itemById(k.split("|")[0]); it&&say(it.es); } },300);
}
function renderCard(){
  const root=$("sh-body");
  if(!sess.cur){ const d=gday(); let bonus=0; if(!d.srsBonus&&counts().due===0){ d.srsBonus=true; bonus=10; saveG(); }
    let gift=0; if(sess.small&&!d.small){ d.small=1; gift=5; saveG(); } const left=buildQueue().length, small=sess.small&&left>0, end=small?["¡Muy bien! Un paso más.","יופי! עוד צעד קדימה."]:["¡Bárbaro! Terminaste por hoy.","מעולה! סיימת להיום."], p=lvProgress();
    root.innerHTML=`${sayBlock(ART.NPCS.mochiAbuela.draw(),end[0],end[1],false)}<p>חזרת על ${sess.done} כרטיסים. ${bonus?"קיבלת בונוס 10 מטבעות. ":""}${gift?"קיבלת 5 מטבעות על ההתחלה. ":""}${sess.gained?`<b>⭐ ${sess.gained===1?"מילה אחת נטמעה":sess.gained+" מילים נטמעו"}!</b>`:""}</p>${lvBarHTML(p)}${examReady()?`<button class="pri big" id="exgo">🎓 לבוחן של רמה ${p.lv+1}</button>`:`<p class="muted" style="margin-top:4px">עוד ${p.left} מילים לרמה ${p.lv+1}</p>`}${small?`<button class="pri big" id="more5">עוד 5 (נשארו ${left})</button>`:`<button class="pri big" id="masnew">🌱 עוד 5 מילים חדשות</button>`}<button class="big" id="back">חזרה לאי</button>`;
    wireSay(root,end[0]); if(bonus+gift) earn(bonus+gift,root.querySelector("#back")); bump("f",15); confetti(sess.small?30:60); root.querySelector("#more5")?.addEventListener("click",startSmall); root.querySelector("#masnew")?.addEventListener("click",moreNew);
    root.querySelector("#exgo")?.addEventListener("click",openExam); root.querySelector("#back").onclick=closeSheet; return; }
  const [id,dir]=sess.cur.split("|"); const it=itemById(id); const c=S.cards[sess.cur]; const now=Date.now();
  const prog=Math.round(100*sess.done/Math.max(1,sess.done+sess.queue.length+1)); const pv=g=>fmtGap(sched(c||(dir==="r"?headStart(id):{}),g,now).due-now);
  const spk=canSpeak()?`<div class="row"><button class="icon" id="play">${SPK} להשמיע</button><button id="slow">לאט</button></div>`:"";
  const showEs = sess.showText||sess.shown||!canSpeak();
  const met = G.met[G.lang]?.[id] ? " · פגשת באי" : "";
  if(!it.he&&S.custom[id]){ const twin=items().find(x=>x.he&&norm(x.es)===norm(it.es)); if(twin){ it.he=S.custom[id].he=twin.he; putCustom(id); } }
  const heb = it.he ? `<div class="he">${esc(it.he)}</div>` : `<p class="muted">למילה הזו עוד אין תרגום. אפשר להוסיף:</p><div class="row"><input id="nohe" dir="rtl" placeholder="התרגום בעברית" style="flex:1;min-width:0"><button id="nohes">לשמור</button></div>`;
  let body = dir==="r"
    ? `<div class="kind">${c?"חזרה":"חדש"} · להבין · ${esc(it.t||"")}${it.l?" · קושי "+it.l:""}${met}</div>${showEs?`<div class="es" lang="es" dir="ltr">${esc(it.es)}</div>`:`<div class="muted">הקשיבי. מה נאמר ומה זה אומר?</div>`}${spk}${!showEs?`<button id="txt">להציג את המילה הכתובה</button>`:""}${sess.shown?`<div class="muted">התרגום:</div>${heb}${it.n?`<div class="note">${esc(it.n)}</div>`:""}`:""}`
    : `<div class="kind">${c?"חזרה":"עכשיו בכיוון השני"} · להגיד בקול · ${esc(it.t||"")}</div>${heb}${!sess.shown?`<p class="muted">תגידי בקול בספרדית ארגנטינאית, ואז תבדקי.</p>${canListen()?`<button class="icon" id="mic">${MIC} להגיד ולבדוק</button>`:""}`:""}${sess.heard!=null?`<div class="heard ${similarity(sess.heard,it.es)>=.75?"ok":"no"}">שמעתי: <span lang="es">${esc(sess.heard||"…")}</span></div>`:""}${sess.shown?`<div class="es" lang="es" dir="ltr">${esc(it.es)}</div>${spk}${it.n?`<div class="note">${esc(it.n)}</div>`:""}`:""}`;
  root.innerHTML=`<div class="progress"><i style="width:${prog}%"></i></div><div class="fc">${body}${sess.shown?`<b>ידעת?</b><div class="grades"><button class="g1" data-g="1">שכחתי<small>${pv(1)}</small></button><button data-g="2">קשה<small>${pv(2)}</small></button><button class="g3" data-g="3">זכרתי<small>${pv(3)}</small></button><button data-g="4">קל<small>${pv(4)}</small></button></div>${dir==="r"&&!mastered(c)?`<button class="big" data-g="5" id="yaSe">⭐ מוכרת לי כבר, לספור אותה</button>`:""}`:`<button class="pri big" id="show">${dir==="r"?"להציג תרגום":"להציג את הספרדית"}</button>`}</div><p class="muted">נשארו ${sess.queue.length+1}</p>`;
  root.querySelector("#play")?.addEventListener("click",()=>say(it.es)); root.querySelector("#slow")?.addEventListener("click",()=>say(it.es,{rate:.75}));
  root.querySelector("#nohes")?.addEventListener("click",()=>{ const v=root.querySelector("#nohe").value.trim(); if(!v||!S.custom[id]) return; S.custom[id].he=v; putCustom(id); renderCard(); });
  root.querySelector("#txt")?.addEventListener("click",()=>{ sess.showText=true; renderCard(); });
  root.querySelector("#show")?.addEventListener("click",()=>{ sess.shown=true; renderCard(); if(dir==="p") say(it.es); });
  root.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>grade(+b.dataset.g,b));
  const mic=root.querySelector("#mic"); if(mic) mic.onclick=()=>{ sess.heard=""; mic.textContent="מקשיבה…";
    listen(t=>{ sess.heard=((sess.heard||"")+" "+t).trim(); stopListen(); sess.shown=true; renderCard(); }, t=>{ mic.textContent="…"+t; }, st=>{ if(st==="idle"&&!sess.shown) renderCard(); }); };
}
// five more new words today, when she wants to go on
function moreNew(){ const t=today(), ids=addNew(5); if(!ids.length){ toast("אין כרגע מילים חדשות נוספות"); return; } t.xt=(t.xt||0)+Math.max(0,ids.length-newLeft()); putDay(dayKey(Date.now())); sess={queue:ids.map(id=>id+"|r"),cur:null,done:0,gained:0,streak:0}; nextCard(); }
function grade(g,el){
  const k=sess.cur, now=Date.now(), id=k.split("|")[0], rec=k.endsWith("|r"), isNew=!S.cards[k], was=mastered(S.cards[k]);
  let c; if(g===5){ c={...mig(S.cards[k]||{}),v:2,sc:GOAL,ok:3,dn:2,ld:dayKey(now),m:now,ivl:LAD[WEEK],step:0,rl:false,due:dayAt(now,LAD[WEEK]),last:now,reps:(S.cards[k]?.reps||0)+1}; } else c=sched(S.cards[k]||(rec?headStart(id):{}),g,now); S.cards[k]=c; putCard(k);
  const t=today(); t.n=(t.n||0)+1; if(g>1) t.ok=(t.ok||0)+1; if(isNew){ if(!rec) t.np=(t.np||0)+1; else if(g!==5) t.nw=(t.nw||0)+1; } putDay(dayKey(now));
  if(rec&&isNew){ if(expo(id).want){ delete expo(id).want; saveG(); }
    // a known word does not use up the day: another new one comes in its place
    if(g===5){ const nx=addNew(1)[0]; if(nx) sess.queue.push(nx+"|r"); } }
  sess.done++; earn(g>=3?2:1,el); if(k.endsWith("|r")&&!was&&c.m){ sess.gained++; sfx("star"); toast(`⭐ ${ltr(itemById(k.split("|")[0]).es)} נטמעה!`); }
  sess.streak=g>=3?sess.streak+1:0; const sk=L.world.streak[sess.streak]; if(sk){ sfx("star"); confetti(24); toast(ltr(sk[0])+" "+sk[1]); } if(c.due<now+30*MIN) sess.queue.push(k); stopSpeak(); nextCard(); levelCheck();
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
  const pool=()=>{ const met=Object.keys(G.met[G.lang]||{}).map(id=>itemById(id)).filter(x=>x&&(x.w||x.wd)&&x.he&&x.es.length<=22);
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
      if(b.dataset.id===target.id){ b.classList.add("caught"); if(tries) meet(target.id); else credit(target.id); if(!tries){ score++; earn(1,b); } toast(target.es+" = "+target.he); round++;
        setTimeout(()=>{ if(round>=10){ gday().fish++; saveG(); bump("f",10); root.innerHTML=`${sayBlock(ART.NPCS.rana.draw(),`¡Pescaste ${score} de 10!`,`דגת ${score} מתוך 10!`,false)}<p class="muted">המילים שדגת נכנסות ראשונות לחזרות בבית התה.</p><button class="pri big" id="again">עוד פעם</button>`; wireSay(root,`¡Pescaste ${score} de 10!`); root.querySelector("#again").onclick=()=>{ round=0; score=0; draw(root); }; } else draw(root); },900); }
      else { tries++; b.classList.add("nope"); const it=fish.find(x=>x.id===b.dataset.id); toast(it?`על הדג הזה כתוב ${it.es} = ${it.he}`:"לא זה"); if(audio) setTimeout(()=>say(target.es),300); } });
  };
  openSheet("בריכת הקוי: דיג מילים", "", draw);
}
// ================= stories =================
function openStories(){
  const draw=root=>{
    const d=gday();
    root.innerHTML=`${sayBlock(ART.NPCS.tanuki.draw(),"Elegí un cuento. Tocá una palabra para ver qué significa.","בחרי סיפור. לחצי על מילה כדי לראות מה היא אומרת.",false)}
     <p class="muted">כל סיפור שמסיימים = 5 מטבעות (פעם ביום לכל סיפור). לחיצה על מילה מראה את התרגום, ומשם אפשר להוסיף רק אותה לכרטיסיות. הרמקול משמיע את המשפט ומתרגם אותו.</p>`+
     L.stories.map(st=>`<article class="story"><div class="row" style="justify-content:space-between"><div><h3 class="es" lang="es" dir="ltr">${esc(st.title)}</h3><div class="muted">${esc(st.he)}</div></div>${canSpeak()?`<button class="icon" data-all="${st.id}">${SPK} הכל</button>`:""}</div>
      ${st.s.map(([es,he],i)=>lineHTMLw(es,he,`data-st="${st.id}" data-i="${i}"`)).join("")}
      <button class="pri" data-done="${st.id}" ${d.stories.includes(st.id)?"disabled":""} style="margin-top:10px">${d.stories.includes(st.id)?"קראת היום":"סיימתי לקרוא"}</button></article>`).join("");
    wireSay(root,"Elegí un cuento. Tocá una palabra para ver qué significa."); wireWords(root,"סיפור");
    root.querySelectorAll(".sent [data-hear]").forEach(h=>h.onclick=()=>{ const b=h.closest(".sent"), st=L.stories.find(s=>s.id===b.dataset.st); b.classList.toggle("open"); say(st.s[+b.dataset.i][0]); });
    root.querySelectorAll("[data-done]").forEach(b=>b.onclick=()=>{ const d=gday(); if(d.stories.includes(b.dataset.done)) return; d.stories.push(b.dataset.done); saveG(); earn(5,b); bump("f",10); b.disabled=true; b.textContent="קראת היום"; });
    let tok=null;
    root.querySelectorAll("[data-all]").forEach(b=>b.onclick=async()=>{ const st=L.stories.find(s=>s.id===b.dataset.all); const me={}; tok=me;
      for(let i=0;i<st.s.length;i++){ if(tok!==me||!$("sheet").classList.contains("on")) break; const el=root.querySelector(`.sent[data-st="${st.id}"][data-i="${i}"]`); el&&el.classList.add("playing"); await say(st.s[i][0]); el&&el.classList.remove("playing"); await new Promise(r=>setTimeout(r,450)); } });
  };
  openSheet("יער הבמבוק: סיפורים", "", draw);
}
// A word she asks for: it goes first among the new cards. Whole sentences are not added.
function addCustom(es,he,t,wd){ es=String(es||"").trim(); he=String(he||"").trim(); if(!es) return false;
  if(!wd&&isSentence(es)){ toast("בכרטיסיות יש רק מילים וביטויים קצרים. כדאי להוסיף את המילה עצמה"); return false; }
  let it=items().find(x=>norm(x.es)===norm(es)); if(it&&S.cards[it.id+"|r"]){ toast(`${ltr(it.es)} כבר בכרטיסיות שלך`); return true; }
  if(!it){ const id="u"+Date.now().toString(36)+Math.random().toString(36).slice(2,4); it=S.custom[id]={id,es,he,t:t||"שלי",at:Date.now(),...(wd?{wd:1}:{})}; putCustom(id); }
  meet(it.id); expo(it.id).want=1; const f=focusToday(); if(!f.nw.includes(it.id)){ f.nw.unshift(it.id); const i=f.nw.findLastIndex(id=>!S.cards[id+"|r"]&&!expo(id).want); if(f.nw.length>S.settings.newPerDay&&i>0) f.nw.splice(i,1); } saveG();
  toast(`${ltr(it.es)} נוספה לכרטיסיות. ${newLeft()?"היא תופיע היום":"היא תופיע מחר, או היום עם \"עוד מילים חדשות\""}`); return true; }
// a sentence whose words can be tapped: the word, its meaning, and a button that adds only it
const tapWords = es => esc(es).replace(/&[a-z#0-9]+;|\p{L}+/gu,w=>w[0]==="&"?w:`<span class="pal" role="button" tabindex="0">${w}</span>`);
function wireWords(root,src){ root.querySelectorAll(".pal").forEach(w=>{ const go=()=>{ const line=w.closest("[data-line-es]"), was=w.classList.contains("on"), box=line.querySelector(".palbox"); root.querySelectorAll(".pal.on").forEach(x=>x.classList.remove("on")); root.querySelectorAll(".palbox").forEach(x=>x.innerHTML=""); if(was) return; w.classList.add("on");
    const tok=w.textContent, es=line.dataset.lineEs, o=wordOf(tok), P=phrasesIn(es).filter(v=>norm(v.es).split(" ").includes(norm(tok))&&(!o||norm(o.es)!==norm(v.es))), R=(o?[o]:[{es:tok.toLowerCase(),he:""}]).concat(P.map(v=>({es:v.es,he:v.he,id:v.id}))); say(tok);
    const inStudy=x=>{ const it=items().find(y=>norm(y.es)===norm(x.es)); return it&&(S.cards[it.id+"|r"]||expo(it.id).want); };
    box.innerHTML=R.map((x,i)=>`<div class="palrow"><div><b class="es" lang="es" dir="ltr">${esc(x.es)}</b><span>${esc(x.he||"אין עדיין תרגום. אפשר להוסיף, ולכתוב תרגום בכרטיסייה")}</span></div>${x.name?"":inStudy(x)?`<small class="muted">✓ בכרטיסיות</small>`:`<button class="pri" data-pa="${i}">+ ללמידה</button>`}</div>`).join("");
    box.querySelectorAll("[data-pa]").forEach(b=>b.onclick=()=>{ const x=R[+b.dataset.pa]; if(addCustom(x.es,x.he,src,1)) b.outerHTML=`<small class="muted">✓ בכרטיסיות</small>`; }); };
    w.onclick=e=>{ e.stopPropagation(); go(); }; w.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); go(); } }; }); }
const lineHTMLw = (es,he,attr,who) => `<div class="sent" ${attr} data-line-es="${esc(es)}"><div class="row" style="flex-wrap:nowrap;align-items:start"><div style="flex:1;min-width:0">${who?`<small class="muted" lang="es">${esc(who)}</small>`:""}<span class="es" lang="es">${tapWords(es)}</span></div><button class="ghost icon" data-hear aria-label="להשמיע ולתרגם">${SPK}</button></div><div class="he">${esc(he)}</div><div class="palbox"></div></div>`;

// ================= corrections (chat, phone, mate circle) =================
const FIX_ASK=`Primero corregí la frase de ELLA, después contestale. Son dos cosas separadas.
"better" = la MISMA frase que escribió ella, corregida: misma idea, misma persona (habla ella, en femenino), misma información. Cambiá solo lo que está mal y dejá igual lo que está bien. Si puso una palabra en hebreo o en otro idioma, ponela en castellano. Nunca pongas ahí tu respuesta, ni una pregunta tuya, ni ideas nuevas. Si la frase ya estaba bien, o solo faltan tildes, mayúsculas o signos, dejá "" .
"fix" = en hebreo sencillo, en femenino, 1-2 frases: qué palabra estaba mal, cuál es la correcta y por qué, citando las palabras en castellano. No traduzcas la frase entera. Si estaba bien, "".
Ejemplo. Ella: "Jo soy vegeterian. Me puedo tomar veg?" → "better":"Yo soy vegetariana. ¿Puedo comer algo vegetariano?", "fix":"כותבים Yo ולא Jo, ועל עצמך אומרים vegetariana בנקבה. לאכול זה comer, ו-tomar זה לשתות או לקחת."`;
// A "correction" made of the character's own answer, or much longer than what she wrote, is not a correction.
function badFix(text,better,reply){ const b=norm(better).split(" ").filter(Boolean); if(!b.length) return false;
  const mine=new Set(norm(text).split(" ")), theirs=new Set(norm(reply).split(" ")), taken=b.filter(w=>theirs.has(w)&&!mine.has(w)).length;
  return (taken>=3&&taken/b.length>=.6)||b.length>String(text).trim().split(/\s+/).length*2+5; }
function readFix(text,r){ const better=String(r.better||"").trim(), same=norm(better)===norm(text); return {fix:String(r.fix||"").trim(), better:same?"":better, bad:!same&&badFix(text,better,String(r.reply||""))}; }
// Asks again for the correction alone. No correction is better than a wrong one.
async function redoFix(text,before,reply){
  try{ const f=readFix(text,{...await sample.json(`Sos profesora de castellano rioplatense. Tu alumna habla hebreo.
${before?`Le dijeron: "${before}"\n`:""}Ella escribió: "${text}"
${FIX_ASK.split("\n").slice(1).join("\n")}
Respondé SOLO JSON: {"better":"","fix":""}`,{modelTier:"default",cache:false}),reply}); if(!f.bad) return {fix:f.fix,better:f.better}; }catch(e){}
  return {fix:"",better:""}; }
async function goodFix(text,r,before){ const f=readFix(text,r); return f.bad?redoFix(text,before,String(r.reply||"")):{fix:f.fix,better:f.better}; }
// Spanish words inside a Hebrew explanation keep their own direction
const mixHe=t=>esc(t).replace(/[¿¡]?[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ ,¿¡]*[A-Za-zÀ-ÖØ-öø-ÿ][?!]?/g,x=>x.startsWith("quot")||x==="amp"||x==="lt"||x==="gt"?x:`<bdi lang="es" dir="ltr">${x}</bdi>`);
const fixHTML=m=>m.fixing?`<div class="fix muted">בודקת את המשפט שלך…</div>`:m.fix||m.better?`<div class="fix">${m.better?`<div class="muted">המשפט שלך, מתוקן:</div><div lang="es" dir="ltr"><b>${esc(m.better)}</b></div>`:""}${m.fix?`<div style="margin-top:4px">${mixHe(m.fix)}</div>`:""}</div>`:"";

// ================= temple: chat =================
let chat={scene:"pet", msgs:[], busy:false, autoSpeak:true};
function chatScenes(){ const p=pet(); return [{id:"pet",he:"עם "+(p?.name||"הדמות שלי"),who:p?.name||"Sushimon",npc:null,p:`Sos ${p?.name||"un Sushimon"}, la mascota de la aprendiz: un pequeño ${p?.base||"sushi"} muy tierno, juguetón y curioso, que vive en una isla japonesa pero habla castellano rioplatense. Le hablás con cariño, le preguntás por su día y le contás tus pequeñas aventuras en la isla (el ramen de Kenji, el estanque, el templo).`},
  ].concat(Object.entries(L.people).map(([n,P])=>({id:"p-"+n,he:P.he,who:ART.NPCS[n].name,npc:n,p:P.p+` Vivís en una isla japonesa donde todos hablan castellano rioplatense. Tu amistad con la aprendiz: ${hearts(n)}/10 corazones${hearts(n)>=5?" (son muy amigas, hablale con confianza)":""}.`+(G.chatmem?.[n]?.length?"\nLo que charlaron la última vez:\n"+G.chatmem[n].join("\n"):"")}))).concat(L.chats.map(s=>({...s,npc:null}))); }
function newChat(tema){ chat.msgs=[]; chat.busy=false; chat.err=""; chat.tema=tema||null; }
// Topic of a chat: fits today's words, and is not one of the last ones used
function temaFor(key){ const now=Date.now(), used=G.temas=G.temas||{}, W=focusItems(); const best=L.temas.map(t=>[W.filter(w=>t.t.includes(w.t)).length*.4-(used[t.id]?Math.max(0,20-(now-used[t.id])/HOURMS):0)+Math.random()*4,t]).sort((a,b)=>b[0]-a[0])[0][1]; used[best.id]=now; saveG(); return best; }
const HOURMS=36e5;
// On the phone the first line is ready in the app, so a chat always starts at once.
function openLine(sc){ const [es,he]=sc.o||chat.tema.o; chat.msgs.push({role:"assistant",text:es,he,words:[]}); if(chat.autoSpeak) say(es,{who:sc.npc||(sc.id==="pet"?"pet":null)}); }
const CHAT_ERR={rate_limited:"המכסה החינמית של Google נגמרה לרגע. כדאי לחכות דקה.",network:"אין כרגע חיבור לאינטרנט.",bad_key:"Google לא מקבלת את המפתח. אפשר להחליף אותו בהגדרות.",slow:"Google עונה לאט עכשיו."};
function openChat(){
  const draw=root=>{
    const scs=chatScenes(); const sc=scs.find(s=>s.id===chat.scene)||scs[0];
    if(!sample){ drawGuided(root, sc, scs, draw); return; }
    if(!sc.o&&!chat.tema) chat.tema=temaFor();
    if(window.MM&&!chat.msgs.length&&!chat.busy) openLine(sc);
    root.innerHTML=`${sc.npc?`<div class="row" style="margin-bottom:8px"><div style="width:56px">${ART.NPCS[sc.npc].draw()}</div><b class="es" lang="es">${esc(sc.who)}</b><span style="color:var(--pinkd)">${"♥".repeat(hearts(sc.npc))}</span></div>`:""}<div class="chips row1">${scs.map(s=>`<button aria-pressed="${s.id===sc.id}" data-sc="${s.id}">${esc(s.he)}</button>`).join("")}</div>
     <p class="muted">אפשר לכתוב או לדבר, גם לערבב עברית כשחסרה מילה. התיקונים יופיעו בעברית. כל הודעה = מטבע (עד 20 ביום).</p>
     ${sc.o?"":`<div class="row" style="margin-bottom:8px"><span>💬 הנושא: <b>${esc(chat.tema.he)}</b></span><button class="ghost" id="ctema" style="padding:4px 10px;min-height:36px;font-size:14px">🔄 נושא אחר</button></div>`}
     <div class="chat" id="log">${chat.msgs.length?"":`<button class="pri" id="begin">להתחיל שיחה</button>`}${chat.msgs.map((m,i)=>m.role==="user"
      ?`<div class="msg me"><div lang="es" dir="auto">${esc(m.text)}</div><div data-fix="${i}">${fixHTML(m)}</div></div>`
      :`<div class="msg them"><div class="who" lang="es">${esc(sc.who)}</div><div lang="es" dir="ltr">${esc(m.text)}</div><div class="tr">${esc(m.he||"")}</div><div class="row" style="margin-top:4px">${canSpeak()?`<button class="ghost icon" data-say="${i}" style="padding:2px 8px;min-height:36px">${SPK}</button>`:""}<button class="ghost" data-tr="${i}" style="padding:2px 10px;min-height:36px;font-size:14px">תרגום</button></div>${(m.words||[]).length?`<div class="chips" style="margin-top:4px">${m.words.map((w,j)=>`<button data-w="${i}:${j}"><bdi lang="es" dir="ltr">${esc(w.es)}</bdi> · ${esc(w.he)} +</button>`).join("")}</div>`:""}</div>`).join("")}${chat.busy?`<div class="msg them"><div class="muted">…</div></div>`:""}${chat.err&&!chat.busy?`<div class="fix">${esc(chat.err)} <button class="pri" id="cretry" style="margin-top:6px">לנסות שוב</button></div>`:""}</div>
     <div class="composer">${canListen()?`<button class="icon" id="cmic" aria-label="לדבר">${MIC}</button>`:""}<input id="cin" lang="es" dir="auto" placeholder="Escribí acá…" autocomplete="off"><button class="pri" id="csend">שלח</button></div>
     <div class="row"><label class="row muted"><input type="checkbox" id="cauto" ${chat.autoSpeak?"checked":""} style="min-height:auto;width:20px;height:20px"> להקריא תשובות</label><button class="ghost" id="creset">שיחה חדשה</button></div>`;
    root.querySelector('[data-sc][aria-pressed="true"]')?.scrollIntoView({block:"nearest",inline:"center"});
    root.querySelectorAll("[data-sc]").forEach(b=>b.onclick=()=>{ chat.scene=b.dataset.sc; newChat(); draw(root); });
    root.querySelector("#ctema")?.addEventListener("click",()=>{ newChat(temaFor()); draw(root); });
    root.querySelector("#cretry")?.addEventListener("click",()=>turn(null,root,draw));
    root.querySelector("#begin")?.addEventListener("click",()=>turn(null,root,draw));
    root.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(chat.msgs[+b.dataset.say].text,{who:sc.npc||(sc.id==="pet"?"pet":null)}));
    root.querySelectorAll("[data-tr]").forEach(b=>b.onclick=()=>b.closest(".msg").classList.toggle("open"));
    root.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{ const [i,j]=b.dataset.w.split(":").map(Number); const w=chat.msgs[i].words[j]; addCustom(w.es,w.he,"משיחה"); });
    const send=()=>{ const inp=root.querySelector("#cin"); const t=inp.value.replace(/…$/,"").trim(); if(t&&!chat.busy){ inp.value=""; turn(t,root,draw); } };
    root.querySelector("#csend").onclick=send; root.querySelector("#cin").onkeydown=e=>{ if(e.key==="Enter") send(); };
    root.querySelector("#cauto").onchange=e=>{ chat.autoSpeak=e.target.checked; };
    root.querySelector("#creset").onclick=()=>{ newChat(); draw(root); };
    const cm=root.querySelector("#cmic"); if(cm) cm.onclick=()=>{ if(cm.dataset.on){ stopListen(); return; } cm.dataset.on="1"; cm.style.background="var(--sun)"; const inp=root.querySelector("#cin"); let base=inp.value;
      listen(t=>{ base=inp.value=(base+" "+t).trim(); }, t=>{ inp.value=(base+" "+t).trim()+"…"; }, st=>{ if(st==="idle"){ delete cm.dataset.on; cm.style.background=""; inp.value=inp.value.replace(/…$/,""); } }); };
    const end=root.querySelector("#log").lastElementChild; if(end){ end.style.scrollMarginBottom="100px"; end.scrollIntoView({block:"nearest"}); } // above the fixed writing row
  };
  openSheet("המקדש: שיחה", "", draw);
}
// Without AI: the character asks a ready question, you answer by voice or text and compare with a model answer.
let guided=null;
function drawGuided(root, sc, scs, draw){
  const pool=L.phone.pregunta; if(!guided||guided.sc!==sc.id) guided={sc:sc.id, i:Math.floor(Math.random()*pool.length), done:null};
  const g=guided, q=pool[g.i], who=sc.npc||(sc.id==="pet"?"pet":null), svg=sc.npc?ART.NPCS[sc.npc].draw():sc.id==="pet"?petMini():ART.NPCS.kitsune.draw();
  root.innerHTML=`<div class="chips row1">${scs.map(s=>`<button aria-pressed="${s.id===sc.id}" data-sc="${s.id}">${esc(s.he)}</button>`).join("")}</div>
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
  chat.busy=true; chat.err=""; draw(root); const msgs=chat.msgs, asked=msgs[msgs.length-1]?.role==="user"?msgs[msgs.length-1]:null, before=asked?[...msgs].reverse().find(m=>m.role==="assistant")?.text||"":"";
  const transcript=msgs.slice(-16).map(m=>(m.role==="user"?"Aprendiz: ":"Vos: ")+m.text).join("\n");
  const weak=Object.entries(S.cards).filter(([k,c])=>c.lapses).map(([k])=>itemById(k.split("|")[0])?.es).filter(Boolean).slice(0,12);
  const known=items().filter(it=>S.cards[it.id+"|r"]).slice(-40).map(x=>x.es);
  const prompt=`${sc.p}
La aprendiz habla hebreo, nivel intermedio-bajo (conversación simple), y quiere entender a la familia argentina de su novio.
Reglas: Hablá como una persona real de Argentina en una charla cotidiana: frases simples, lógicas y con sentido en el contexto. Nada de fantasía, exageraciones absurdas ni cosas imposibles (no tenés cien años, no volaste a la luna, no hacés magia). Si contás una anécdota, que sea realista y corta. Castellano rioplatense natural e informal con voseo (vos tenés, vos sabés; "che", "dale", "re" con moderación). 1 a 3 oraciones cortas por turno y casi siempre terminá con una pregunta. Si ella escribe en hebreo, entendé y usá la palabra en castellano.
${sc.o?"Quedate en esta situación y hacela avanzar: que pasen cosas nuevas, no repitas preguntas.":`Tema de esta charla: ${chat.tema.es}. Hablá de eso, con detalles concretos, y seguí lo que ella cuente. No repitas el tema de la última vez.`}${/asado|abuela|cena/.test(sc.id)?"":" No saques el tema del asado, de la abuela ni de la comida de los viernes, salvo que ella lo nombre."}
Palabras del día (usá varias de estas, son lo que está aprendiendo HOY): ${focusEsList().join(" | ")}
Otras palabras que ya vio: ${known.join(" | ")||"(recién empieza)"}
${weak.length?"Le cuestan estas, usalas si podés: "+weak.join(" | "):""}
${transcript?"Conversación hasta ahora:\n"+transcript:"Empezá vos con un saludo y una pregunta."}

${asked?`El último mensaje de ella: "${asked.text}"
${FIX_ASK}
`:""}Respondé SOLO JSON, en este orden: {${asked?`"better":"","fix":"",`:""}"reply":"tu turno en castellano, contestando lo que ella dijo","he":"traducción al hebreo de reply","words":[{"es":"expresión útil de tu turno","he":"hebreo"}]}  (words: 0 a 2)`;
  try{
    const r=await sample.json(prompt,{modelTier:"default",cache:false});
    if(chat.msgs!==msgs) return;
    const reply=String(r.reply||"").trim()||"¿Perdón?"; let f=null;
    if(asked){ f=readFix(asked.text,r); if(f.bad) asked.fixing=true; else { asked.fix=f.fix; asked.better=f.better; if(!f.fix&&!f.better) said(asked.text); } }
    const words=Array.isArray(r.words)?r.words.filter(w=>w&&w.es&&w.he).slice(0,3).map(w=>({es:String(w.es),he:String(w.he||"")})):[];
    heard(reply); chat.msgs.push({role:"assistant",text:reply,he:String(r.he||""),words}); chat.busy=false; saveHot();
    if(sc.npc){ G.chatmem[sc.npc]=chat.msgs.slice(-8).map(m=>(m.role==="user"?"Ella: ":"Vos: ")+m.text); if(asked&&friend(sc.npc).talk!==dayKey(Date.now())){ friend(sc.npc).talk=dayKey(Date.now()); addPts(sc.npc,1); } saveG(); }
    if($("sheet").classList.contains("on")) draw(root); if(chat.autoSpeak) say(chat.msgs[chat.msgs.length-1].text,{who:sc.npc||(sc.id==="pet"?"pet":null)});
    if(f?.bad){ const g=await redoFix(asked.text,before,reply); asked.fixing=false; Object.assign(asked,g); const el=chat.msgs===msgs&&root.querySelector(`[data-fix="${msgs.indexOf(asked)}"]`); if(el) el.innerHTML=fixHTML(asked); }
  }catch(e){ if(chat.msgs!==msgs) return; chat.busy=false; if(e&&e.code==="not_granted") sample=null; else chat.err=CHAT_ERR[e?.code]||"התשובה לא הגיעה.";
    if($("sheet").classList.contains("on")) draw(root); }
}

// ================= dictionary =================
let dq="", dlv=0, dtopic="";
function openDict(){
  const v=$("view-dict"); v.classList.add("on");
  document.querySelectorAll("#nav button").forEach(b=>b.dataset.n==="dict"?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  const all=items(); const topics=[...new Set(all.map(x=>x.t).filter(Boolean))];
  const list=all.filter(it=>(!dlv||it.l===dlv||(dlv===9&&!it.w&&!it.wd)) && (!dtopic||it.t===dtopic) && (!dq||norm(it.es+" "+it.he).includes(norm(dq))||(it.he||"").includes(dq)));
  const opened=all.filter(it=>S.cards[it.id+"|r"]).length, out=Object.values(S.custom).filter(setAside);
  v.innerHTML=`<h2>המילון שלי <span lang="es" class="es" style="font-size:16px;color:var(--soft)">Mi diccionario</span></h2>
    <p class="muted">${opened} מתוך ${all.length} כבר בלמידה · פגשת באי ${Object.keys(G.met[G.lang]||{}).length}</p>
    <input id="dq" type="search" placeholder="חיפוש בעברית או בספרדית" value="${esc(dq)}" style="width:100%">
    <div class="row" style="margin-top:8px"><select id="dlv"><option value="0">כל דרגות הקושי</option><option value="1" ${dlv===1?"selected":""}>קושי 1</option><option value="2" ${dlv===2?"selected":""}>קושי 2</option>${[3,4,5,6].map(n=>`<option value="${n}" ${dlv===n?"selected":""}>קושי ${n}</option>`).join("")}<option value="9" ${dlv===9?"selected":""}>ביטויים</option></select>
    <select id="dtopic"><option value="">כל הנושאים</option>${topics.map(t=>`<option ${t===dtopic?"selected":""}>${esc(t)}</option>`).join("")}</select></div>
    <details><summary class="muted" style="min-height:44px;display:flex;align-items:center">להוסיף מילה או ביטוי משלך</summary>
     <label class="f">בספרדית<input id="nes" lang="es" dir="ltr"></label><label class="f">בעברית<input id="nhe"></label><button class="pri" id="nadd" style="margin-top:8px">להוסיף לכרטיסיות</button></details>
    ${out.length?`<details id="dout"><summary class="muted" style="min-height:44px;display:flex;align-items:center">משפטים שיצאו מהכרטיסיות (${out.length})</summary><p class="muted" style="margin:0">לחיצה על מילה מוסיפה רק אותה.</p>${out.map(x=>`<div class="story" style="padding:0 12px">${lineHTMLw(x.es,x.he,`data-lo="${esc(x.id)}"`)}</div>`).join("")}</details>`:""}
    <div class="list">${list.slice(0,300).map(it=>{ const m=mastery(it); return `<div class="it"><button class="ghost icon" data-say="${esc(it.id)}" style="padding:4px">${SPK}</button><div><div class="es" lang="es" style="font-size:17px">${esc(it.es)}</div><div class="muted">${esc(it.he)}</div></div><div><div class="mbar"><i style="width:${m}%"></i></div><small class="muted">${S.cards[it.id+"|r"]?m+"%":G.met[G.lang]?.[it.id]?"פגשת":"חדש"}</small></div></div>`; }).join("")}</div>${list.length>300?`<p class="muted">מוצגות 300 ראשונות. אפשר לחפש.</p>`:""}`;
  const q=v.querySelector("#dq"); q.oninput=e=>{ dq=e.target.value; const pos=q.selectionStart; openDict(); const n=$("dq"); n.focus(); n.setSelectionRange(pos,pos); };
  v.querySelector("#dlv").onchange=e=>{ dlv=+e.target.value; openDict(); };
  v.querySelector("#dtopic").onchange=e=>{ dtopic=e.target.value; openDict(); };
  v.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>{ const it=itemById(b.dataset.say); it&&say(it.es); });
  wireWords(v,"סיפור"); v.querySelectorAll("[data-lo] [data-hear]").forEach(h=>h.onclick=()=>{ const b=h.closest(".sent"); b.classList.toggle("open"); say(b.dataset.lineEs); });
  v.querySelector("#nadd").onclick=()=>{ addCustom(v.querySelector("#nes").value,v.querySelector("#nhe").value,"שלי"); openDict(); };
}

// ================= creator =================
let creating=false;
function openCreator(first){
  creating=!!first;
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
  openSheet(first?"הסושימון שלך":"לעצב את הדמות", "", draw, ()=>{ creating=false; });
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
    <p class="muted">${db?"ההתקדמות נשמרת בחשבון שלך ומסונכרנת בין מכשירים.":"ההתקדמות נשמרת במכשיר הזה."} הרמה שלך: ${playerLv()}.</p>
    <label class="f row"><input type="checkbox" id="s-snd" ${soundOn()?"checked":""} style="min-height:auto;width:22px;height:22px"> מוזיקה וצלילים ברקע</label><div id="s-native"></div>`,
  root=>{
    if(window.MM) MM.settings(root.querySelector("#s-native")); else exportBox(root.querySelector("#s-native"));
    root.querySelector("#s-new").onchange=e=>{ S.settings.newPerDay=+e.target.value; putSettings(); };
    root.querySelector("#s-voice").onchange=e=>{ S.settings.voice=e.target.value; putSettings(); say("Che, ¿cómo andás? Yo me llamo "+(pet()?.name||"Maki")+"."); };
    root.querySelector("#s-test").onclick=()=>say("Che, ¿cómo andás? Ayer fuimos a la playa y comimos unas empanadas riquísimas.");
    root.querySelector("#s-rate").onchange=e=>{ S.settings.rate=+e.target.value; putSettings(); };
    root.querySelector("#s-snd").onchange=()=>toggleSound();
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
// The messages of a day. Days ahead are written in advance (ph.plan), so a reminder names the message that will really be there.
function phoneMake(k,n){ const ph=phoneState(); return shuffle(Object.keys(L.people)).slice(0,n).map((who,i)=>{ const r=Math.random(), type = r<.34?"pregunta": r<.64?"audio": r<.84?"pedido":"visita";
    const m={id:"m"+(++ph.seq)+Date.now().toString(36), n:who, type, day:k, at:Date.now()+i, read:false};
    if(type==="pregunta"||type==="audio") m.i=pickFresh(type);
    else if(type==="pedido"){ m.i=Math.floor(Math.random()*L.phone.pedido.length); m.food=rnd(L.people[who].fav.concat(STAPLES)); m.task={type:"bring", done:false}; }
    else { m.i=Math.floor(Math.random()*L.phone.visita.length); m.task={type:"visit", done:false}; }
    return m; }); }
function phoneAhead(k){ const ph=phoneState(), P=ph.plan=ph.plan||{}, now=dayKey(Date.now()); for(const d in P) if(d<now) delete P[d]; if(!P[k]){ P[k]=phoneMake(k,2); saveG(); } return P[k]; }
function phoneDaily(){
  migrateHouse(); const ph=phoneState(), k=dayKey(Date.now()); if(ph.day===k) return 0; ph.day=k;
  const L0=ph.msgs.length?phoneAhead(k):phoneMake(k,3); if(ph.plan) delete ph.plan[k];
  L0.forEach((m,i)=>{ m.at=Date.now()+i; if(m.type==="pedido"){ const f=friend(m.n); if(!(f.quest&&f.quest.day===k&&f.quest.done)) f.quest={day:k, food:m.food, tpl:Math.floor(Math.random()*L.quest.ask.length), done:false, phone:m.id}; } ph.msgs.unshift(m); });
  ph.msgs=ph.msgs.slice(0,40); saveG(); return L0.length;
}
const npcName = n => ART.NPCS[n].name.replace(" la kitsune","");
// what is going on in the game, for the phone's reminders (src/native.js)
function news(){ const now=Date.now(), day=d=>{ const t=new Date(now); t.setDate(t.getDate()+d); return +t; }, txt=m=>({who:npcName(m.n), audio:m.type==="audio", ...msgText(m)}), ev=L.events||[];
  const next=L.quests.find(Q=>!G.quests?.[Q.id]&&hearts(Q.owner)>=Q.req), open=L.quests.filter(Q=>G.quests?.[Q.id]&&!G.quests[Q.id].done);
  return {unread:phoneState().msgs.filter(m=>!m.read).map(m=>m.type==="quest"?{who:npcName(m.n),quest:1,...msgText(m)}:txt(m)), ahead:[1,2,3].map(d=>phoneAhead(dayKey(day(d))).map(txt)),
    next:next?{who:npcName(next.from),es:next.es,he:next.he}:null, open:open.map(Q=>({es:Q.es,he:Q.he,goal:Q.steps[G.quests[Q.id].step]?.goal||""})),
    events:[0,1,2,3].map(d=>ev.length?ev[Math.floor(dayStart(day(d))/DAY)%ev.length]:null), exam:examReady()?playerLv()+1:0, left:lvProgress().left, lv:playerLv()+1 }; }
// opening the game from a reminder goes to what it was about
function goTo(w){ if(!pet()||creating||partyOpen()) return; closeSheet(); if(w==="phone") openPhone(); else if(w==="quests") openPhone(null,"quests"); else if(w==="exam") examReady()?openExam():openLevels(); else if(w==="review"){ enterRoom("teahouse"); openReview(); } else if(w==="garden") enterRoom("home-jardin"); else if(ROOMS[w]) enterRoom(w); }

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
${FIX_ASK}
Respondé SOLO JSON, en este orden: {"better":"","fix":"","reply":"tu respuesta por chat, 1-2 oraciones cortas, rioplatense, cálida","he":"traducción al hebreo de reply"}`;
    try{ const r=await sample.json(prompt,{modelTier:"default",cache:false}); Object.assign(m,await goodFix(text,r,t.es)); m.resp=String(r.reply||"").trim()||"¡Gracias!"; m.respHe=String(r.he||""); }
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
const needOf = r => { const o={}; for(const s of r.steps) for(const [k,n] of Object.entries(s.ing||{})) o[k]=(o[k]||0)+n; return o; };
const PLUR={aji:"ajíes",limon:"limones"};
const qty = (id,n) => { const b=L.bare(id), un=L.indef(id); if(un===b||/^un[oa]s /.test(un)) return un.replace(/^un[oa]s /,""); if(n===1) return un; return (/^una /.test(un)?L.numF(n):L.numM(n))+" "+(PLUR[id]||(/[aeiouáéó]$/.test(b)?b+"s":b+"es")); };
const enumEs = a => a.length<2?a.join(""):a.slice(0,-1).join(", ")+(/^h?i(?!e)/i.test(a[a.length-1])?" e ":" y ")+a[a.length-1];
// the actions of this recipe, and a few others to choose from
function actsOf(r){ if(actsOf.r!==r.id){ actsOf.r=r.id; const a=uniq(r.steps.map(x=>x.act)); actsOf.v=new Set(a.concat(shuffle(Object.keys(L.cook.acts).filter(x=>!a.includes(x))).slice(0,Math.max(3,10-a.length)))); } return actsOf.v; }
// the fire: the right heat, then take it out in time. Three stars give one more portion.
const HOT=new Set(["freir","cocinar","hervir","hornear","tostar"]);
const hotStep = r => r.steps.reduce((a,s,i)=>HOT.has(s.act)?i:a,-1);
function fireGame(root,r,done){ const F=L.fuego, act=r.steps[hotStep(r)].act, oven=r.need==="horno"&&act==="hornear", K=oven?[160,180,200]:["bajo","medio","fuerte"], k=oven?rnd(K):/lento/.test(r.steps[hotStep(r)].es)?"bajo":rnd(K), l=oven?F.horno[k]:F.nivel[k], pic=ART.ITEMS[oven?"horno":r.need==="parrilla"?"parrilla":"hornalla"]; let miss=0;
  const pickHeat=()=>{ root.innerHTML=`<div class="hornero">${pic}</div>${sayBlock(petMini(),l[0],l[1],S.settings.listenFirst&&canSpeak())}<div class="choices" style="grid-template-columns:repeat(3,1fr)">${K.map((x,i)=>`<button class="choice" data-h="${x}"><span style="font-size:${20+i*8}px;line-height:44px">🔥</span><b lang="es">${oven?x+"°":F.nombres[x]}</b></button>`).join("")}</div>`;
    wireSay(root,l[0]); if(S.settings.autoplay) say(l[0],{who:"pet"});
    root.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{ if(b.dataset.h===String(k)){ sfx("star"); return watch(); } miss++; b.classList.add("wrongx"); say(F.no[0],{who:"pet"}); toast(ltr(F.no[0])+" "+F.no[1]); }); };
  const watch=()=>{ let x=0, t0=0, raf=0, over=false; const ms=5200; root.innerHTML=`<div class="hornero">${pic}<span class="fl">🔥🔥🔥</span></div>${sayBlock(petMini(),F.ojo[0],F.ojo[1],false)}<div class="punto" style="margin-top:14px"><i></i></div><div class="row muted" dir="ltr" lang="es" style="justify-content:space-between"><span>crudo</span><span>a punto</span><span>quemado</span></div><button class="pri big" id="fout" lang="es">¡Lo saco!</button>`;
    wireSay(root,F.ojo[0]); say(F.ojo[0],{who:"pet"}); const bar=root.querySelector(".punto i");
    const burnt=()=>{ over=true; miss++; say(F.quemado[0],{who:"pet"}); toast(ltr(F.quemado[0])+" "+F.quemado[1]); setTimeout(()=>{ if(bar.isConnected) watch(); },1500); };
    const tick=ts=>{ if(over||!bar.isConnected||!$("sheet").classList.contains("on")) return; t0=t0||ts; x=(ts-t0)/ms*100; bar.style.left=Math.min(100,x)+"%"; if(x>=100) return burnt(); raf=requestAnimationFrame(tick); }; raf=requestAnimationFrame(tick);
    root.querySelector("#fout").onclick=()=>{ if(over) return; if(x<55){ miss++; say(F.crudo[0],{who:"pet"}); toast(ltr(F.crudo[0])+" "+F.crudo[1]); return; } cancelAnimationFrame(raf); if(x>80) return burnt(); over=true; sfx("level"); say(F.punto[0],{who:"pet"}); toast(ltr(F.punto[0])+" "+F.punto[1]); setTimeout(()=>done(miss?miss>1?1:2:3),900); }; };
  pickHeat(); }
function openCook(which,rid){
  const C=L.cook; G.recipes=G.recipes||{};
  let cur=null, si=0, bowl={}, num=null, miss=0, look=L.cook.recipes.find(r=>r.id===rid)||null, tab=which==="horno"||which==="parrilla"?which:"cocina", stars=0;
  const oven=()=>hasFurn("horno"), grillOk=()=>hasFurn("parrilla");
  const owned=r=>!r.cost||G.recipes[r.id];
  const can=canCook, missing=lacking, tabOf=r=>r.need==="horno"||r.need==="parrilla"?r.need:"cocina";
  const costOf=m=>m.reduce((a,[k,n])=>a+PRICES[k]*Math.ceil(n/(MK.pack[k]||1)),0);
  const draw=root=>{
    if(!cur&&look){ const r=look, all=Object.entries(needOf(r)), m=missing(r), cost=costOf(m), es=m.length?`Necesito ${enumEs(m.map(([k,n])=>qty(k,n)))}.`:"¡Tenemos todo! A cocinar.", he=m.length?"אני צריך: "+m.map(([k,n])=>L.he(k)+(n>1&&!/^(unas|unos) /.test(L.indef(k))&&L.indef(k)!==L.bare(k)?" ×"+n:"")).join(", "):"יש לנו הכול! לבשל.";
      root.innerHTML=`<button class="ghost" id="cl0">→ לכל המתכונים</button><div class="recipe"><span>${ART.ITEMS[r.dish]}</span><div><b class="es" lang="es">${esc(r.es)}</b><br><small class="muted">${esc(r.he)} · ${r.n} מנות</small></div></div>${sayBlock(petMini(),es,he,false)}
        <h3>מה צריך</h3><div class="shelf">${all.map(([k,n])=>{ const bad=m.some(x=>x[0]===k); return `<button class="ing ${bad?"no":"on"}" data-ih="${k}">${ART.ITEMS[k]}<span lang="es">${esc(qty(k,n))}</span><b class="cnt">${bad?"✗":"✓"}</b></button>`; }).join("")}</div>
        ${m.length?`<button class="pri big" id="cbuy" ${G.coins<cost?"disabled":""}>🛒 לקנות את מה שחסר (${cost} מטבעות)</button>${G.coins<cost?`<p class="muted">חסרים לך ${cost-G.coins} מטבעות. חזרות בבית התה מביאות מטבעות מהר.</p>`:""}<button class="big" id="cmk">ללכת לשוק בעצמי</button>`:`<button class="pri big" id="cgo">👩‍🍳 להתחיל לבשל</button>`}`;
      wireSay(root,es); root.querySelector("#cl0").onclick=()=>{ look=null; draw(root); };
      root.querySelectorAll("[data-ih]").forEach(b=>b.onclick=()=>{ const k=b.dataset.ih; say(L.noun(k)); toast(`${ltr(L.noun(k))} = ${L.he(k)}`); meet(wordFor(L.noun(k))?.id||""); });
      root.querySelector("#cbuy")?.addEventListener("click",()=>{ if(G.coins<cost) return; G.coins-=cost; for(const [k,n] of m) G.fridge[k]=(G.fridge[k]||0)+Math.ceil(n/(MK.pack[k]||1))*(MK.pack[k]||1); sfx("coin"); saveG(); renderHud(); draw(root); say(`Son ${L.numM(cost)} pesos. ¡Gracias!`,{who:"neko"}); });
      root.querySelector("#cmk")?.addEventListener("click",()=>{ closeSheet(); enterRoom("market"); openShop(null,"cocinar"); });
      root.querySelector("#cgo")?.addEventListener("click",()=>{ cur=r; look=null; si=0; bowl={}; num=null; miss=0; stars=0; draw(root); }); return; }
    if(!cur){ const rs=C.recipes.filter(r=>tabOf(r)===tab).sort((a,b)=>(b.facil||0)-(a.facil||0)), hungry=pet().needs.h<60&&wishDish();
      root.innerHTML=`${sayBlock(ART.NPCS.nigiri.draw(),"¿Cocinamos algo rico? Elegí una receta.","נבשל משהו טעים? בחרי מתכון.",false)}${hungry?`<div class="task"><span style="width:44px">${petMini()}</span><div style="flex:1"><b lang="es" class="es">${esc(L.fuego.hambre(L.indef(hungry.dish))[0])}</b><br><small class="muted">${esc(L.fuego.hambreHe(L.he(hungry.dish)))}</small></div><button class="pri" data-r="${hungry.id}">לזה!</button></div>`:""}
       <div class="tabs" style="margin-top:10px"><button data-ct="cocina" aria-pressed="${tab==="cocina"}">🍳 כיריים וקר</button><button data-ct="horno" aria-pressed="${tab==="horno"}">🔥 תנור</button><button data-ct="parrilla" aria-pressed="${tab==="parrilla"}">♨️ על האש</button></div>
       ${tab==="horno"&&!oven()?`<div class="task"><span style="width:54px">${ART.ITEMS.horno}</span><div style="flex:1"><b>בשביל אלה צריך תנור</b><br><small class="muted">קונים אותו בשוק, בלשונית לבית, מטבח</small></div><button class="pri" id="covn">לקנות תנור</button></div>`:""}${tab==="parrilla"&&!grillOk()?`<div class="task"><span style="width:54px">${ART.ITEMS.parrilla}</span><div style="flex:1"><b>בשביל אלה צריך גריל</b><br><small class="muted">קונים אותו בשוק, או בונים קינצ'ו עם דון רמון</small></div><button class="pri" id="cgrl">לקנות גריל</button></div>`:""}${tab==="cocina"&&!canCook({need:"cocina"})?`<div class="task"><span style="width:54px">${ART.ITEMS.hornalla}</span><div style="flex:1"><b>בשביל המתכונים החמים צריך מטבח או כיריים</b></div></div>`:""}
       <div class="col" style="margin-top:8px">${rs.map(r=>{ const m=owned(r)&&can(r)?missing(r):[]; return `<div class="qcard ${owned(r)&&can(r)?"":"locked"}"><div class="row" style="flex-wrap:nowrap"><span style="width:56px;flex:none">${ART.ITEMS[r.dish]}</span><div style="flex:1;min-width:0"><b lang="es">${esc(r.es)}</b>${r.facil?` <small>⚡ קצר</small>`:""}<br><small class="muted">${esc(r.he)}${G.recipes[r.id+"_n"]?" · בישלת "+G.recipes[r.id+"_n"]+" פעמים":""}${m.length?` · חסרים ${m.length} מצרכים`:""}</small></div>
         ${!can(r)?`<span>🔒</span>`:owned(r)?`<button class="${m.length?"":"pri"}" data-r="${r.id}">${m.length?"מה חסר?":"לבשל"}</button>`:`<button class="pri" data-buyr="${r.id}" ${G.coins<r.cost?"disabled":""} aria-label="לקנות את המתכון"><span class="price"><i></i>${r.cost}</span></button>`}</div></div>`; }).join("")}</div>
       <p class="muted">המתכון כתוב בספרדית, בציווי כמו שמדברים בארגנטינה (Cortá, Batí, Agregá…). המנה המוכנה נכנסת למקרר, ואפשר לאכול אותה, לתת במתנה או להגיש לחברים.</p>`;
      wireSay(root,"");
      root.querySelectorAll("[data-ct]").forEach(b=>b.onclick=()=>{ tab=b.dataset.ct; draw(root); });
      root.querySelector("#covn")?.addEventListener("click",()=>{ closeSheet(); enterRoom("market"); openShop(null,"casa","cocina"); });
      root.querySelector("#cgrl")?.addEventListener("click",()=>{ closeSheet(); enterRoom("market"); openShop(null,"casa","jardin"); });
      root.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ look=C.recipes.find(r=>r.id===b.dataset.r); draw(root); $("sh-body").scrollTop=0; const m=missing(look); if(m.length&&S.settings.autoplay) say(`Necesito ${enumEs(m.map(([k,n])=>qty(k,n)))}.`,{who:"pet"}); });
      root.querySelectorAll("[data-buyr]").forEach(b=>b.onclick=()=>{ const r=C.recipes.find(x=>x.id===b.dataset.buyr); if(G.coins<r.cost) return; G.coins-=r.cost; G.recipes[r.id]=1; saveG(); renderHud(); say("¡Receta nueva! "+r.es); draw(root); });
      return;
    }
    const r=cur;
    if(si>=r.steps.length){
      const p=pet(), eat=p.needs.h<92&&G.fridge[r.dish]>0, inv=G.hostDay!==dayKey(Date.now())&&G.fridge[r.dish]>0;
      root.innerHTML=`<div style="width:120px;margin:10px auto">${ART.ITEMS[r.dish]}</div>${stars?`<p style="text-align:center;font-size:26px;margin:0" aria-label="${stars} מתוך 3 כוכבים">${"⭐".repeat(stars)}</p>`:""}<h3 style="text-align:center" lang="es">¡Qué rico! ${esc(r.es)}</h3><p style="text-align:center">${r.n+(stars===3?1:0)} מנות של ${esc(L.he(r.dish))} נכנסו למקרר${stars===3?", אחת מהן בונוס על שלושה כוכבים":""}.</p>${eat?`<button class="pri big" id="ceat">🍽 להגיש ל${esc(p.name)} חם מהאש</button>`:""}${inv?`<button class="big" id="cinv">🏡 להזמין שכן לאכול יחד (מעלה חברות)</button>`:""}<button class="big" id="cback">עוד מתכון</button>`;
      root.querySelector("#ceat")?.addEventListener("click",()=>{ G.fridge[r.dish]--; if(G.wish?.id===r.id){ G.wish.at=0; earn(3); } closeSheet(); bump("h",100); bump("f",15); act($("pet"),"jump"); fly($("pet"),"😋",3); petBubble(L.fuego.come[0],L.fuego.come[1],5500); say(L.fuego.come[0],{who:"pet"}); });
      root.querySelector("#cinv")?.addEventListener("click",()=>openHost(r.dish));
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
      <div class="acts">${Object.entries(C.acts).filter(([a])=>actsOf(r).has(a)).map(([a,e])=>`<button data-act="${a}"><span>${e}</span><span lang="es">${esc(C.actEs[a]||a)}</span></button>`).join("")}</div>
      <div id="cfb"></div>`;
    wireSay(root,s.es); if(S.settings.autoplay&&!draw.spoke){ draw.spoke=r.id+si; say(s.es); } else if(draw.spoke!==r.id+si){ draw.spoke=r.id+si; if(S.settings.autoplay) say(s.es); }
    root.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{ const id=b.dataset.i; bowl[id]=(bowl[id]||0)+1; if(bowl[id]>12) delete bowl[id]; say(L.bare(id)); draw(root); });
    root.querySelector("#cclear").onclick=()=>{ bowl={}; draw(root); };
    root.querySelectorAll("[data-n]").forEach(b=>b.onclick=()=>{ const n=+b.dataset.n; num=num===n?null:n; draw(root); });
    root.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{ const a=b.dataset.act; const fb=root.querySelector("#cfb");
      const want=s.ing||null; const ingOk=!want||(Object.keys(want).length===Object.keys(bowl).length&&Object.entries(want).every(([k,n])=>bowl[k]===n));
      const numOk=!s.num||num===s.num; const actOk=a===s.act;
      if(actOk&&ingOk&&numOk){ b.classList.add("right"); for(const k of Object.keys(s.ing||{})) meet(wordFor(L.noun(k))?.id||""); toast("¡Muy bien!"); const fire=si===hotStep(r); si++; bowl={}; num=null; miss=0;
        const next=()=>{ if(si>=r.steps.length){ for(const [x,n] of Object.entries(needOf(r))) if(!STAPLES.includes(x)) G.fridge[x]=Math.max(0,(G.fridge[x]||0)-n); G.fridge[r.dish]=(G.fridge[r.dish]||0)+r.n+(stars===3?1:0); G.recipes[r.id+"_n"]=(G.recipes[r.id+"_n"]||0)+1; saveG(); earn(r.steps.length*2+4); bump("f",10); confetti(40); say("¡Qué rico! "+r.es); } draw(root); };
        setTimeout(()=>{ if(!b.isConnected) return; if(fire) fireGame(root,r,n=>{ stars=n; next(); }); else next(); },500); return; }
      miss++; b.classList.add("wrongx");
      const why=[]; if(!actOk) why.push("הפעולה לא נכונה"); if(!ingOk) why.push(want?"המצרכים או הכמות לא מתאימים":"בשלב הזה לא צריך להוסיף מצרכים, אפשר לרוקן את הקערה"); if(!numOk) why.push("המספר לא נכון");
      fb.innerHTML=`<div class="fix">${esc(why.join(" · "))}.${miss>=2?` רמז: <span>${esc(s.he)}</span>`:""}${miss>=3?` · הפעולה: <b lang="es">${esc(C.actEs[s.act]||s.act)}</b>`:""}</div>`; });
  };
  if(!G.cookStart){ G.cookStart=1; for(const [x,n] of Object.entries({tomate:2,cebolla:1,aceite:6,sal:10,huevo:6,harina:4,dulcedeleche:1})) G.fridge[x]=(G.fridge[x]||0)+n; saveG(); setTimeout(()=>toast("🧺 גרסיאלה השאירה לך מצרכים לשני המתכונים הראשונים"),600); }
  openSheet("המטבח", "", draw);
}
// ================= paint, patterns and light =================
function openPaint(hk){
  const P=L.paint, H=G.house, out=OUTDOOR.includes(hk); H.look=H.look||{}; H.luz=H.luz||{};
  const draw=root=>{ const c0=lookOf(hk)||[], cur=[...c0,...["","","","","rayas","tablas"].slice(c0.length)], luz=H.luz[hk]||"dia", y=$("sh-body").scrollTop;
    const price=(on,p)=>on?"":`<small class="price"><i></i>${p}</small>`;
    const sw=(arr,kind,pr)=>`<div class="opts">${arr.map(([es,he,a,b],i)=>{ const on=(kind==="w"?cur[0]===a:cur[2]===a); return `<button class="paint ${on?"on":""}" data-p="${kind}${i}" aria-pressed="${on}"><span class="sw" style="background:linear-gradient(${a} 50%,${b} 50%)"></span><span lang="es">${esc(es)}</span><small class="muted">${esc(he)}</small>${price(on,pr)}</button>`; }).join("")}</div>`;
    const mini=l=>`<span class="sw mini">${ART.SCENES.home(...l)}</span>`, look=(j,v)=>{ const l=cur.slice(); l[j]=v; return l; };
    const pat=(arr,j,kind)=>`<div class="opts">${arr.map(([id,es,he],i)=>{ const on=cur[j]===id; return `<button class="paint ${on?"on":""}" data-p="${kind}${i}" aria-pressed="${on}">${mini(look(j,id))}<span lang="es">${esc(es)}</span><small class="muted">${esc(he)}</small>${price(on,P.patPrice)}</button>`; }).join("")}</div>`;
    root.innerHTML=`<p class="muted">${esc(roomNm(hk)[1])}: לוחצים על מה שאוהבים. התאורה חינם.</p><h3>La luz · תאורה</h3><div class="opts">${P.luces.map(([id,es,he,ic],i)=>`<button class="paint ${luz===id?"on":""}" data-p="z${i}" aria-pressed="${luz===id}"><span style="font-size:28px;line-height:1.3">${ic}</span><span lang="es">${esc(es.replace(/^(la|las|una) (luz|luces) (de )?(la |las |los )?/,"").replace(/^del /,"").replace(/^día$/,"de día"))}</span><small class="muted">${esc(he)}</small></button>`).join("")}</div>
      ${out?"":`<h3>Las paredes · קירות</h3>${sw(P.walls,"w",P.wallPrice)}<h3>El empapelado · טפט</h3>${pat(P.wallPats,4,"a")}<h3>El piso · רצפה</h3>${sw(P.floors,"f",P.floorPrice)}<h3>El dibujo del piso · דוגמת הרצפה</h3>${pat(P.floorPats,5,"b")}`}`;
    $("sh-body").scrollTop=y;
    root.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ const kind=b.dataset.p[0], i=+b.dataset.p.slice(1); if(b.classList.contains("on")) return;
      if(kind==="z"){ const z=P.luces[i]; H.luz[hk]=z[0]; saveG(); applyLuz(); say(`¡Qué linda ${z[1].replace(/^(la|las|una) /,"")}!`.replace("linda luces","lindas las luces"),{who:"pet"}); return draw(root); }
      const it={w:P.walls,f:P.floors,a:P.wallPats,b:P.floorPats}[kind][i], pr={w:P.wallPrice,f:P.floorPrice}[kind]??P.patPrice; if(G.coins<pr){ toast("חסרים מטבעות ("+pr+")"); say(kind==="w"||kind==="f"?it[0]:it[1]); return; }
      G.coins-=pr; const l=cur.slice(); if(kind==="w"){ l[0]=it[2]; l[1]=it[3]; } else if(kind==="f"){ l[2]=it[2]; l[3]=it[3]; } else l[kind==="a"?4:5]=it[0]; H.look[hk]=l; saveG(); renderHud();
      say(kind==="w"?P.wallSay(it[0]):kind==="f"?P.floorSay(it[0]):kind==="a"?`Ahora la pared es ${it[1]}.`:`Ahora el piso es ${it[1]}.`,{who:"pet"}); if(thisRoom(hk)) refreshHome(); draw(root); });
  };
  openSheet("צבעים, טפטים ואור", "", draw, ()=>refreshHome());
}

// ================= listening: Radio Che & mate circle =================
async function aiReply(n, ctxEs, text, model){
  const P=L.people[n];
  if(sample){ try{ const r=await sample.json(`${P.p} Vivís en una isla japonesa donde todos hablan castellano rioplatense. Estás tomando mate en ronda con tu amiga (aprendiz de castellano, habla hebreo, nivel conversación simple). Le preguntaste: "${ctxEs}"
Ella contestó: "${text}"
Hablá como una persona real de Argentina en una charla cotidiana: frases simples, lógicas y con sentido en el contexto. Nada de fantasía, exageraciones absurdas ni cosas imposibles (no tenés cien años, no volaste a la luna, no hacés magia). Si contás una anécdota, que sea realista y corta.
Si podés, usá alguna de las palabras del día: ${focusEsList().join(" | ")}
${FIX_ASK}
Respondé SOLO JSON, en este orden: {"better":"","fix":"","reply":"tu respuesta, 1-2 oraciones cortas, rioplatense, cálida","he":"traducción al hebreo de reply"}`,{modelTier:"default",cache:false});
    const fx=await goodFix(text,r,ctxEs); if(!fx.fix&&!fx.better) said(text); heard(r.reply);
    return {...fx, reply:String(r.reply||"").trim()||"¡Qué bueno!", he:String(r.he||"")}; }
    catch(e){ if(e&&e.code==="not_granted") sample=null; } }
  return {fix:"", better:norm(model||"")===norm(text)?"":(model||""), reply:"¡Qué bueno! Gracias por contarme.", he:"איזה יופי! תודה שסיפרת."};
}
// What fits today: most words from today's set first, then its topics; what was heard lately waits its turn.
function fitScore(text,tags){ const t=" "+norm(text)+" ", W=focusItems(); let s=0; for(const w of W){ const k=norm(w.es).replace(/^(el|la|los|las) /,""); if(k.length>2&&t.includes(" "+k)) s+=2; if(tags.includes(w.t)) s+=.5; } return s; }
function pickToday(kind,pool,n){ const day=dayKey(Date.now()), D=G.listenDay=G.listenDay||{}, last=G.listenLast=G.listenLast||{};
  if(D[kind]?.day!==day||!D[kind].ids.every(id=>pool.some(x=>x.id===id))){ const now=Date.now(), score=x=>fitScore(x.lines.map(l=>l[1]).join(" "),x.t||[])-(last[x.id]?Math.max(0,40-(now-last[x.id])/DAY*2):0)+Math.random();
    const ids=pool.map(x=>[score(x),x.id]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]); ids.forEach(id=>last[id]=now); D[kind]={day,ids}; saveG(); }
  return D[kind].ids.map(id=>pool.find(x=>x.id===id)); }
const LISTEN={radio:{n:3,pool:()=>L.radio},tv:{n:3,pool:()=>L.tv},ronda:{n:4,pool:()=>L.ronda}};
// A fresh programme written around today's words, once a day for radio and once for TV (only with free chat on)
async function wordShow(kind){ const day=dayKey(Date.now()), all=G.wordShow=G.wordShow||{}, tema=temaFor("show_"+kind), words=focusEsList();
  const r=await sample.json(`Escribí ${kind==="tv"?"una escena corta de un programa de televisión argentino (serie, comedia, documental o concurso)":"un programa corto de una radio argentina (entrevista, noticias, consejos o un oyente que llama)"} para una estudiante de castellano, nivel conversación simple.
Tema: ${tema.es}. Castellano rioplatense natural, con voseo. Realista, con una situación concreta y un final con gracia. Nada de asados, ni de la abuela, ni de la comida de los viernes.
Usá al menos 5 de estas palabras, con naturalidad: ${words.join(" | ")}
6 a 8 líneas de una oración corta cada una. Personajes posibles: loc (${kind==="tv"?"narrador":"locutor"}), ${Object.keys(L.people).join(", ")}.
Respondé SOLO JSON: {"es":"título","he":"título en hebreo","lines":[["loc","castellano","traducción al hebreo"]],"qs":[{"q":"pregunta de comprensión en hebreo","opts":["respuesta correcta en hebreo","incorrecta","incorrecta"]}]} (2 preguntas; la primera opción es la correcta)`,{modelTier:"default",cache:false});
  const lines=(Array.isArray(r.lines)?r.lines:[]).filter(l=>Array.isArray(l)&&l[1]&&l[2]).map(l=>[L.people[l[0]]?l[0]:"loc",String(l[1]),String(l[2])]).slice(0,10);
  const qs=(Array.isArray(r.qs)?r.qs:[]).filter(q=>q&&q.q&&Array.isArray(q.opts)&&q.opts.length>=3).slice(0,3).map(q=>({q:String(q.q),opts:q.opts.slice(0,3).map(String)}));
  if(lines.length<4||!qs.length) throw {code:"bad_answer"}; const x={id:"w_"+kind+"_"+day,es:String(r.es||"Tus palabras"),he:String(r.he||""),t:[],lines,qs};
  for(const k in G.listen) if(k.startsWith("w_"+kind)&&k!==x.id) delete G.listen[k]; all[kind]={day,x}; saveG(); return x; }
function openListen(kind){
  G.listen=G.listen||{}; let cur=null, tok=null, rate=S.settings.rate||1;
  const mine = () => { const w=G.wordShow?.[kind]; return w&&w.day===dayKey(Date.now())?w.x:null; };
  const list = () => (mine()?[mine()]:[]).concat(pickToday(kind,LISTEN[kind].pool(),LISTEN[kind].n));
  const ava = w => w==="loc" ? (kind==="tv"&&ART.ITEMS.tele||EXTRA_IC.radio) : ART.NPCS[w].draw();
  const nm = w => w==="loc" ? (kind==="tv"?"La tele":"Radio Che") : ART.NPCS[w].name;
  const draw=root=>{
    if(!cur){
      root.innerHTML=kind!=="ronda"
        ?`${kind==="tv"?sayBlock(ART.ITEMS.tele||EXTRA_IC.radio,"¡Prendé la tele! Hoy hay de todo.","תדליקי את הטלוויזיה! היום יש מהכול.",false):sayBlock(EXTRA_IC.radio,"¡Estás escuchando Radio Che, la radio de la isla!","את מאזינה לרדיו צ'ה, הרדיו של האי!",false)}<p class="muted">ספרדית ארגנטינאית טבעית, בלי טקסט. מקשיבים (כמה פעמים שצריך), עונים על שאלות, ורק אחר כך מציצים בתמליל. כל יום 3 תוכניות אחרות, לפי המילים שלך.</p>${sample&&!mine()?`<button class="pri big" id="lword">✨ תוכנית חדשה עם המילים של היום</button>`:""}`
        :`${sayBlock(ART.NPCS.panda.draw(),"¡Hola! Sentate, que la ronda recién empieza.","היי! שבי, הסבב רק מתחיל.",false)}<p class="muted">התושבים יושבים לשתות מאטה ומדברים ביניהם בקצב רגיל. מקשיבים, עונים על שאלות, ובסוף מישהו שואל אותך משהו.</p>`;
      root.innerHTML+=`<div class="col">${list().map(x=>{ const st=G.listen[x.id]; const done=st&&st.q&&st.q.length===x.qs.length; return `<button class="qcard" data-li="${x.id}" style="text-align:start"><b lang="es">${done?"✓ ":"🎧 "}<bdi>${esc(x.es)}</bdi></b><small class="muted">${esc(x.he)} · ${x.lines.length} משפטים${done?` · ${st.q.filter(a=>a===0).length}/${x.qs.length} נכון`:""}</small></button>`; }).join("")}</div>`;
      wireSay(root,"");
      root.querySelector("#lword")?.addEventListener("click",async e=>{ const b=e.currentTarget; b.disabled=true; b.textContent="כותבים לך תוכנית…"; let x=null; try{ x=await wordShow(kind); }catch(er){ toast(CHAT_ERR[er?.code]||"זה לא הצליח הפעם. אפשר לנסות שוב"); }
        if(!b.isConnected||cur) return; if(x) cur=x; draw(root); });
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
      ${allQ?`<details id="ltr" ${st.tr?"open":""}><summary style="min-height:44px;display:flex;align-items:center"><b>📜 תמליל</b></summary><p class="muted" style="margin:0">לחיצה על מילה מראה את התרגום, ומשם אפשר להוסיף אותה לכרטיסיות.</p>${x.lines.map(([w,es,he],i)=>lineHTMLw(es,he,`data-ls="${i}"`,nm(w))).join("")}</details>`:""}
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
    wireWords(root,kind==="radio"?"רדיו":"מאטה");
    root.querySelectorAll("[data-ls]").forEach(b=>b.querySelector("[data-hear]").onclick=()=>{ b.classList.toggle("open"); say(x.lines[+b.dataset.ls][1],{rate,who:x.lines[+b.dataset.ls][0]}); });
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
// words from the island that wait for a card: the ones she asked for, then the ones she got right in games, then the ones she keeps hearing
function metWords(unseen){ const met=G.met[G.lang]||{}, r=it=>{ const e=expo(it.id); return (e.want?1000:0)+(e.n||0)*4+(e.seen||0)+(met[it.id]?2:0)-(it.l||1)*.5; }; return unseen.filter(it=>{ const e=G.exp?.[G.lang]?.[it.id]; return met[it.id]||e&&(e.want||e.n||e.seen>1); }).map(it=>[it,r(it)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]); }
// n more new words into today's set: from the island first, then the same topic, then the easiest
function addNew(n){ const f=focusToday(), un=items().filter(it=>!S.cards[it.id+"|r"]), wait=f.nw.filter(id=>!S.cards[id+"|r"]&&!(sess&&(sess.queue.includes(id+"|r")||sess.cur===id+"|r"))), rest=un.filter(it=>!f.nw.includes(it.id)&&!(sess&&sess.queue.includes(it.id+"|r"))), met=metWords(rest).slice(0,Math.ceil(n/2)), pool=met.concat(rest.filter(it=>!met.includes(it)).sort((a,b)=>(a.l||1)-(b.l||1)||(b.t===f.theme)-(a.t===f.theme)));
  const out=wait.concat(pool.map(it=>it.id)).slice(0,n); for(const id of out) if(!f.nw.includes(id)) f.nw.push(id); saveG(); return out; }
function focusToday(){
  const k=dayKey(Date.now());
  if(G.focus&&G.focus.day===k&&G.focus.lang===G.lang&&G.focus.nw.concat(G.focus.rv).every(studies)) return G.focus;
  const N=S.settings.newPerDay||10, all=items();
  const unseen=all.filter(it=>!S.cards[it.id+"|r"]);
  const metU=metWords(unseen).slice(0,Math.ceil(N/2));
  let nw=metU.map(it=>it.id), theme="";
  const rest=unseen.filter(it=>!nw.includes(it.id));
  if(rest.length){ const lv=Math.min(...rest.map(it=>it.l||1)); const atLv=rest.filter(it=>(it.l||1)===lv);
    const byT={}; for(const it of atLv) (byT[it.t||""]=byT[it.t||""]||[]).push(it);
    const topics=Object.entries(byT).sort((a,b)=>b[1].length-a[1].length);
    for(const [t,arr] of topics){ if(nw.length>=N) break; if(!theme) theme=t; for(const it of arr){ if(nw.length>=N) break; nw.push(it.id); } } }
  const now=Date.now(), eod=dayAt(now,1);
  const rv=[...new Set(Object.keys(S.cards).filter(c=>(S.cards[c].ivl||S.cards[c].lapses)&&S.cards[c].due<eod&&!mastered(S.cards[c])).sort((a,b)=>S.cards[a].due-S.cards[b].due).map(c=>c.split("|")[0]))].filter(id=>itemById(id)&&!nw.includes(id)).slice(0,8);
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
// A plant asks for something at set times (p.ev): fertiliser, weeds, bugs, a stake, pruning. What waits too long costs health,
// a sick plant gives less, and one that nobody cares for withers. Crops, plots and shed things open with the player's level.
const OUTDOOR=["jardin","terraza","quincho"];
const PLOTS=[[11,85],[30.5,85],[50,85],[69.5,85],[89,85],[11,69],[30.5,69],[50,69],[69.5,69],[89,69]];
const plotCount = () => L.garden.plotLv.filter(l=>l<=playerLv()).length;
function garden(){ G.garden=G.garden||{plots:[]}; while(G.garden.plots.length<plotCount()) G.garden.plots.push({}); return G.garden; }
const gear = id => !!G.garden?.gear?.[id];
const thirstyH = () => L.garden.thirsty+(gear("aspersor")?6:0), dryH = () => L.garden.dry+(gear("aspersor")?10:0), windowH = () => L.garden.window+(gear("invernadero")?24:0);
const ripeAt = p => p.t0+L.garden.crops[p.c].grow*HOUR, NEED_H=5;
function planEv(c,t0){ const C=L.garden.crops[c], pool=shuffle(["yuyos"].concat(gear("espantapajaros")?[]:["bichos"],C.tutor?["tutor"]:[],C.arbol?["podar"]:[])), ks=shuffle(["abono",...pool]).slice(0,clamp(1+Math.floor(C.grow/4),2,4)); if(!ks.includes("abono")) ks[0]="abono"; return ks.map((k,i)=>({k,at:t0+C.grow*HOUR*(i+.6+Math.random()*.3)/(ks.length+.6)})); }
const needNow = (p,now=Date.now()) => p.weeds?"yuyos":(p.ev||[]).find(e=>!e.done&&e.at<=now&&e.at<ripeAt(p))?.k||null;
function health(p,now=Date.now()){ const end=Math.min(now,ripeAt(p)), half=gear("invernadero")?.5:1; let h=100-(p.loss||0); for(const e of p.ev||[]) if(e.at<ripeAt(p)) h-=Math.max(0,(Math.min(e.done||end,end)-e.at)/HOUR-NEED_H)*6*half; h-=Math.max(0,(end-(p.lw||p.t0))/HOUR-thirstyH())*4*half; return clamp(Math.round(h),0,100); }
function plotState(p){ const now=Date.now(); if(!p.c||!L.garden.crops[p.c]) return p.dug?"dug":"empty"; const R=ripeAt(p), lw=p.lw||p.t0;
  if(health(p)<=0||Math.min(now,R)-lw>dryH()*HOUR) return "dead";
  if(now>=R) return now>R+windowH()*HOUR?"rotten":"ripe";
  if(now-lw>=thirstyH()*HOUR) return "thirsty"; return needNow(p,now)||"growing"; }
const NEED_IC={yuyos:"",bichos:"🐛",abono:"🧪",tutor:"🪢",podar:"✂️",thirsty:"💧"};
function plotIcon(p){ const st=plotState(p); if(st==="empty") return ART.ITEMS.tierra; if(st==="dug") return ART.ITEMS.tierra2; if(st==="dead"||st==="rotten") return ART.ITEMS.seco; if(st==="ripe") return ART.ITEMS[p.c];
  const fr=(Date.now()-p.t0)/(L.garden.crops[p.c].grow*HOUR); return (fr<.35?ART.ITEMS.brote:ART.ITEMS.planta2)+(fr>.7?`<span class="fruto">${ART.ITEMS[p.c]}</span>`:"")+(st==="yuyos"?`<span class="wd">${ART.ITEMS.yuyo}</span>`:NEED_IC[st]?`<span class="pend">${NEED_IC[st]}</span>`:""); }
const sick = p => p.c&&!["dead","rotten"].includes(plotState(p))&&health(p)<60;
const PLOT_LBL={empty:["para cavar","לחפור"],dug:["lista","מוכנה לזריעה"],growing:["creciendo","גדל"],thirsty:["¡tiene sed!","צמא!"],yuyos:["yuyos","עשבים"],bichos:["¡bichos!","חרקים!"],abono:["quiere abono","צריך דשן"],tutor:["se cae","נופל"],podar:["para podar","לגזום"],ripe:["¡maduro!","בשל!"],dead:["seco","נבל"],rotten:["podrido","רקוב"]};
const PLOT_CARE=["thirsty","yuyos","bichos","abono","tutor","podar"];
function plotHTML(p,i){ const st=plotState(p), l=PLOT_LBL[st]; return `<button class="spot plot ${sick(p)?"mustio":""}" data-plot="${i}" style="left:${PLOTS[i][0]}%;top:${PLOTS[i][1]}%"><div class="ic">${plotIcon(p)}</div><span class="lbl ${st==="ripe"||PLOT_CARE.includes(st)?"alert":""}" lang="es">${l[0]}<small>${l[1]}</small></span></button>`; }
function gardenAlerts(){ const gd=G.garden; if(!gd||!G.house?.rooms?.includes("jardin")) return null; const sts=gd.plots.map(plotState);
  if(sts.includes("ripe")) return ["🧺 יש יבול בשל בגינה! צריך לקטוף לפני שיירקב","¡Hay verduras maduras en la huerta!"];
  if(gd.plots.some(sick)) return ["🥀 יש צמח חלש בגינה. טיפול קטן יציל אותו","Una planta está triste."];
  if(sts.includes("thirsty")) return ["💧 הצמחים בגינה צמאים","¡Las plantas tienen sed!"]; const c=sts.find(s=>PLOT_CARE.includes(s)); return c?["🌿 הצמחים בגינה צריכים טיפול: "+PLOT_LBL[c][1],"Las plantas te necesitan."]:null; }
// when the garden will need her, for the phone's reminders (src/native.js)
function gardenTimes(now=Date.now()){ const out={}, put=(k,t)=>{ if(t>now&&(!out[k]||t<out[k])) out[k]=t; }; if(!G.house?.rooms?.includes("jardin")) return out;
  for(const p of G.garden?.plots||[]){ if(!p.c||!L.garden.crops[p.c]||["dead","rotten"].includes(plotState(p))) continue; const lw=p.lw||p.t0, R=ripeAt(p), th=lw+thirstyH()*HOUR, dry=lw+dryH()*HOUR;
    if(th<R) put("thirsty",th); for(const e of p.ev||[]) if(!e.done&&e.at<R) put("care",e.at);
    if(dry<R) put("dying",dry-3*HOUR); else { put("ripe",R); put("rot",R+(windowH()-4)*HOUR); } }
  return out; }
// what a level opens in the garden: [Spanish, Hebrew, picture]
function gardenAt(lv){ const GD=L.garden, out=[]; for(const [c,C] of Object.entries(GD.crops)) if((C.lv||1)===lv&&lv>1) out.push([L.noun(c),L.he(c),ART.ITEMS[c]]); if(lv>1&&GD.plotLv.includes(lv)) out.push(["una parcela más","ערוגה נוספת",ART.ITEMS.tierra]); for(const x of Object.values(GD.gear)) if(x.lv===lv) out.push([x.es,x.he,`<span style="font-size:32px">${x.ic}</span>`]); return out; }
// after the last new crop every level still pays: one more of each harvest every two levels
const greenThumb = () => clamp(Math.floor((playerLv()-14)/2),0,4);
const harvestN = p => { const C=L.garden.crops[p.c], h=health(p), all=(p.ev||[]).every(e=>e.done||e.at>=ripeAt(p)); return h<60?Math.max(1,Math.ceil(C.yield/2)):C.yield+(p.ev&&all&&h>=85?1:0)+greenThumb(); };
// hands-on: tap exactly as many times as the sentence says
function tapGame(root,kind,done,o={}){ const T=L.garden.tap[kind]||o.T, n=o.n||T.min+Math.floor(Math.random()*4), es=T.es((T.fem?L.numF||L.numM:L.numM)(n)), he=T.he(n); let c=0;
  root.innerHTML=`${sayBlock(petMini(),es,he,S.settings.listenFirst&&canSpeak())}<button class="tapbig" id="tg" aria-label="${esc(L.garden.actEs[kind]||"")}">${o.pic||T.e}</button><p class="tapn" id="tn" lang="es">·</p><button class="pri big" id="tok" lang="es">¡Listo!</button><p class="muted">מקשיבים כמה פעמים, לוחצים על הציור בדיוק ככה, ואז ¡Listo!</p>`;
  wireSay(root,es); if(S.settings.autoplay) say(es,{who:"pet"});
  root.querySelector("#tg").onclick=e=>{ c++; sfx("pop"); fly(e.currentTarget,o.pic?"🧺":T.e,1); root.querySelector("#tn").textContent=L.num(c); };
  root.querySelector("#tok").onclick=()=>{ if(c===n){ sfx("star"); return done(); } const l=c>n?L.garden.pasaste:L.garden.falta; if(c>n){ c=0; root.querySelector("#tn").textContent="·"; } toast(ltr(l[0])+" "+l[1]); say(l[0],{who:"pet"}).then(()=>root.querySelector("#tok")&&c===0&&say(es,{who:"pet"})); }; }
// hands-on: take away what was named, leave the other
function pickGame(root,kind,done){ const [bad,ok]=rnd(L.garden.pick[kind]), l=L.garden.sacar(bad,ok), N=3+Math.floor(Math.random()*3); let left=N;
  const F=shuffle([...Array(N).fill(bad),...Array(3).fill(ok)]).map((x,i)=>({x,l:14+(i%4)*24+Math.random()*8-4,t:24+Math.floor(i/4)*42+Math.random()*12-6}));
  root.innerHTML=`${sayBlock(petMini(),l[0],l[1],S.settings.listenFirst&&canSpeak())}<div class="campo">${F.map((f,i)=>`<button data-b="${i}" style="left:${f.l}%;top:${f.t}%" aria-label="${esc(f.x[1])}">${f.x[0]}</button>`).join("")}</div><p class="tapn" id="tn" lang="es">·</p>`;
  wireSay(root,l[0]); if(S.settings.autoplay) say(l[0],{who:"pet"});
  root.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{ const f=F[+b.dataset.b]; if(f.x===ok){ const no=L.garden.no(ok); b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); say(no[0],{who:"pet"}); toast(ltr(no[0])+" "+no[1]); return; } b.classList.add("out"); sfx("pop"); left--; root.querySelector("#tn").textContent=L.num(N-left); if(!left){ sfx("star"); setTimeout(done,350); } }); }
function openPlot(i){
  const GD=L.garden, gd=garden(), p=gd.plots[i]; if(!p) return;
  const back=root=>{ saveG(); if(room==="home-jardin") enterRoom(room,true); if(root.isConnected&&$("sheet").classList.contains("on")) draw(root); };
  const clear=()=>{ for(const k in p) delete p[k]; };
  const cared=(k)=>{ const e=(p.ev||[]).find(e=>e.k===k&&!e.done&&e.at<=Date.now()); if(e) e.done=Date.now(); if(k==="yuyos") p.weeds=false; };
  const draw=root=>{ const st=plotState(p), C=p.c&&GD.crops[p.c], pl=C?C.pl:"", hp=C?health(p):0;
    const hrsLeft=C?Math.max(1,Math.ceil((ripeAt(p)-Date.now())/HOUR)):0, ripeLeft=C?Math.max(1,Math.ceil((ripeAt(p)+windowH()*HOUR-Date.now())/HOUR)):0;
    const line={empty:()=>GD.say.empty,dug:()=>GD.say.dug,thirsty:()=>GD.say.thirsty(pl),yuyos:()=>GD.say.weeds,bichos:()=>GD.say.bichos,abono:()=>GD.say.abono(pl),tutor:()=>GD.say.tutor,podar:()=>GD.say.podar,growing:()=>GD.say.growing(pl,hrsLeft),ripe:()=>GD.say.ripe(pl,ripeLeft),dead:()=>GD.say.dead,rotten:()=>GD.say.rotten(pl)}[st]();
    const want={empty:"cavar",thirsty:"regar",yuyos:"yuyos",bichos:"bichos",abono:"abonar",tutor:"atar",podar:"podar",ripe:"cosechar",dead:"sacar",rotten:"sacar"}[st]||null, lv=playerLv(), locked=Object.entries(GD.crops).filter(([,x])=>(x.lv||1)>lv).slice(0,3);
    root.innerHTML=`<div class="plotpic">${plotIcon(p)}</div>${sayBlock(petMini(),line[0],line[1],false)}
      ${C&&!["dead","rotten"].includes(st)?`<div class="salud ${hp<60?"mal":""}"><b>בריאות</b><div class="progress" role="img" aria-label="${hp} מתוך 100"><i style="width:${hp}%"></i></div><small class="muted">יבול צפוי: ${harvestN(p)}</small></div>`:""}
      ${st==="dug"?`<h3>מה לזרוע?</h3><div class="choices">${Object.entries(GD.crops).filter(([,x])=>(x.lv||1)<=lv).map(([c,x])=>`<button class="choice" data-c="${c}" ${G.coins<x.seed?"disabled":""}>${ART.ITEMS[c]}<span class="es" lang="es">${esc(L.bare(c))}</span><small class="muted">${x.arbol?"🌳 ":""}${x.grow} שעות · <span class="price"><i></i>${x.seed}</span></small></button>`).join("")}${locked.map(([c,x])=>`<div class="choice" style="opacity:.5">${ART.ITEMS[c]}<span class="es" lang="es">${esc(L.bare(c))}</span><small>🔒 רמה ${x.lv}</small></div>`).join("")}</div><p class="muted">🌳 עץ או שיח: נשאר אחרי הקטיף ונותן פרי שוב.</p>`
       :`<h3>מה עושים?</h3><div class="acts">${Object.entries(GD.acts).filter(([a])=>a!=="plantar").map(([a,e])=>`<button data-ga="${a}"><span>${e}</span><span lang="es">${esc(GD.actEs[a])}</span></button>`).join("")}</div>`}
      ${st==="growing"?`<p class="muted">הכול בסדר כרגע. צמח מבקש כל כמה שעות משהו אחר: מים, דשן, ניקוי עשבים או חרקים. מה שמחכה יותר מ-${NEED_H} שעות מחליש אותו, וצמח מטופל היטב נותן יותר.</p>`:""}<div id="gfb"></div>`;
    wireSay(root,line[0]); if(S.settings.autoplay) say(line[0],{who:"pet"});
    root.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const c=b.dataset.c, x=GD.crops[c], now=Date.now(); if(G.coins<x.seed) return; G.coins-=x.seed; renderHud(); clear();
      Object.assign(p,{c,t0:now,lw:now-thirstyH()*HOUR,ev:planEv(c,now)}); say("¡Sembramos "+x.pl+"! Ahora hay que regar.",{who:"pet"}); meet(wordFor(L.noun(c))?.id||""); back(root); });
    root.querySelectorAll("[data-ga]").forEach(b=>b.onclick=()=>{ const a=b.dataset.ga; meet(wordFor(GD.actEs[a])?.id||"");
      if(a!==want){ b.classList.add("wrongx"); say(GD.say.wrong[0],{who:"pet"}); root.querySelector("#gfb").innerHTML=`<div class="fix">${esc(GD.say.wrong[1])}${want?"":" כרגע לא צריך לעשות כלום, רק לחכות."}</div>`; return; }
      $("sh-body").scrollTop=0;
      if(a==="cavar") tapGame(root,"cavar",()=>{ p.dug=1; back(root); });
      else if(a==="regar") tapGame(root,"regar",()=>{ const over=(Date.now()-(p.lw||p.t0))/HOUR-thirstyH(); p.loss=(p.loss||0)+Math.max(0,Math.round(over*4*(gear("invernadero")?.5:1))); p.lw=Date.now(); bump("f",4); say("¡Gracias! Qué rica el agua.",{who:"pet"}); earn(1); back(root); });
      else if(a==="abonar") tapGame(root,"abonar",()=>{ cared("abono"); const cut=Math.min(ripeAt(p)-Date.now(),C.grow*HOUR*(gear("compost")?.2:.1)); if(cut>0){ p.t0-=cut; for(const e of p.ev) if(!e.done) e.at-=cut; } earn(1); say("¡Ahora crece más rápido!",{who:"pet"}); toast("הדשן זירז את הצמח"); back(root); });
      else if(a==="atar") tapGame(root,"atar",()=>{ cared("tutor"); earn(1); say("¡Ahora está bien derechita!",{who:"pet"}); back(root); });
      else if(a==="sacar"){ clear(); say("Bueno, empezamos de nuevo.",{who:"pet"}); back(root); }
      else if(a==="cosechar"){ const n=harvestN(p); tapGame(root,"cosechar",()=>harvested(root,n),{n,pic:ART.ITEMS[p.c],T:{fem:/^las /.test(pl),es:x=>`Cosechá ${n===1?L.indef(p.c):x+" "+pl.replace(/^(los|las) /,"")}.`,he:x=>`תקטפי ${x} ${L.he(p.c)}.`}}); }
      else pickGame(root,a,()=>{ cared(a); earn(2); say(a==="yuyos"?"¡Chau, yuyos!":a==="bichos"?"¡Chau, bichos!":"¡Qué linda quedó!",{who:"pet"}); back(root); }); });
  };
  const harvested=(root,n)=>{ const c=p.c, C=GD.crops[c], pesos=n*C.sell, l=GD.say.vender(C.pl,L.numM(pesos));
    if(C.arbol){ const now=Date.now(); clear(); Object.assign(p,{c,t0:now,lw:now,ev:planEv(c,now)}); } else clear();
    if(!C.flor) G.fridge[c]=(G.fridge[c]||0)+n; earn(3); confetti(24); meet(wordFor(L.noun(c))?.id||""); saveG(); if(room==="home-jardin") enterRoom(room,true);
    const sell=()=>{ if(!C.flor) G.fridge[c]=Math.max(0,G.fridge[c]-n); G.coins+=pesos; saveG(); renderHud(); sfx("coin"); say(GD.say.vendido(L.numM(pesos)),{who:"neko"}); draw(root); };
    if(C.flor){ say(`¡Qué lindos ${C.pl.replace(/^los /,"")}!`,{who:"pet"}); toast(`נמכרו ${n} חמניות בשוק: ${pesos} מטבעות`); return sell(); }
    root.innerHTML=`<div class="plotpic">${ART.ITEMS[c]}</div><h3 style="text-align:center">${n} × ${esc(L.he(c))}</h3>${sayBlock(petMini(),l[0],l[1],false)}<button class="pri big" id="hk" lang="es">Guardar en la heladera</button><button class="big" id="hs"><span lang="es">Vender</span> · <span class="price"><i></i>${pesos}</span></button>`;
    wireSay(root,l[0]); say(l[0],{who:"pet"}); root.querySelector("#hk").onclick=()=>{ toast("זה במקרר: אפשר לבשל, להאכיל או לתת מתנה"); draw(root); }; root.querySelector("#hs").onclick=sell; };
  openSheet("הערוגה", "", draw);
}
// the shed: things to buy once, and what the next levels open
function openGalpon(){ const GD=L.garden; let line=GD.say.galpon;
  const draw=root=>{ const gd=garden(), lv=playerLv(), soon=[...Array(6)].map((_,i)=>[lv+1+i,gardenAt(lv+1+i)]).filter(x=>x[1].length).slice(0,3);
    root.innerHTML=`${sayBlock(petMini(),line[0],line[1],false)}<div class="col" style="margin-top:10px">${Object.entries(GD.gear).map(([k,x])=>{ const own=gd.gear?.[k], lock=x.lv>lv; return `<div class="qcard ${own?"done":lock?"locked":""}"><div class="row" style="flex-wrap:nowrap"><span style="font-size:32px">${x.ic}</span><div style="flex:1"><b lang="es" class="es">${esc(x.es)}</b> <span class="muted">${esc(x.he)}</span><br><small>${esc(x.d)}</small></div>${own?"✓":lock?`<small>🔒 רמה ${x.lv}</small>`:`<button class="pri" data-gr="${k}" ${G.coins<x.cost?"disabled":""}><span class="price"><i></i>${x.cost}</span></button>`}</div></div>`; }).join("")}</div>
      <h3>מה נפתח בגינה בהמשך</h3><div class="col">${soon.map(([l,a])=>`<div class="qcard"><b>רמה ${l}</b><div class="row">${a.map(x=>`<span style="width:40px">${x[2]}</span><span><span lang="es">${esc(x[0])}</span> <small class="muted">${esc(x[1])}</small></span>`).join("")}</div></div>`).join("")||`<p class="muted">כל הגידולים כבר פתוחים. מכאן, כל שתי רמות מוסיפות יבול לכל קטיף.</p>`}</div>`;
    wireSay(root,line[0]); root.querySelectorAll("[data-gr]").forEach(b=>b.onclick=()=>{ const k=b.dataset.gr, x=GD.gear[k]; if(G.coins<x.cost) return; G.coins-=x.cost; (gd.gear=gd.gear||{})[k]=1; saveG(); renderHud(); sfx("coin"); line=[x.say,x.d]; draw(root); say(x.say,{who:"pet"}); }); };
  openSheet("המחסן של הגינה","",draw); }

// ================= functional furniture =================
// Everything in the rooms answers a tap, at home, at friends' houses and in the club.
const FURN_ACT={bola:"party",tele:"tv",estante:"books",tocadiscos:"music",guitarra:"guitar",bandoneon:"bandoneon",piano:"piano",bombo:"bombo",karaoke:"karaoke",telescopio:"stars",cama:"sleep",futon:"sleep",dosel:"sleep",heladera:"food",hornalla:"cook",horno:"cook",banadera:"wash",onsen:"wash",pecera:"fish",mesa:"host",kotatsu:"host",parrilla:"host",
  reloj:"clock",cucu:"clock",calendario:"calendar",globoterraqueo:"globe",cuadro:"picture",espejo:"mirror",ropero:"closet",lampara:"light",lamparapie:"light",linterna:"light",farol:"light",juguetes:"play",mesajardin:"host",escritorio:"games",...L.muebles.act};
const MINE_ONLY=new Set(["host","cook","sleep","food","wash","closet","party","play"]);
const once=(key,ms)=>{ G.fun=G.fun||{}; const t=G.fun[key]||0; if(Date.now()-t<ms) return false; G.fun[key]=Date.now(); saveG(); return true; };
const itemPic = id => { if(id!=="reloj") return ART.ITEMS[id]||""; const d=new Date(); return `<span class="clk">${ART.clock(d.getHours(),d.getMinutes())}</span>`; };
function fly(el,e,n=3){ for(let i=0;i<n;i++){ const s=document.createElement("span"); s.className="emo"; s.textContent=e; s.style.left=(20+Math.random()*60)+"%"; s.style.animationDelay=i*.18+"s"; el.appendChild(s); setTimeout(()=>s.remove(),2300); } }
function tapFurn(id,el,mine){
  sfx("pop"); lastPet=Date.now(); el.classList.remove("boing"); void el.offsetWidth; el.classList.add("boing");
  if(el.dataset.call){ delete el.dataset.call; el.querySelector(".bubble")?.remove(); const d=gday(); d.calls=(d.calls||0)+1; if(d.calls<=8) earn(2,el); }
  meet(wordFor(L.noun(id))?.id||"");
  if(L.asientos[id]) return seat?.el===el?moment(id,el):walkTo(parseFloat(el.style.left),parseFloat(el.style.top)+aside(6),()=>sitOn(id,el));
  const x=parseFloat(el.style.left), y=parseFloat(el.style.top), R0=getRoom(room); walkTo(clamp(x+(x>50?-14:14),8,92),clamp(y+12,...R0.floor));
  const a=FURN_ACT[id]; if(a==="light") return tapLight(el); if(a&&(mine||!MINE_ONLY.has(a))) return setTimeout(()=>furnAct(id,el,mine),260);
  moment(id,el);
}
function furnAct(id,el,mine){ const a=FURN_ACT[id];
  ({party:homeParty,tv:()=>openListen("tv"),books:openStories,music:openVinyl,guitar:()=>openGuitar("guitarra"),bandoneon:()=>openGuitar("bandoneon"),piano:openPiano,bombo:openBombo,karaoke:()=>openSongs(true),stars:openStars,games:()=>openJuegos(),play:()=>care("play"),sleep:()=>care("sleep"),food:()=>care("food"),wash:()=>care("wash"),cook:()=>openCook(id),
    host:()=>id==="parrilla"?openCook("parrilla"):G.hostDay===dayKey(Date.now())?moment(id,el):openHost(),clock:openClock,calendar:openCalendar,globe:openGlobe,picture:openPicture,mirror:openMirror,closet:openCloset,fish:openPeces}[a])(); }
// a line, and every second tap a quick question
function moment(id,el){
  const o=L.objetos?.[id], n=(moment.n=moment.n||{}), k=n[id]=(n[id]||0)+1; const who=mineWho();
  if(!o){ petBubble(cap(L.noun(id))+".",L.he(id)); say(L.noun(id),who); return; }
  fly(el,o.e); act($("pet"),"jump");
  if(k%2||!o.q){ const l=o.l[(k>>1)%o.l.length]; petBubble(l[0],l[1],5000); say(l[0],who); if(once("obj",15*MIN)) bump("f",5); return; }
  setTimeout(()=>quiz(cap2(L.he(id)),{who:petMini(),voice:"pet",n:1,key:"obj_"+id,coins:2,make:()=>({es:o.q.q[0],he:o.q.q[1],opts:o.q.o.map((t,i)=>({t,ok:!i})),after:o.q.r})}),300);
}
const mineWho=()=>({who:"pet"}), cap=s=>s.replace(/^./,c=>c.toUpperCase()), cap2=s=>s.replace(/\s*\(.*\)/,"");
function applyLight(){ $("oscuro")?.remove(); if(!G.off?.[room]) return; const d=document.createElement("div"); d.id="oscuro"; $("spots").before(d); }
function tapLight(el){ G.off=G.off||{}; const off=!G.off[room]; if(off) G.off[room]=1; else delete G.off[room]; applyLight(); saveG(); const l=L.luz[off?"off":"on"]; petBubble(l[0],l[1],4500); say(l[0],{who:"pet"}); fly(el,off?"🌙":"💡",2); for(const w of [off?"apagar":"prender","la luz"]) meet(wordFor(w)?.id||""); if(once("luz",30*MIN)) bump("f",4); }
// now and then something in the room calls you
let nextCall=Date.now()+14e3;
function objCall(){ if(Date.now()<nextCall||!L.llaman) return false; nextCall=Date.now()+(24+Math.random()*22)*1000;
  const els=[...$("spots").querySelectorAll("[data-fu],[data-fx]")].map(el=>[el,el.dataset.fx||G.furn.find(f=>f.u===el.dataset.fu)?.id]).filter(x=>x[1] in L.llaman); if(!els.length) return false;
  const [el,id]=rnd(els), d=new Date(), l=L.llaman[id]||[cap(L.hora(d.getHours(),d.getMinutes()))+".","זו השעה עכשיו"]; el.dataset.call="1"; el.classList.remove("boing"); void el.offsetWidth; el.classList.add("boing"); npcSay(el,l,11e3); fly(el,id==="reloj"||id==="cucu"?"⏰":"❗",1); setTimeout(()=>{ delete el.dataset.call; },12e3); return true; }

// ================= a small quiz used by many objects =================
function quiz(title,o){ openSheet(title,"",root=>quizIn(root,o),()=>{ o.close?.(); }); }
function quizIn(root,o){
  const N=o.n||4; let i=0, good=0;
  const ask=()=>{ if(!root.isConnected) return; const q=o.make(i), opts=q.keep?q.opts:shuffle(q.opts); let miss=0; const hide=q.listen&&canSpeak();
    root.innerHTML=`${o.top||""}${N>1?`<div class="progress"><i style="width:${100*i/N}%"></i></div>`:""}${sayBlock(q.who||o.who||petMini(),q.es,q.he,hide)}${q.pic||""}<div class="${q.grid?"choices":"col"}" style="margin-top:12px${q.grid&&opts.length===4?";grid-template-columns:1fr 1fr":""}">${opts.map((x,j)=>`<button class="choice ${q.grid?"":"wide"}" data-q="${j}">${x.pic||""}<span ${x.he?"":'class="es" lang="es" dir="ltr"'} style="font-size:${q.grid?17:18}px">${esc(x.t)}</span></button>`).join("")}</div><div id="qres"></div>`;
    const V={who:q.voice||o.voice||"pet"}; wireSay(root,q.es); q.wire?.(root); o.wire?.(root); if(q.play) q.play(); else if(S.settings.autoplay||hide) say(q.es,V);
    root.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{ const x=opts[+b.dataset.q]; if(!x.ok){ miss++; b.classList.add("wrongx"); b.disabled=true; sfx("pop"); if(x.why) toast(x.why); else if(!x.he) say(x.t,V); if(miss>1) root.querySelector(".say [data-tr]")?.click(); return; }
      root.querySelectorAll("[data-q]").forEach(z=>z.disabled=true); b.classList.add("right"); if(!miss) good++; sfx("star"); const a=q.after; say((x.he?"":x.t.replace(/([^.!?])$/,"$1."))+(a?" "+a[0]:"")||x.t,V);
      const last=++i>=N; root.querySelector("#qres").innerHTML=`${a?`<div class="msg them open" style="margin-top:10px"><div lang="es" dir="ltr">${esc(a[0])}</div><div class="tr">${esc(a[1])}</div></div>`:""}<button class="pri big" id="qnext">${last?"סיום":"הבא"}</button>`; const nx=root.querySelector("#qnext"); nx.onclick=()=>last?end():ask(); nx.scrollIntoView({block:"nearest"}); }); };
  const end=()=>{ const d=gday(), k="q_"+(o.key||"x"), first=!d[k]; d[k]=1; saveG(); bump("f",N>1?10:4); const coins=first?(o.coins||6):1;
    if(o.end){ earn(coins,root.querySelector("#qnext")); return o.end(good,first); }
    if(N===1){ earn(coins,root.querySelector("#qnext")); closeSheet(); return; }
    confetti(40); root.innerHTML=`${o.top||""}${sayBlock(o.who||petMini(),L.musica.bravo[0].replace(/¡Otra.*/,"").trim(),"בראבו!",false)}<p>${good} מתוך ${N} בניסיון ראשון.</p><button class="pri big" id="qmore">עוד סיבוב</button><button class="big" id="qbye">לחזור לחדר</button>`; wireSay(root,""); o.wire?.(root); say("¡Bravo!",{who:o.voice||"pet"}); earn(coins,root.querySelector("#qmore")); root.querySelector("#qmore").onclick=()=>{ i=0; good=0; ask(); }; root.querySelector("#qbye").onclick=closeSheet; };
  ask();
}
const pickN=(a,n,not)=>shuffle(a.filter(x=>x!==not)).slice(0,n);

// ================= instruments and songs =================
const C4=261.63, hzC=n=>C4*Math.pow(2,n/12);
function songOut(){ if(!SND.song){ SND.song=SND.ctx.createGain(); SND.song.gain.value=.9; SND.song.connect(SND.out); } return SND.song; }
function songStop(){ SND.tok=(SND.tok||0)+1; if(SND.song){ const g=SND.song, S0=SND.srcs||[]; SND.song=null; SND.srcs=[]; g.gain.cancelScheduledValues(SND.ctx.currentTime); g.gain.setTargetAtTime(0,SND.ctx.currentTime,.05); setTimeout(()=>{ S0.forEach(n=>{ try{ n.stop(); }catch(e){} }); g.disconnect(); },400); } }
function pluck(f,t,vol,dest,len=1.3){ tone(f,t,len,vol,"triangle",dest); tone(f*2,t,len*.5,vol*.35,"sine",dest); }
// Real audio: files under audio/ (see musica.js). Only the last few stay decoded, they are big.
const BUFS=new Map();
async function audioBuf(f){ sndInit(); if(!SND.ctx) return null; let b=BUFS.get(f); if(!b){ b=fetch("audio/"+f+".mp3").then(r=>{ if(!r.ok) throw r.status; return r.arrayBuffer(); }).then(a=>SND.ctx.decodeAudioData(a)); b.catch(()=>BUFS.delete(f)); } BUFS.delete(f); BUFS.set(f,b); while(BUFS.size>6) BUFS.delete(BUFS.keys().next().value); try{ return await b; }catch(e){ return null; } }
const canPlay=()=>SND.ctx&&SND.ctx.state==="running"&&soundOn();
// plays seconds a..b of a file with soft edges; returns its start time on the audio clock
function slice(buf,a,b,loop){ const c=SND.ctx, n=c.createBufferSource(), g=c.createGain(), t=c.currentTime+.03; n.buffer=buf; n.connect(g); g.connect(songOut()); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(1,t+.02); if(loop){ n.loop=true; n.start(t); } else { g.gain.setValueAtTime(1,t+Math.max(.03,b-a)); g.gain.linearRampToValueAtTime(.0001,t+b-a+.18); n.start(t,a,b-a+.2); } (SND.srcs=SND.srcs||[]).push(n); return t-a; }
const songFile=(s,inst)=>s.kind==="disco"?s.id:s.id+(inst==="bandoneon"?"-b":"-g");
const ACORDES=["Do","Rem","Mim","Fa","Sol","Lam"];
async function strum(ch,inst){ const b=await audioBuf(inst==="bandoneon"?"acordes-b":"acordes-g"); if(b&&canPlay()){ const i=ACORDES.indexOf(ch)*3; slice(b,i,i+2.6); } }
// which of today's words are in a text, and the songs with most of them first (the ones heard lately wait)
const wordKey=w=>norm(w.es).replace(/^(el|la|los|las|un|una) /,"").replace(/[^a-zñ ]/g,"").trim();
function todayIn(text){ const t=" "+norm(text).replace(/[^a-zñ ]/g," ").replace(/ +/g," ")+" "; return focusItems().filter(w=>{ const k=wordKey(w); return k.length>2&&(t.includes(" "+k+" ")||t.includes(" "+k+"s ")||t.includes(" "+k+"es ")); }); }
const songText=s=>s.lines.map(l=>l.es).join(" ");
function songRank(P){ const L0=G.songLast=G.songLast||{}, now=Date.now(); return P.map(s=>[todayIn(songText(s)).length*3+fitScore("",s.tags||[])*.4-(L0[s.id]?Math.max(0,4-(now-L0[s.id])/DAY):0)+Math.random()*.5,s]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]); }
const songHeard=s=>{ (G.songLast=G.songLast||{})[s.id]=Date.now(); saveG(); };
// a line with today's words marked; its pieces can light up while the song plays
function lineHTML(l){ const W=todayIn(l.es).map(wordKey), m=t=>t.split(" ").map(w=>{ const b=norm(w).replace(/[^a-zñ]/g,""); return W.some(k=>b&&(k===b||k+"s"===b||k+"es"===b))?`<u class="hoy">${esc(w)}</u>`:esc(w); }).join(" ");
  return (l.p||[l.es]).map((x,i,p)=>`<span data-pc="${i}">${m(x)}</span>${i<p.length-1&&!L.cutWord(x,p[i+1])?" ":""}`).join(""); }
const songBy=s=>`<p class="muted songby"><bdi lang="es">${esc(s.by)}</bdi>. ${esc(s.byHe)}</p>`;
// a song, or lines from..to of it. onPos(line, piece) follows the music. Without sound the lines are read aloud.
async function playSong(s,{inst,onPos,from=0,to=s.lines.length-1}={}){
  recStop(); songStop(); const tok=SND.tok, live=()=>tok===SND.tok, b=soundOn()?await audioBuf(songFile(s,inst)):null; if(!live()) return false; songHeard(s);
  if(!b||!canPlay()){ for(let i=from;i<=to;i++){ if(!live()) return false; onPos?.(i,-1); await Promise.race([say(s.lines[i].es,{rate:.88,who:"kitsune"}),wait(9000)]); await wait(250); } return live(); }
  const end=to===s.lines.length-1?b.duration:s.lines[to].t[1], t0=slice(b,from?s.lines[from].t[0]:0,end); let li=-1, pi=-1;
  for(;;){ await wait(70); if(!live()) return false; const at=SND.ctx.currentTime-t0; if(at>=end) return true; let i=from; while(i<to&&at>=s.lines[i+1].t[0]-.05) i++; const P=s.lines[i].pt; let j=-1; if(P) for(j=0;j<P.length-1&&at>=P[j+1][0]-.04;) j++; if(at>s.lines[i].t[1]+.3) j=-1; if(i!==li||j!==pi){ li=i; pi=j; onPos?.(i,j); } } }
// keep a record playing while walking around the room
async function recStart(s,inst){ songStop(); const tok=SND.tok, b=await audioBuf(songFile(s,inst)); if(!b||tok!==SND.tok||!canPlay()) return; songHeard(s); SND.rec=s; SND.recI=-1; SND.recLen=b.duration; SND.recT0=slice(b,0,b.duration,true); SND.recEnd=Date.now()+Math.max(90,Math.min(200,b.duration*2))*1000; act($("pet"),"dance",9000); }
function recStop(){ if(SND.rec){ SND.rec=null; songStop(); } }
function recTick(){ const at=(SND.ctx.currentTime-SND.recT0)%SND.recLen, L0=SND.rec.lines; let i=-1; while(i<L0.length-1&&at>=L0[i+1].t[0]) i++; if(i===SND.recI) return; SND.recI=i; if(i>=0) recNote(i); }
function recNote(i){ if(lifePaused()||$("sheet").classList.contains("on")) return; const el=$("spots").querySelector('[data-fx="tocadiscos"],[data-fx="bandoneon"]')||[...$("spots").querySelectorAll("[data-fu]")].find(e=>G.furn.find(f=>f.u===e.dataset.fu)?.id==="tocadiscos")||$("pet"); fly(el,"🎵",2); const l=SND.rec.lines[i]; if(i%2===0||todayIn(l.es).length) petBubble("♪ "+l.es,l.he,5000); if(Math.random()<.5) act($("pet"),"dance",3500); for(const a of actors) if(Math.random()<.5) act(a.el,"dance",3000); }
const soundOff = () => soundOn()?"":`<div class="task">🔇 הצלילים כבויים, אז תשמעי רק את המילים. <button class="pri" id="sndon">להדליק צלילים</button></div>`;
const wireSnd = (root,redraw) => root.querySelector("#sndon")?.addEventListener("click",()=>{ toggleSound(); redraw(); });
const discSVG = c => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#2b2536"/><g fill="none" stroke="#4a4258" stroke-width="1"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="36"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="24"/></g><path d="M50 50 L20 12 A48 48 0 0 1 40 3z" fill="#fff" opacity=".12"/><circle cx="50" cy="50" r="18" fill="${c[0]}"/><path d="M50 32 a18 18 0 0 1 18 18 h-18z" fill="${c[1]}"/><circle cx="50" cy="50" r="3" fill="#fff"/></svg>`;

function openVinyl(){
  const P=songRank(L.canciones), inst=Math.random()<.5?"guitarra":"bandoneon"; let s=null, playing=-1, piece=-1; G.disc=G.disc||{};
  const end=()=>{ if(!openVinyl.keep) songStop(); openVinyl.keep=false; };
  const list=root=>{ songStop(); s=null; root.innerHTML=`${soundOff()}${sayBlock(petMini(),L.musica.vinyl[0],L.musica.vinyl[1],false)}
      ${[["🎙 הקלטות אמיתיות מלפני מאה שנה","disco"],["🎸 שירים שכולם מכירים","coro"]].map(([h,k])=>P.some(x=>x.kind===k)?`<h3>${h}</h3><div class="discs">${P.map((x,i)=>x.kind!==k?"":`<button data-d="${i}">${discSVG(x.c)}<span class="es" lang="es">${esc(x.es)}</span><small class="muted">${esc(x.he)}</small>${todayIn(songText(x)).length?`<small class="hoyn">📌 ${todayIn(songText(x)).length} מהמילים שלך</small>`:""}${G.disc[x.id]?`<small>${"⭐".repeat(G.disc[x.id])}</small>`:""}</button>`).join("")}</div>`:"").join("")}
      <h3>עוד שירים, מחוץ למשחק</h3><p class="muted">נפתחים ביוטיוב, מחוץ למשחק. כדאי להקשיב פעם אחת בלי לקרוא, ולתפוס מילים שאת מכירה.</p>
      <div class="col">${L.famosas.map(([t,a,d])=>`<a class="choice wide" style="text-decoration:none;color:inherit" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(t+" "+a)}"><b lang="es">▶ ${esc(t)}</b><small lang="es">${esc(a)}</small><small class="muted">${esc(d)}</small></a>`).join("")}</div>
      <h3>מאיפה המוזיקה</h3><p class="muted">${L.musica.credit}</p>`;
    wireSay(root,""); wireSnd(root,()=>list(root)); root.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{ s=P[+b.dataset.d]; playing=-1; player(root); $("sh-body").scrollTop=0; play(root); }); };
  const play=async root=>{ const me=s; playing=0; const ok=await playSong(s,{inst,onPos:(i,j)=>{ playing=i; piece=j; if(root.querySelector(".rec")&&s===me) mark(root); }}); if(ok&&s===me&&root.querySelector(".rec")){ playing=piece=-1; mark(root); if(once("music",30*MIN)) bump("f",12); } };
  const mark=root=>{ root.querySelector(".rec").classList.toggle("spin",playing>=0); root.querySelectorAll("[data-sl]").forEach((b,i)=>{ const on=i===playing; if(on&&!b.classList.contains("playing")) b.scrollIntoView({block:"nearest",behavior:"smooth"}); b.classList.toggle("playing",on); b.querySelectorAll("[data-pc]").forEach((x,j)=>x.classList.toggle("sing",on&&j===piece)); }); root.querySelector("#vp").textContent=playing>=0?"⏹ לעצור":"▶ להשמיע שוב"; };
  const player=root=>{ root.innerHTML=`<button class="ghost" id="vback">→ לכל התקליטים</button>${soundOff()}<div class="rec">${discSVG(s.c)}</div><h2 class="es" lang="es" style="text-align:center;margin:4px 0">${esc(s.es)}</h2>${songBy(s)}
      <div class="row" style="justify-content:center"><button class="pri" id="vp">▶</button><button id="vroom">🎶 שימשיך לנגן בחדר</button></div>
      <div class="story" style="margin-top:10px">${s.lines.map((l,i)=>`<button class="sent" data-sl="${i}"><span class="es" lang="es">${lineHTML(l)}</span><div class="he">${esc(l.he)}</div></button>`).join("")}</div>
      <p class="muted">לחיצה על שורה: לשמוע אותה לבד, עם תרגום. מילים מסומנות הן מהמילים שלך היום.</p><button class="pri big" id="vq">❓ שאלות על השיר</button>`;
    mark(root); wireSnd(root,()=>player(root)); root.querySelector("#vback").onclick=()=>list(root);
    root.querySelector("#vp").onclick=()=>{ if(playing>=0){ songStop(); stopSpeak(); playing=piece=-1; mark(root); } else play(root); };
    root.querySelector("#vroom").onclick=()=>{ const x=s; openVinyl.keep=true; closeSheet(); recStart(x,inst); };
    root.querySelectorAll("[data-sl]").forEach(b=>b.onclick=async()=>{ const me=s, i=+b.dataset.sl; songStop(); playing=piece=-1; mark(root); b.classList.toggle("open"); const tok=SND.tok; await say(s.lines[i].es,{rate:.85,who:"kitsune"}); if(tok===SND.tok&&s===me&&root.querySelector(".rec")&&soundOn()&&await playSong(s,{inst,from:i,to:i,onPos:(a,j)=>{ playing=a; piece=j; if(root.querySelector(".rec")) mark(root); }})&&root.querySelector(".rec")){ playing=piece=-1; mark(root); } });
    root.querySelector("#vq").onclick=()=>{ songStop(); stopSpeak(); ask(root); }; };
  const ask=root=>{ const N=s.lines.length, good4=s.lines.map((l,i)=>i).filter(i=>s.lines[i].es.split(" ").some(w=>bare(w).length>3)), mine=good4.filter(i=>todayIn(s.lines[i].es).length), li=rnd(mine.length?mine:good4), words=s.lines[li].es.split(" ").filter(w=>bare(w).length>3), hot=words.filter(w=>todayIn(w).length), w=rnd(hot.length?hot:words), others=pickN(uniq(P.filter(x=>x!==s).flatMap(x=>x.lines).flatMap(l=>l.es.split(" ")).map(bare).filter(x=>x.length>3&&x!==bare(w))),2), oi=Math.floor(Math.random()*(N-1)), rest=uniq(s.lines.map(l=>l.es).concat(shuffle(P.filter(x=>x!==s)).slice(0,2).map(x=>x.lines[0].es))).filter(x=>x!==s.lines[oi].es&&x!==s.lines[oi+1].es&&s.lines.every((l,i)=>l.es!==s.lines[oi].es||s.lines[i+1]?.es!==x));
    const extra=[()=>({es:s.lines[li].es,he:s.lines[li].he,listen:true,pic:`<p class="muted" style="margin:8px 0 0">איזו מילה חסרה בשורה ששמעת?</p><div class="es gap" lang="es">${esc(s.lines[li].es.replace(w,w.replace(bare(w),"____")))}</div>`,opts:[bare(w),...others].map((t,i)=>({t,ok:!i}))}),
      ()=>({es:s.lines[oi].es,he:s.lines[oi].he,pic:`<p class="muted" style="margin:8px 0 0">איזו שורה באה אחריה?</p>`,opts:[s.lines[oi+1].es,...rest.slice(0,N>3?99:2).sort(()=>Math.random()-.5).slice(0,2)].map((t,i)=>({t,ok:!i}))})];
    const qs=s.q.map(q=>()=>({es:q[0][0],he:q[0][1],opts:q[1].map((t,i)=>({t,ok:!i}))})).concat(extra);
    quizIn(root,{n:qs.length,key:"disc_"+s.id,coins:8,voice:"kitsune",who:ART.NPCS.kitsune.draw(),make:i=>qs[i](),end:(good,first)=>{ const st=good>=qs.length?3:good>=qs.length*.6?2:1; G.disc[s.id]=Math.max(G.disc[s.id]||0,st); saveG(); confetti(50); sfx("level"); root.innerHTML=`<div class="rec spin">${discSVG(s.c)}</div><h2 style="text-align:center">${"⭐".repeat(st)}</h2>${sayBlock(petMini(),L.musica.bravo[0],L.musica.bravo[1],false)}<p>${good} מתוך ${qs.length} בניסיון ראשון.</p><button class="pri big" id="v1">עוד תקליט</button><button class="big" id="v2">🎸 לנגן את השיר הזה בגיטרה</button>`; wireSay(root,""); root.querySelector("#v1").onclick=()=>list(root); root.querySelector("#v2").onclick=()=>openGuitar("guitarra",s); }}); };
  openSheet("הפטיפון","",list,end); if(S.settings.autoplay) say(L.musica.vinyl[0],{who:"pet"});
}
const bare = w => w.replace(/[^a-záéíóúüñ]/gi,"").toLowerCase();

// Play along with a real song. Traditional songs: each piece has its chord, and the right chord plays that piece of the arrangement.
// Old recordings: listen to a line and fill in the word that is missing.
function openGuitar(inst,song){
  const tango=inst==="bandoneon", P=songRank(L.canciones.filter(x=>!tango||x.kind==="coro"||x.band)); let s=song||P[0], li=0, ci=0, hole=-1, err=0, free=false, opts=null, tok=0;
  const file=()=>songFile(s,inst), ring=ch=>{ sndInit(); strum(ch,inst); }, chord=c=>c.split(" ")[0];
  const chords=()=>uniq(s.lines.flatMap(l=>l.ch.map(chord))), last=()=>s.lines.length;
  const play=async(a,b)=>{ const t=++tok, u=await audioBuf(file()); if(t===tok&&u&&canPlay()){ slice(u,a,b); return true; } return false; };
  const whole=(p,i)=>p[i].length>4&&!(i>0&&L.cutWord(p[i-1],p[i]))&&!(i<p.length-1&&L.cutWord(p[i],p[i+1]));
  // the gap goes to one of today's words when the line has one
  const newLine=()=>{ ci=0; const l=s.lines[li];
    if(s.kind==="disco"){ const W=l.es.split(" ").filter(w=>bare(w).length>3), hot=W.filter(w=>todayIn(w).length), w=rnd(hot.length?hot:W); hole=0; const o=uniq(P.flatMap(x=>x.lines).filter(x=>x!==l).flatMap(x=>x.es.split(" ")).map(bare).filter(x=>x.length>3&&!l.es.toLowerCase().includes(x))); opts=shuffle([bare(w),...pickN(o,2,bare(w))]); newLine.w=w; return; }
    const can=l.p.map((_,i)=>i).filter(i=>whole(l.p,i)), hot=can.filter(i=>todayIn(l.p[i]).length); hole=can.length?rnd(hot.length?hot:can):-1; if(hole<0) return; const low=x=>norm(x).replace(/[^a-zñ ]/g,""); opts=shuffle([l.p[hole],...pickN(uniq(P.filter(x=>x!==s&&x.kind==="coro").flatMap(x=>x.lines).flatMap(l=>l.p.filter((_,i)=>whole(l.p,i)))).filter(x=>low(x)!==low(l.p[hole])),2)]); };
  const pic=()=>ART.ITEMS[inst];
  const done=(root,tabs)=>{ const d=gday(), k="gt_"+s.id, first=!d[k]; d[k]=1; saveG(); bump("f",14); confetti(60); sfx("level");
    root.innerHTML=`${tabs}<div class="inst dance">${pic()}</div>${sayBlock(petMini(),L.musica.bravo[0],L.musica.bravo[1],false)}<p>ניגנת את <bdi lang="es">${esc(s.es)}</bdi>${err?`, עם ${err===1?"טעות אחת":err+" טעויות"}`:" בלי אף טעות!"}.</p><button class="pri" id="gplay">▶ לשמוע את כל השיר</button><div class="story" id="gly"></div><button class="pri big" id="gnext2">שיר אחר</button>`;
    wireSay(root,""); earn(first?(err<3?10:7):2,root.querySelector("#gnext2")); const me=s;
    root.querySelector("#gplay").onclick=()=>playSong(s,{inst,onPos:(i,j)=>{ const e=root.querySelector("#gly"); if(!e||s!==me) return; e.innerHTML=`<div class="sent playing open"><span class="es" lang="es">${lineHTML(s.lines[i])}</span><div class="he">${esc(s.lines[i].he)}</div></div>`; e.querySelector(`[data-pc="${j}"]`)?.classList.add("sing"); }});
    root.querySelector("#gnext2").onclick=()=>{ songStop(); const o=P.filter(x=>x!==s); s=o[Math.floor(Math.random()*Math.min(4,o.length))]; li=0; err=0; newLine(); draw(root); }; };
  const advance=(root,ms)=>{ const at=li, me=s; root.querySelectorAll("[data-c],[data-o]").forEach(x=>x.disabled=true); setTimeout(()=>{ if(!root.querySelector("[data-line]")||li!==at||s!==me||free) return; li++; if(li<last()) newLine(); draw(root); },ms); };
  const draw=root=>{ tok++;
    const tabs=`<div class="tabs"><button data-gm="0" aria-pressed="${!free}">🎵 לנגן שיר</button><button data-gm="1" aria-pressed="${free}">✨ חופשי, עם מילות היום</button></div>`;
    if(free){ root.innerHTML=`${tabs}${soundOff()}<div class="inst" id="ipic">${pic()}</div><div id="fw" class="fword"><span class="muted">כל אקורד מביא מילה מהיום</span></div><div class="chords">${ACORDES.map(c=>`<button data-c="${c}"><b lang="es">${c}</b><small lang="es">${esc(L.acordeEs[c])}</small></button>`).join("")}</div>`;
      let q=[]; root.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ ring(b.dataset.c); hit(root,b); if(!q.length) q=shuffle(focusItems()); const w=q.pop(); if(w){ root.querySelector("#fw").innerHTML=`<b class="es" lang="es">${esc(w.es)}</b><span>${esc(w.he)}</span>`; meet(w.id); clearTimeout(draw.h); draw.h=setTimeout(()=>say(w.es,{who:"kitsune"}),350); } if(once("guitar",30*MIN)) bump("f",10); }); }
    else if(li>=last()) done(root,tabs);
    else { const l=s.lines[li], coro=s.kind==="coro", ask=coro?ci===hole:ci===0, n=coro?l.p.length:1;
      const head=`${tabs}${soundOff()}<div class="chips" style="margin-top:8px"><button id="gpick">🎼 <bdi lang="es">${esc(s.es)}</bdi> ▾</button></div>${li?"":songBy(s)}<div class="progress"><i style="width:${(li*n+Math.min(ci,n))*100/(last()*n)}%"></i></div><div class="inst" id="ipic">${pic()}</div>`;
      const ans=()=>`<h3>מה חסר בשיר?</h3><div class="col">${opts.map((o,i)=>`<button class="choice wide" data-o="${i}"><span class="es" lang="es" dir="ltr" style="font-size:18px">${esc(o)}</span></button>`).join("")}</div>`;
      if(coro) root.innerHTML=`${head}<div class="gline" data-line dir="ltr" style="grid-template-columns:repeat(${n},1fr)">${l.p.map((x,i)=>`<div class="${i<ci?"done":i===ci?"now":""}"><b lang="es">${i===hole&&ci<=hole?"?":chord(l.ch[i])}</b><span lang="es">${i===hole&&ci<=hole?"____":esc(x)}${L.cutWord(l.p[i],l.p[i+1]||"")&&i!==hole?"-":""}</span></div>`).join("")}</div>
        <p class="muted" style="text-align:center">${esc(l.he)}</p>${ask?ans():`<div class="chords">${chords().map(c=>`<button data-c="${c}"><b lang="es">${c}</b><small lang="es">${esc(L.acordeEs[c])}</small></button>`).join("")}</div><p class="muted">לחצי על האקורד שמעל החלק המודגש, והשיר יתקדם.</p>`}`;
      else root.innerHTML=`${head}<div class="es gap" data-line lang="es">${ask?esc(l.es.replace(newLine.w,newLine.w.replace(new RegExp(bare(newLine.w),"i"),"____"))):lineHTML(l)}</div><p class="muted" style="text-align:center">${esc(l.he)}</p><button class="big" id="gagain">🔁 לשמוע את השורה שוב</button>${ask?ans():""}`;
      const step=b=>{ hit(root,b); if(!coro){ ci=1; draw(root); return; } const [a,z]=l.pt[ci]; ci++; play(a,z).then(ok=>{ if(!ok) ring(chord(l.ch[ci-1])); }); if(ci<n) setTimeout(()=>root.querySelector("[data-line]")&&draw2(root),200);
        else { draw2(root); const me=tok; setTimeout(()=>{ if(root.querySelector("[data-line]")&&!free&&s.lines[li]===l) say(l.es,{rate:.88,who:"kitsune"}); },(z-a)*1000+150); advance(root,(z-a)*1000+Math.max(2600,l.es.length*85)); } };
      if(!coro){ const hear=()=>play(l.t[0],l.t[1]).then(ok=>{ if(!ok) say(l.es,{rate:.85,who:"kitsune"}); hit(root); }); root.querySelector("#gagain").onclick=hear; if(ask) setTimeout(()=>{ if(root.querySelector("[data-line]")&&s.lines[li]===l&&ci===0) hear(); },250); else { hear(); advance(root,(l.t[1]-l.t[0])*1000+900); } }
      root.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ if(b.dataset.c===chord(l.ch[ci])) step(b); else { err++; b.classList.add("wrongx"); sndInit(); if(canPlay()) tone(98,SND.ctx.currentTime,.25,.12,"square",songOut()); toast(`צריך ${ltr(chord(l.ch[ci]))} (${ltr(L.acordeEs[chord(l.ch[ci])])})`); setTimeout(()=>b.classList.remove("wrongx"),400); } });
      root.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{ if(opts[+b.dataset.o]===(coro?l.p[hole]:bare(newLine.w))){ b.classList.add("right"); todayIn(l.es).forEach(w=>meet(w.id)); step(b); } else { err++; b.classList.add("wrongx"); if(coro) say(l.es,{rate:.85,who:"kitsune"}); else root.querySelector("#gagain").click(); } });
      root.querySelector("#gpick").onclick=()=>{ songStop(); tok++; root.innerHTML=`<h3>איזה שיר?</h3><div class="col">${P.map((x,i)=>`<button class="choice wide" data-gp="${i}"><b class="es" lang="es">${x.kind==="disco"?"🎙 ":""}${esc(x.es)}</b><small class="muted">${esc(x.he)}</small>${todayIn(songText(x)).length?`<small class="hoyn">📌 <bdi lang="es">${esc(todayIn(songText(x)).slice(0,4).map(w=>w.es).join(", "))}</bdi></small>`:""}</button>`).join("")}</div>`; root.querySelectorAll("[data-gp]").forEach(b=>b.onclick=()=>{ s=P[+b.dataset.gp]; li=0; err=0; newLine(); draw(root); }); }; }
    wireSnd(root,()=>draw(root)); root.querySelectorAll("[data-gm]").forEach(b=>b.onclick=()=>{ songStop(); free=b.dataset.gm==="1"; if(!free&&li>=last()){ li=0; err=0; newLine(); } draw(root); });
  };
  // redraw without cutting off a piece that is still loading
  const draw2=root=>{ const t=tok; draw(root); tok=t; };
  const hit=(root,b)=>{ const p=root.querySelector("#ipic"); if(p){ p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake"); fly(p,"🎵",2); } b?.classList.add("hit"); setTimeout(()=>b?.classList.remove("hit"),250); };
  newLine(); recStop(); songHeard(s); const l=L.musica[tango?"bandoneon":"guitar"]; toast(l[1]); if(s.kind==="coro") say(l[0],{who:"pet"}); openSheet(tango?"הבנדוניאון":"הגיטרה","",draw,()=>{ tok++; songStop(); });
}

function openPiano(){
  const N=[0,2,4,5,7,9,11,12], col=["#ef4b5c","#ff9a3c","#ffd23f","#5bbf6a","#4b8cef","#6f52b8","#ff8fbf","#ef4b5c"]; let seq=[], at=0, best=(G.fun?.piano)||0, lock=false, free=false;
  const play=async i=>{ const b=await audioBuf("piano"); if(!canPlay()) return; if(b) slice(b,i*2,i*2+1.5); else pluck(hzC(N[i]),SND.ctx.currentTime+.01,.24,songOut(),1.1); };
  const names=()=>seq.map(i=>L.notas[i]).join(", ")+".";
  const next=()=>{ if(seq.length<2) seq=[Math.floor(Math.random()*8),Math.floor(Math.random()*8)]; else seq.push(Math.floor(Math.random()*8)); at=0; };
  const demo=async root=>{ lock=true; await say(`Tocá ${names()}`,{who:"pet",rate:.85}); for(const i of seq){ const k=root.querySelector(`[data-k="${i}"]`); if(!k) return; play(i); k.classList.add("hit"); await wait(380); k.classList.remove("hit"); await wait(70); } lock=false; };
  const draw=root=>{ root.innerHTML=`<div class="tabs"><button data-pm="0" aria-pressed="${!free}">🎹 לחזור על התווים</button><button data-pm="1" aria-pressed="${free}">✨ חופשי</button></div>${soundOff()}${free?"":`${sayBlock(petMini(),`Tocá ${names()}`,"נגני: "+names(),true)}<p class="muted">${seq.length} תווים · השיא שלך: ${best}</p>`}
      <div class="keys" dir="ltr">${N.map((_,i)=>`<button data-k="${i}" style="--k:${col[i]}"><span lang="es">${L.notas[i]}</span></button>`).join("")}</div>${free?`<p class="muted">כל תו אומר את השם שלו.</p>`:`<button class="big" id="pdemo">🔁 לשמוע שוב</button>`}`;
    wireSay(root,`Tocá ${names()}`); wireSnd(root,()=>draw(root)); root.querySelector("#pdemo")?.addEventListener("click",()=>{ at=0; demo(root); });
    root.querySelectorAll("[data-pm]").forEach(b=>b.onclick=()=>{ free=b.dataset.pm==="1"; draw(root); if(!free) demo(root); });
    root.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.k; if(lock&&!free) return; play(i); b.classList.add("hit"); setTimeout(()=>b.classList.remove("hit"),220); if(free){ clearTimeout(draw.h); draw.h=setTimeout(()=>say(L.notas[i],{who:"pet"}),260); return; }
      if(i===seq[at]||(L.notas[i]===L.notas[seq[at]])){ at++; if(at>=seq.length){ lock=true; const n=seq.length; G.fun=G.fun||{}; if(n>best){ best=n; G.fun.piano=n; } const d=gday(); d.piano=(d.piano||0)+1; saveG(); sfx("star"); if(d.piano<=8) earn(2,b); if(once("pianof",30*MIN)) bump("f",10); setTimeout(()=>{ if(!root.contains(b)||free) return; next(); draw(root); demo(root); },900); } }
      else { b.classList.add("wrongx"); toast(`זה היה ${ltr(L.notas[i])}. מתחילות מהתו הראשון`); at=0; setTimeout(()=>{ if(root.contains(b)&&!free) demo(root); },700); } }); };
  next(); recStop(); openSheet("הפסנתר","",root=>{ draw(root); demo(root); },songStop);
}
function openBombo(){ let n=0; const beat=async()=>{ songStop(); const tok=SND.tok, b=await audioBuf("bombo"); if(tok!==SND.tok) return; const o=canPlay()?songOut():null, p=document.querySelector("#sh-body .inst"); const gaps=Array.from({length:n},()=>.32+Math.random()*.3); let t=.15; gaps.forEach(g=>{ if(o&&b){ const n=SND.ctx.createBufferSource(); n.buffer=b; n.connect(o); n.start(SND.ctx.currentTime+t); (SND.srcs=SND.srcs||[]).push(n); } else if(o){ tone(330,SND.ctx.currentTime+t,.16,.6,"triangle",o); tone(180,SND.ctx.currentTime+t,.25,.5,"triangle",o); } setTimeout(()=>{ if(p?.isConnected){ p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake"); } },t*1000); t+=g; }); };
  quiz("התוף",{n:4,key:"bombo",coins:5,top:"",close:songStop,make:i=>{ n=2+Math.floor(Math.random()*(4+i*2)); const o=uniq([n,n+1,Math.max(1,n-1)]); return {es:L.bombo.ask[0],he:L.bombo.ask[1],grid:true,keep:false,pic:`<div class="inst">${ART.ITEMS.bombo}</div><button class="big" id="bagain">🥁 שוב</button>${soundOff()}`,opts:o.map(x=>({t:L.num(x),ok:x===n})),play:async()=>{ await say(L.bombo.ask[0],{who:"pet"}); beat(); },wire:r=>{ r.querySelector("#bagain").onclick=beat; wireSnd(r,()=>{ r.querySelector("#sndon")?.parentElement.remove(); beat(); }); }}; }}); }

// ================= clock and numbers =================
function openClock(){
  let mode="lee", h=0, m=0, sh=12, sm=0, lv=(G.fun?.num)||0, run=0; const R=L.reloj;
  const now=()=>{ const d=new Date(), H=d.getHours(), M=d.getMinutes(); return {es:cap(L.hora(H,M))+(M===0?"":" "+L.parte(H)[0])+".",he:`עכשיו ${H}:${String(M).padStart(2,"0")} ${L.parte(H)[1]}`,H,M}; };
  const rand=i=>{ h=1+Math.floor(Math.random()*12); m=rnd(i<2?[0,30,15]:i<4?[15,45,10,20,30]:[5,10,20,25,35,40,45,50,55]); };
  const T=[["lee","🕐 מה השעה?"],["pone","👐 לכוון"],["num","🔢 מספרים"]];
  const top=()=>{ const n=now(); return `<div class="tabs">${T.map(([k,t])=>`<button data-cm="${k}" aria-pressed="${mode===k}">${t}</button>`).join("")}</div><button class="nowt" id="cnow" data-es="${esc(n.es)}"><span class="es" lang="es">${esc(n.es)}</span><small class="muted">${esc(n.he)} · 🔊</small></button>`; };
  const wire=root=>{ root.querySelectorAll("[data-cm]").forEach(b=>b.onclick=()=>{ mode=b.dataset.cm; start(root); }); const c=root.querySelector("#cnow"); if(c) c.onclick=()=>say(c.dataset.es,{who:"mochiAbuela"}); };
  const wrongTimes=()=>{ const o=new Set(), me=L.hora(h,m); for(let g=0;o.size<2&&g<40;g++){ const c=rnd([[h,(60-m)%60],[h%12+1,m],[(h+10)%12+1,m],[h,rnd([0,15,30,45,10,20])]]), t=L.hora(...c); if(t!==me) o.add(t); } return [...o]; };
  const start=root=>{ stopSpeak();
    if(mode==="lee") quizIn(root,{n:5,key:"reloj",coins:6,top:top(),wire,voice:"mochiAbuela",who:ART.NPCS.mochiAbuela.draw(),make:i=>{ rand(i); return {es:R.ask[0],he:R.ask[1],pic:`<div class="clockbox">${ART.clock(h,m,true)}</div>`,opts:[L.hora(h,m),...wrongTimes()].map((t,j)=>({t:t+".",ok:!j})),after:i===1?[L.hora(h,m)+".",R.tips[0]]:null}; }});
    else if(mode==="num") quizIn(root,{n:5,key:"num",coins:6,top:top(),wire,voice:"mochiAbuela",who:ART.NPCS.mochiAbuela.draw(),make:i=>{ const max=[20,60,100,1000,9999][Math.min(4,lv)], F=R.frames[i%R.frames.length], lo=F[2]||1, hi=F[3]?Math.min(F[3],Math.max(max,F[2]+20)):max; let n=lo+Math.floor(Math.random()*(hi-lo)); if(n>1000) n=Math.round(n/50)*50; const alt=new Set(); const near=n<20?[n+1,n-1,n+10,n+2]:[n+10,n-10,n+1,n+100,Number(String(n).split("").reverse().join("")),n-1]; for(const x of shuffle(near)) if(x>0&&x!==n&&alt.size<2) alt.add(x); run++; if(run%10===0){ G.fun=G.fun||{}; lv=Math.min(4,lv+1); G.fun.num=lv; saveG(); }
        return i%2===0?{es:F[0](n),he:F[1](n),listen:true,grid:true,pic:`<p class="muted" style="margin:8px 0 0">איזה מספר שמעת?</p>`,opts:[n,...alt].map((x,j)=>({t:String(x),he:1,ok:!j})),after:[F[0](n),F[1](n)]}:{es:"¿Cómo se dice este número?",he:"איך אומרים את המספר הזה?",pic:`<div class="bignum">${n}</div>`,opts:[n,...alt].map((x,j)=>({t:L.num(x),ok:!j}))}; }});
    else setIt(root,0); };
  let done=0; const setIt=(root,i)=>{ if(i===0) done=0; rand(i); sh=12; sm=0; let miss=0; const target=L.hora(h,m), ask=R.set(target);
    const draw=()=>{ root.innerHTML=`${top()}<div class="progress"><i style="width:${i*25}%"></i></div>${sayBlock(ART.NPCS.mochiAbuela.draw(),ask[0],ask[1],S.settings.listenFirst&&canSpeak()&&miss<2)}<div class="clockbox">${ART.clock(sh,sm,true)}</div><div class="row" style="justify-content:center"><button data-dh="-1" aria-label="שעה אחורה">−</button><span>שעות</span><button data-dh="1" aria-label="שעה קדימה">+</button><span style="width:14px"></span><button data-dm="-5" aria-label="חמש דקות אחורה">−</button><span>דקות</span><button data-dm="5" aria-label="חמש דקות קדימה">+</button></div><button class="pri big" id="cok">זה השעון!</button>`;
      wire(root); wireSay(root,ask[0]); root.querySelectorAll("[data-dh]").forEach(b=>b.onclick=()=>{ sh=(sh+ +b.dataset.dh+11)%12+1; sfx("pop"); draw(); }); root.querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>{ sm=(sm+ +b.dataset.dm+60)%60; sfx("pop"); draw(); });
      root.querySelector("#cok").onclick=e=>{ if(sh%12===h%12&&sm===m){ if(!miss) done++; sfx("star"); say("¡Eso! "+target+".",{who:"mochiAbuela"}); e.target.disabled=true; if(i>=3){ const d=gday(), first=!d.q_pone; d.q_pone=1; saveG(); bump("f",10); confetti(40); earn(first?6:1,e.target); } setTimeout(()=>{ if(root.contains(e.target)&&mode==="pone") setIt(root,(i+1)%4); },1900); }
        else { miss++; toast(R.near[1]); const mine=cap(L.hora(sh,sm)); say(`No, ahora ${mine.replace(/^./,c=>c.toLowerCase())}. ${ask[0]}`,{who:"mochiAbuela"}); if(miss===2) draw(); } }; };
    draw(); say(ask[0],{who:"mochiAbuela"}); };
  openSheet("השעון","",root=>{ start(root); });
}
function openCalendar(){
  const d=new Date(), wd=d.getDay(), mo=d.getMonth(), D=L.dias, M=L.meses, today=`Hoy es ${D[wd]} ${d.getDate()===1?"primero":L.num(d.getDate())} de ${M[mo]}.`, todayHe=`היום יום ${L.diasHe[wd]}, ${d.getDate()} ב${L.mesesHe[mo]}.`;
  const day=(es,he,k)=>{ const r=D[(wd+k+7)%7]; return {es,he,opts:[r,...pickN(D,2,r)].map((t,j)=>({t,ok:!j}))}; };
  const mes=(es,he,r)=>({es,he,opts:[M[r],...pickN(M,2,M[r])].map((t,j)=>({t,ok:!j}))});
  const make=()=>{ const a=Math.floor(Math.random()*12), s=L.estacion(a); return shuffle([()=>day("¿Qué día es mañana?","איזה יום מחר?",1),()=>day("¿Qué día fue ayer?","איזה יום היה אתמול?",-1),()=>day("¿Qué día es pasado mañana?","איזה יום מחרתיים?",2)]).slice(0,2).concat([()=>mes(`¿Qué mes viene después de ${M[a]}?`,`איזה חודש בא אחרי ${L.mesesHe[a]}?`,(a+1)%12),()=>mes(`¿Qué mes viene antes de ${M[a]}?`,`איזה חודש בא לפני ${L.mesesHe[a]}?`,(a+11)%12),()=>({es:`En Argentina, ¿qué estación es en ${M[a]}?`,he:`איזו עונה בארגנטינה ב${L.mesesHe[a]}? (שם העונות הפוכות)`,opts:[s[0],...pickN(["verano","otoño","invierno","primavera"],2,s[0])].map((t,j)=>({t,ok:!j})),after:[`¡Sí! Allá, en ${M[a]}, es ${s[0]}.`,`נכון! שם ב${L.mesesHe[a]} ${s[1]}.`]})]); };
  let qs=make(); quiz("לוח השנה",{n:5,key:"cal",coins:6,top:`<button class="nowt" id="cnow"><span class="es" lang="es">${esc(today)}</span><small class="muted">${esc(todayHe)} · 🔊</small></button>`,wire:r=>{ const b=r.querySelector("#cnow"); if(b) b.onclick=()=>say(today,{who:"pet"}); },make:i=>{ if(i===0) qs=make(); return qs[i](); }});
}
function openGlobe(){ const P=L.paises; let prev=[];
  quiz("מסביב לעולם",{n:5,key:"globo",coins:6,voice:"kitsune",who:ART.NPCS.kitsune.draw(),make:i=>{ if(!i) prev=[]; const p=rnd(P.filter(x=>!prev.includes(x))), o=pickN(P,2,p); prev.push(p); const all=[p,...o], k=i%3;
    if(k===0) return {es:`¿De qué país ${/^(los|las) /.test(p[4])?"son":"es"} ${p[4]}?`.replace(/ y (?=el|la)/," y "),he:`מאיזו מדינה ${p[5]}?`,pic:`<div class="bignum">${p[3]}</div>`,opts:all.map((x,j)=>({t:x[0],ok:!j,why:`${ltr(x[0])} = ${x[1]}`}))};
    if(k===1) return {es:`¿Cuál es la capital de ${p[0]}?`,he:`מה עיר הבירה של ${p[1]}?`,opts:all.map((x,j)=>({t:x[2],ok:!j,why:`${ltr(x[2])}: הבירה של ${x[1]}`})),after:[`${p[2]} es la capital de ${p[0]}.`,`${ltr(p[2])} היא הבירה של ${p[1]}.`]};
    return {es:`Quiero viajar a ${p[0]}. ¿Qué hay ahí?`,he:`אני רוצה לטוס ל${p[1]}. מה יש שם?`,opts:all.map((x,j)=>({t:cap(x[4]),ok:!j}))}; }}); }
function openPicture(){ const Q=L.cuadros; let prev=[]; quiz("התמונה",{n:3,key:"cuadro",coins:4,make:i=>{ if(!i) prev=[]; const c=rnd(Q.filter(x=>!prev.includes(x))); prev.push(c); return {es:"¿Qué ves en el cuadro?",he:"מה את רואה בתמונה?",pic:`<div class="cuadro">${ART.SCENES[c[0]]()}</div>`,opts:[c,...pickN(Q,2,c)].map((x,j)=>({t:x[1],ok:!j,why:x[2]})),after:[c[1],c[2]]}; }}); }
function openPeces(){ const E=L.pecera; let n; quiz("האקווריום",{n:3,key:"pecera",coins:4,make:i=>{ n=1+Math.floor(Math.random()*(5+i*2)); const c=["#ff9a3c","#ff8fbf","#ffd23f","#ef4b5c","#fff"]; const cells=shuffle(Array.from({length:12},(_,j)=>j)).slice(0,n), fish=cells.map((j,a)=>`<g transform="translate(${32+j%4*62+Math.random()*12} ${26+Math.floor(j/4)*36+Math.random()*8}) scale(${a%2?-1:1} 1)"><g class="pez" style="animation-delay:-${(a*.7).toFixed(1)}s"><ellipse rx="14" ry="9" fill="${c[a%5]}"/><path d="M-12 0 l-11 -8 v16z" fill="${c[a%5]}"/><circle cx="7" cy="-2" r="2" fill="#3a2a2a"/></g></g>`).join("");
    const o=uniq([n,n+1,n>1?n-1:n+2]); return {es:E.ask[0],he:E.ask[1],pic:`<svg class="tank" viewBox="0 0 280 132"><rect width="280" height="132" rx="14" fill="#8fd3f4"/><path d="M0 116 q70 -12 140 0 t140 0 v16 h-280z" fill="#f3dfae"/><path d="M24 118 q-8 -18 0 -34 M250 118 q8 -22 -2 -42" stroke="#5bbf6a" stroke-width="6" fill="none" stroke-linecap="round"/>${fish}</svg>`,opts:o.map(x=>({t:E.a(x),ok:x===n}))}; }}); }
function openMirror(){ const p=pet(), E=L.espejo, on=Object.keys(WEAR).map(s=>p.wear?.[s]).filter(Boolean), name=id=>L.indef(id), pool=Object.values(WEAR).flat().filter(x=>!on.includes(x)); const list=on.length?shuffle(on):[null];
  quiz("המראה",{n:Math.min(3,list.length),key:"espejo",coins:4,make:i=>{ const id=list[i%list.length]; return {es:E.ask[0],he:E.ask[1],who:petMini(),pic:`<div class="mirror">${ART.pet(p,"happy")}</div>`,opts:[id?{t:E.yes(name(id)),ok:true}:{t:E.none,ok:true},...pickN(pool,2).map(x=>({t:E.yes(name(x)),ok:false,why:L.he(x)}))],after:id?[E.ok[0],E.ok[1]]:["¡Vamos de compras!","בואי נלך לקניות!"]}; }}); }

function openSongs(karaoke){
  const P=songRank(L.canciones); let si=0, li=0, score=0;
  const draw=root=>{ const sg=P[si];
    root.innerHTML=`<div class="chips">${P.map((x,i)=>`<button data-sg="${i}" aria-pressed="${i===si}" lang="es">${esc(x.es)}</button>`).join("")}</div>
      <button class="pri" id="sall">▶ להשמיע את כל השיר</button>
      <div class="col" style="margin-top:8px">${sg.lines.map((l,i)=>`<button class="sent ${karaoke&&i===li?"playing":""}" data-sl="${i}"><span class="es" lang="es">${lineHTML(l)}</span><div class="he">${esc(l.he)}</div></button>`).join("")}</div>
      ${karaoke?`<h3>🎤 קריוקי: שורה ${li+1}/${sg.lines.length}. תגידי או תכתבי אותה</h3><div class="composer">${canListen()?`<button class="icon" id="kmic">${MIC}</button>`:""}<input id="kin" lang="es" dir="auto" placeholder="Cantá acá…" autocomplete="off"><button class="pri" id="ksend">שלח</button></div>${canListen()?"":`<p class="muted kbtip">${KB_TIP}</p>`}<p class="muted">${score} שורות נכונות</p>`
        :`<p class="muted">לחיצה על שורה: לשמוע ולראות תרגום. ${esc(pet()?.name||"")} רוקד!</p>`}`;
    root.querySelectorAll("[data-sg]").forEach(b=>b.onclick=()=>{ songStop(); si=+b.dataset.sg; li=0; draw(root); });
    root.querySelectorAll("[data-sl]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.sl; b.classList.toggle("open"); songStop(); const tok=SND.tok; say(sg.lines[i].es,{rate:.9}).then(()=>{ if(tok===SND.tok&&root.contains(b)&&soundOn()) playSong(sg,{from:i,to:i}); }); });
    root.querySelector("#sall").onclick=async()=>{ const ok=await playSong(sg,{onPos:(i,j)=>root.querySelectorAll("[data-sl]").forEach((b,k)=>{ b.classList.toggle("playing",k===i); b.querySelectorAll("[data-pc]").forEach((x,q)=>x.classList.toggle("sing",k===i&&q===j)); })}); if(ok&&once("music",30*MIN)) bump("f",12); };
    const inp=root.querySelector("#kin"); if(inp){ const check=()=>{ const v=inp.value.replace(/…$/,"").trim(); if(!v) return; if(similarity(v,sg.lines[li].es)>=.6){ score++; earn(2,root.querySelector("#ksend")); toast("¡Muy bien!"); li++; if(li>=sg.lines.length){ bump("f",15); toast("¡Bravo! שרת את כל השיר"); li=0; si=(si+1)%P.length; } draw(root); } else { toast("כמעט! תקשיבי לשורה ונסי שוב"); say(sg.lines[li].es,{rate:.85}); } };
      root.querySelector("#ksend").onclick=check; inp.onkeydown=e=>{ if(e.key==="Enter") check(); };
      const mic=root.querySelector("#kmic"); if(mic) mic.onclick=()=>{ if(mic.dataset.on){ stopListen(); return; } mic.dataset.on="1"; mic.style.background="var(--sun)"; inp.value=""; listen(t=>{ inp.value=t.trim(); stopListen(); check(); }, t=>{ inp.value=t+"…"; }, z=>{ if(z==="idle"){ delete mic.dataset.on; mic.style.background=""; } }); }; }
  };
  recStop(); openSheet(karaoke?"קריוקי":"מוזיקה", "", draw, songStop);
}
function openStars(){ const T=L.stars;
  openSheet("הטלסקופ", `${sayBlock(petMini(),T.intro,T.introHe,false)}<p class="muted"><button class="ghost" id="shint" style="padding:4px 10px;font-size:14px">רמז</button></p><div class="composer"><input id="sin" lang="es" dir="auto" placeholder="Quiero…" autocomplete="off"><button class="pri" id="ssend">שלח</button></div><div id="sfb"></div>`,
  root=>{ wireSay(root,T.intro); if(S.settings.autoplay) say(T.intro);
    root.querySelector("#shint").onclick=e=>{ e.target.parentElement.innerHTML=`${esc(T.hint)}<br><b lang="es" dir="ltr">${esc(T.model)}</b>`; };
    root.querySelector("#ssend").onclick=()=>{ const v=root.querySelector("#sin").value.trim(); if(v.split(" ").length<2){ toast("תכתבי משאלה קצרה בספרדית"); return; } G.fun=G.fun||{}; const k=dayKey(Date.now()); if(G.fun.star!==k){ G.fun.star=k; earn(3); bump("f",10); } G.wishes=(G.wishes||[]).concat([v]).slice(-20); saveG(); root.querySelector("#sfb").innerHTML=`<div class="fix">✨ המשאלה נשמרה בין הכוכבים.</div>`; say("¡Que se cumpla!"); }; });
}

// ================= hosting friends =================
function openHost(dish0){
  const k=dayKey(Date.now()); G.hostDay=G.hostDay||""; let who=null, dish=G.fridge[dish0]>0?dish0:null, stage=0, tries=0;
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

// ================= sound: soft generated music, ambience and effects (no files, nothing to pay) =================
const SND={ctx:null, out:null, mus:null, next:0, i:0, party:0, duck:0, mic:false, noise:null};
const SCALES={default:[0,2,4,7,9,12,14,16], temple:[0,1,5,7,8,12,13,17], teahouse:[0,2,5,7,9,12,14,17], bamboo:[0,3,5,7,10,12,15,17], club:[0,2,3,5,7,8,11,12]};
const soundOn = () => G.snd!==false;
function sndInit(){
  if(SND.ctx){ if(SND.ctx.state==="suspended"&&!document.hidden) SND.ctx.resume().catch(()=>{}); return; }
  const AC=window.AudioContext||window.webkitAudioContext; if(!AC||!soundOn()) return;
  try{ const c=SND.ctx=new AC(); SND.out=c.createGain(); SND.out.gain.value=.5; SND.out.connect(c.destination);
    SND.mus=c.createGain(); SND.mus.gain.value=0; SND.mus.connect(SND.out);
    SND.water=c.createGain(); SND.water.gain.value=0; const len=c.sampleRate*3, buf=c.createBuffer(1,len,c.sampleRate), d=buf.getChannelData(0); let v=0; for(let i=0;i<len;i++){ v=v*.97+(Math.random()*2-1)*.03; d[i]=v*6; }
    for(let i=0;i<4000;i++){ const k=i/4000; d[len-4000+i]=d[len-4000+i]*(1-k)+d[i]*k; }
    const n=c.createBufferSource(); n.buffer=buf; n.loop=true; n.loopStart=4000/c.sampleRate; const f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=900; n.connect(f); f.connect(SND.water); SND.water.connect(SND.mus); n.start();
    SND.next=c.currentTime+.3; setInterval(musicTick,200); mixTick(); }
  catch(e){ SND.ctx=null; }
}
function tone(freq,t,dur,vol,type,dest){ const c=SND.ctx, o=c.createOscillator(), g=c.createGain(); o.type=type||"triangle"; o.frequency.value=freq; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(dest||SND.out); o.start(t); o.stop(t+dur+.05); }
function mixTick(){ const c=SND.ctx; if(!c) return; const party=Date.now()<SND.party; const sheet=$("sheet").classList.contains("on");
  const v=!soundOn()||SND.mic?0:SND.duck>0?.1:party?.8:sheet?.22:.5; SND.mus.gain.setTargetAtTime(v,c.currentTime,.15);
  SND.song?.gain.setTargetAtTime(!soundOn()||SND.mic?0:SND.duck>0?.3:SND.rec&&sheet?.25:.95,c.currentTime,.08);
  SND.water.gain.setTargetAtTime({pond:.35,playa:.55,plaza:.3}[room]||0,c.currentTime,.4); }
function musicTick(){ const c=SND.ctx; if(!c||c.state!=="running") return; mixTick(); if(SND.next<c.currentTime) SND.next=c.currentTime+.05;
  const party=Date.now()<SND.party, sc=SCALES[room]||SCALES.default, hz=n=>220*Math.pow(2,n/12);
  if(SND.rec&&Date.now()>SND.recEnd) recStop();
  while(SND.next<c.currentTime+.5){ const t=SND.next, i=SND.i++;
    if(SND.rec&&!party){ recTick(); SND.next+=.3; continue; }
    if(party){ if(i%2===0) tone(hz(-24+[0,0,5,7][(i>>3)%4]),t,.18,.35,"triangle",SND.mus); if(i%4===2) tone(1800,t,.04,.06,"square",SND.mus); tone(hz(sc[(i*3+(i>>2))%8]+12),t,.16,.1,"square",SND.mus); SND.next+=.17; }
    else { if(i%8===0) tone(hz(-12+[0,-3,5,-5][(i>>3)%4]),t,3.2,.13,"sine",SND.mus); if(Math.random()<.62){ SND.w=clamp((SND.w??3)+Math.floor(Math.random()*5)-2,0,7); tone(hz(sc[SND.w]+12),t,1.3,.1,"triangle",SND.mus); }
      if((room==="bamboo"||room==="plaza"||room==="map")&&Math.random()<.05){ const b=2200+Math.random()*900; tone(b,t,.08,.03,"sine",SND.mus); tone(b*1.2,t+.1,.1,.03,"sine",SND.mus); }
      SND.next+=.46; } } }
function sfx(k){ if(!soundOn()||SND.mic) return; sndInit(); const c=SND.ctx; if(!c||c.state!=="running") return; const t=c.currentTime+.01;
  if(k==="coin"){ tone(1047,t,.12,.1,"sine"); tone(1568,t+.07,.22,.1,"sine"); }
  else if(k==="pop") tone(620,t,.09,.08,"sine");
  else if(k==="star"){ [784,988,1175,1568].forEach((f,i)=>tone(f,t+i*.08,.35,.1,"triangle")); }
  else if(k==="level"){ [523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,t+i*.13,i===6?1.2:.3,.16,"triangle")); [262,330,392].forEach(f=>tone(f,t+.78,1.4,.1,"sine")); }
  else if(k==="boom"){ tone(90,t,.5,.3,"sine"); [1200,1500,1900].forEach((f,i)=>tone(f,t+.05+i*.05,.3,.04,"triangle")); } }
function toggleSound(){ G.snd=!soundOn(); saveG(); if(G.snd) sndInit(); mixTick(); }
document.addEventListener("pointerdown",()=>sndInit(),{passive:true});
document.addEventListener("visibilitychange",()=>{ const c=SND.ctx; if(!c) return; if(document.hidden) c.suspend().catch(()=>{}); else c.resume().catch(()=>{}); });

// ================= player levels: words that really stayed =================
const LV=()=>L.levels;
function lvState(){ G.plv=G.plv||{}; return G.plv[G.lang]||(G.plv[G.lang]={lv:1,seen:1,given:[]}); }
const playerLv = () => lvState().lv;
const lvNeed = lv => { const N=LV().need; return lv<=N.length?N[lv-1]:N[N.length-1]+(lv-N.length)*LV().after; };
const lvInfo = lv => LV().list[lv-1]||LV().legend;
const lvTitle = lv => { const i=lvInfo(lv); return i===LV().legend?`${i.t} ${lv-LV().list.length}`:i.t; };
const lvHe = lv => { const i=lvInfo(lv); return i===LV().legend?`${i.he} ${lv-LV().list.length}`:i.he; };
function lvWords(){ let stable=0, warm=0; for(const k in S.cards){ if(!k.endsWith("|r")) continue; const c=S.cards[k]; if(mastered(c)) stable++; else if(c.ivl>=1) warm++; } return {stable,warm}; }
function lvProgress(){ const lv=playerLv(), w=lvWords(), a=lvNeed(lv), b=lvNeed(lv+1), n=b-a, have=clamp(w.stable-a,0,n); return {lv, have, n, left:Math.max(0,b-w.stable), warm:w.warm, stable:w.stable, pct:100*have/n, wpct:clamp(100*w.warm/n,0,100-100*have/n)}; }
const lvBarHTML = p => `<div class="lvb" role="img" aria-label="${p.have} מתוך ${p.n}"><i style="width:${p.pct}%"></i><i class="w" style="width:${p.wpct}%"></i></div>`;
function renderLvBar(){ const b=$("lvbar"); if(!b||!L.levels) return; if(!pet()){ b.hidden=true; return; } b.hidden=false; const p=lvProgress(); b.innerHTML=`<span class="lvn">${p.lv}</span><b lang="es">${esc(lvTitle(p.lv))}</b>${lvBarHTML(p)}<small>${examReady()?"🎓 לבוחן":`${p.have}/${p.n} ⭐`}</small>`; b.classList.toggle("ready",examReady()); }
function lvGive(lv){ const st=lvState(); if(st.given.includes(lv)) return; const i=lvInfo(lv); st.given.push(lv);
  if(i.k==="wear"&&!G.own.includes(i.id)) G.own.push(i.id);
  if(i.k==="furn") G.furn.push({u:i.id+Date.now().toString(36),id:i.id,room:null,x:50,y:60});
  if(i.k==="coins") G.coins+=i.n; }
function levelCheck(){ if(!pet()||!L.levels) return; const st=lvState(); for(let l=2;l<=st.lv;l++) lvGive(l); renderLvBar(); if(st.seen<st.lv) return showLevelUp();
  if(examReady()&&st.inv!==st.lv+1){ st.inv=st.lv+1; saveG(); sfx("star"); toast(`🎓 הבוחן של רמה ${st.lv+1} מוכן! לחצי על הפס של הרמה`); } }
// enough words for the next level: a short quiz opens it
const examReady = () => !!(pet()&&L.levels&&lvWords().stable>=lvNeed(playerLv()+1));
const hasMascota = id => LV()?.list.some((x,i)=>x.k==="mascota"&&x.id===id&&playerLv()>i);
const areaLv = id => { const i=LV()?.list.findIndex(x=>x.k==="area"&&x.id===id); return i>=0?i+1:0; };
function lvPic(i){ if(i.k==="area") return ART.MAPICON[i.id]; if(i.k==="wear"){ const p=pet(), slot=slotOf(i.id); return ART.pet({...p,wear:{...(p.wear||{}),[slot]:i.id}},"happy"); } if(i.k==="mascota") return ART.mascota(i.id); if(i.k==="furn") return ART.ITEMS[i.id]; return `<span class="bigem">${i.k==="coins"?"🧰":"🎆"}</span>`; }
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function confetti(n,host){ if(calm()) return; const c=["#ff8fab","#ffd23f","#9ddcb5","#8fd3f4","#9b7fe0","#ff9a3c"]; const f=document.createElement("div"); f.className="confetti";
  f.innerHTML=Array.from({length:n||60},(_,i)=>`<i style="left:${Math.random()*100}%;background:${c[i%6]};animation-delay:${(Math.random()*.9).toFixed(2)}s;animation-duration:${(2+Math.random()*1.8).toFixed(2)}s;--r:${Math.round(Math.random()*900-450)}deg;--x:${Math.round(Math.random()*120-60)}px"></i>`).join(""); (host||document.body).appendChild(f); setTimeout(()=>f.remove(),4800); }
function fireworks(){ sfx("boom"); if(calm()) return; for(let b=0;b<5;b++) setTimeout(()=>{ const f=document.createElement("div"); f.className="fw"; f.style.left=(15+Math.random()*70)+"%"; f.style.top=(12+Math.random()*34)+"%"; const h=Math.round(Math.random()*360);
  f.innerHTML=Array.from({length:18},(_,i)=>`<i style="--a:${i*20}deg;background:hsl(${h+i%3*24} 95% 65%)"></i>`).join(""); $("stage").appendChild(f); sfx("boom"); setTimeout(()=>f.remove(),1500); },b*520); }
const gardenGift = lv => { const a=G.house?.rooms?.includes("jardin")?gardenAt(lv):[]; return a.length?`<p>🌱 ובגינה נפתח: ${a.map(x=>`<b lang="es">${esc(x[0])}</b> (${esc(x[1])})`).join(", ")}</p>`:""; };
const partyOpen = () => !!$("lvup");
function closeLevelUp(){ $("lvup")?.remove(); stopSpeak(); const st=lvState(); st.seen=Math.min(st.lv,st.seen+1); saveG(); renderLvBar(); if(st.seen<st.lv) setTimeout(showLevelUp,300); else if(room==="map"||homeKey(room)) enterRoom(room,true); }
function showLevelUp(){
  if(partyOpen()) return; const lv=lvState().seen+1, i=lvInfo(lv); stopSpeak(); clearTimeout(autoT);
  const o=document.createElement("div"); o.id="lvup"; o.setAttribute("role","dialog"); o.setAttribute("aria-modal","true");
  o.innerHTML=`<div class="card"><div class="ray"></div><div class="badge">${lv}</div><h2 class="es" lang="es">¡Subiste de nivel!</h2><p class="ttl"><span lang="es" class="es">${esc(lvTitle(lv))}</span><br><small>${esc(lvHe(lv))}</small></p><div class="dancer">${ART.pet(pet(),"happy")}</div><p>${lvWords().stable} מילים כבר נטמעו אצלך, ועברת את הבוחן.</p><button class="pri big" id="lvopen">🎁 לפתוח את המתנה</button></div>`;
  document.body.appendChild(o); confetti(90,o); sfx("level"); setTimeout(()=>partyOpen()&&say(LV().up(lv),{who:"pet"}),1500);
  o.querySelector("#lvopen").focus(); o.querySelector("#lvopen").onclick=()=>{ confetti(50,o); sfx("star"); say(i.es);
    const go={area:"ללכת לשם עכשיו",wear:"ללבוש עכשיו",mascota:"הביתה, להגיד שלום",furn:"הביתה, לשים בחדר",emote:"להדליק עכשיו"}[i.k];
    o.querySelector(".card").innerHTML=`<h2>${esc(i.gift)}</h2><p class="es" lang="es" style="font-size:22px;margin:0">${esc(i.es)}</p><div class="prize">${lvPic(i)}</div><p>${esc(i.d)}</p>${gardenGift(lv)}${go?`<button class="pri big" id="lvgo">${go}</button>`:""}<button class="${go?"ghost":"pri"} big" id="lvok">${go?"אחר כך":"איזה כיף!"}</button>`;
    const act=()=>{ const p=pet(); if(i.k==="area"){ closeSheet(); enterRoom(i.id); } else if(i.k==="wear"){ const slot=slotOf(i.id); (p.wear=p.wear||{})[slot]=i.id; saveG(); drawPet(); } else if(i.k==="emote"){ closeSheet(); doEmote(i.id); } else { closeSheet(); enterRoom("home"); } };
    o.querySelector("#lvok").onclick=closeLevelUp; const g=o.querySelector("#lvgo"); if(g) g.onclick=()=>{ closeLevelUp(); act(); }; };
}
// ================= the quiz before a new level =================
// A sentence for a word: written for it (frases.js), or one from the stories, radio and chats. {es, he, w: the word as it stands there}
const plain = t => norm(t).replace(/[^a-zñ0-9]/g,"");
let CORPUS=null;
function corpus(){ if(CORPUS&&CORPUS.l===L) return CORPUS.a; const a=[], seen=new Set(), he=/[א-ת]/, add=(e,h)=>{ e=e.replace(/^[—"“\s]+|["”]+$/g,""); const n=e.split(" ").length; if(n>3&&n<14&&!/[{$_*]/.test(e)&&!he.test(e)&&he.test(h)) { const h2=h.replace(/^"|"$/g,""); a.push([e,(h2.match(/"/g)||[]).length%2?h2.replace(/"/g,""):h2]); } };
  (function walk(o){ if(!o||typeof o!=="object"||seen.has(o)) return; seen.add(o); if(Array.isArray(o)){ for(let i=0;i<o.length-1;i++) if(typeof o[i]==="string"&&typeof o[i+1]==="string") add(o[i],o[i+1]); } else if(typeof o.es==="string"&&typeof o.he==="string") add(o.es,o.he); for(const k in o) walk(o[k]); })([L.stories,L.radio,L.tv,L.ronda,L.temas,L.chats]); CORPUS={l:L,a}; return a; }
function quizSentence(it){
  const f=(L.frases||[]).find(x=>x[0]===it.es); if(f){ const w=f[1].match(/\*(.+?)\*/)[1]; return {es:f[1].replace(/\*/g,""),he:f[2],w}; }
  const key=it.es.replace(/^(el|la|los|las|un|una) /,"").split(" ").map(plain).filter(Boolean); if(!key.length) return null;
  for(const [es,he] of seeded(corpus(),it.id)){ const T=es.split(" "), i=T.findIndex((_,i)=>key.every((k,j)=>T[i+j]&&plain(T[i+j])===k)); if(i>=0) return {es,he,w:T.slice(i,i+key.length).join(" ").replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,"")}; }
  return null; }
const wordAt = (t,w) => { for(let i=t.indexOf(w);i>=0;i=t.indexOf(w,i+1)) if(!/[\p{L}\d]/u.test(t[i-1]||" ")&&!/[\p{L}\d]/u.test(t[i+w.length]||" ")) return i; return Math.max(0,t.indexOf(w)); };
const heWords = t => t.replace(/\(.*?\)/g,"").split(/[\/,]/).map(x=>x.trim()).filter(Boolean);
const sameMeaning = (a,b) => { const A=heWords(a.he), B=heWords(b.he); return A.some(x=>B.some(y=>x===y||x.replace(/^ה/,"")===y.replace(/^ה/,""))); };
// wrong answers from the same subject, never a second right one
function decoys(it,n,ok=()=>true){ const P=shuffle(L.vocab.concat(L.deck)).filter(x=>x.id!==it.id&&x.he&&!sameMeaning(x,it)&&!!x.w===!!(it.w||it.wd)&&ok(x)); const out=[]; for(const x of P.filter(x=>x.t===it.t).concat(P.filter(x=>x.t!==it.t))){ if(out.length>=n) break; if(!out.some(y=>sameMeaning(x,y))) out.push(x); } return out; }
function examWords(){ const st=lvState(), W=Object.keys(S.cards).filter(k=>k.endsWith("|r")&&mastered(S.cards[k])).map(k=>[itemById(k.split("|")[0]),mig(S.cards[k]).m]).filter(x=>x[0]&&x[0].he).sort((a,b)=>b[1]-a[1]);
  const n=Math.min(W.length,clamp(W.filter(x=>x[1]>(st.at||0)).length,5,8)), miss=W.map(x=>x[0]).filter(x=>(st.miss||[]).includes(x.id)).slice(0,n), rest=shuffle(W.map(x=>x[0]).filter(x=>!miss.includes(x)).slice(0,Math.max(n,Math.round(n*1.6)))); return shuffle(miss.concat(rest).slice(0,n)); }
function examQ(it,i){
  const s=it.w?quizSentence(it):{es:it.es,he:it.he,w:it.es}, mean=()=>shuffle([{t:it.he,ok:1},...decoys(it,3).map(x=>({t:x.he}))]);
  if(!it.w) return {kind:"oir",it,s,ask:"מה המשמעות של מה ששמעת?",opts:mean()};
  if(!s) return {kind:"oir",it,s:{es:it.es,he:it.he,w:it.es},ask:"מה המשמעות של המילה ששמעת?",opts:mean()};
  if(i%2){ const used=new Set([plain(s.w)]), d=[], far=[]; for(const x of decoys(it,60)){ const y=quizSentence(x), w=y?y.w:x.es.replace(/^(el|la|los|las) /,""); if(used.has(plain(w))) continue; used.add(plain(w)); (s.w.includes(" ")===w.includes(" ")?d:far).push({t:w.toLowerCase(),es:1}); if(d.length===3) break; } d.push(...far); d.length=3;
    return {kind:"hueco",it,s,ask:"איזו מילה חסרה?",opts:shuffle([{t:s.w.toLowerCase(),es:1,ok:1},...d])}; }
  return {kind:"oir",it,s,ask:`מה המשמעות של ${ltr(s.w.toLowerCase())} במשפט ששמעת?`,opts:mean()}; }
function openExam(){
  const lv=playerLv()+1, who=ART.NPCS.mochiAbuela.draw(), V={who:"mochiAbuela"}; let Q=[], i=0, good=0, miss=[];
  const start=root=>{ Q=examWords().map(examQ); i=0; good=0; miss=[]; Q.length?ask(root):pass(); };
  const need=()=>Math.ceil(Q.length*.8), swap=(s,to)=>{ const i=wordAt(s.es,s.w); return esc(s.es.slice(0,i))+to+esc(s.es.slice(i+s.w.length)); }, full=s=>swap(s,`<u class="hoy">${esc(s.w)}</u>`);
  const pass=()=>{ const st=lvState(); if(examReady()){ st.lv++; st.at=Date.now(); st.miss=[]; saveG(); } closeSheet(); levelCheck(); };
  const intro=root=>{ const n=examWords().length; root.innerHTML=`${sayBlock(who,"¿Lista para el examen? Vas a escuchar las palabras en frases.","מוכנה לבוחן? תשמעי את המילים בתוך משפטים.",false)}<p>${n} שאלות על מילים שנטמעו אצלך. כדי לעלות לרמה ${lv} צריך ${Math.ceil(n*.8)} תשובות נכונות.</p><p class="muted">לא צריך לדבר, ואפשר להקשיב כמה פעמים שרוצים. אם לא יצא, חוזרים רגע על המילים ומנסים שוב. שום דבר לא יורד.</p><button class="pri big" id="exs">להתחיל</button><button class="big" id="exl">אחר כך</button>`;
    wireSay(root,""); root.querySelector("#exs").onclick=()=>start(root); root.querySelector("#exl").onclick=closeSheet; };
  const ask=root=>{ const q=openExam.q=Q[i], oir=q.kind==="oir", hear=r=>say(q.s.es,{...V,...(r?{rate:r}:{})}), mute=!canSpeak();
    root.innerHTML=`<div class="progress"><i style="width:${100*i/Q.length}%"></i></div><p class="muted" style="margin:4px 0">שאלה ${i+1} מתוך ${Q.length}</p>
      ${oir?`<div class="exh">${mute?`<div class="es gap" lang="es">${esc(q.s.es)}</div>`:`<button class="pri big" id="exp">${SPK} להשמיע שוב</button><button id="exw">לאט</button>`}</div>`:`<div class="es gap" lang="es">${swap(q.s,"_____")}</div><p class="muted" style="text-align:center">${esc(q.s.he)}</p>`}
      <h3>${q.ask}</h3><div class="col">${q.opts.map((o,j)=>`<button class="choice wide" data-x="${j}"><span ${o.es?'class="es" lang="es" dir="ltr"':""} style="font-size:18px">${esc(o.t)}</span></button>`).join("")}</div><div id="qres"></div>`;
    const P=root.querySelector("#exp"); if(P){ P.onclick=()=>hear(); root.querySelector("#exw").onclick=()=>hear(.65); hear(); }
    root.querySelectorAll("[data-x]").forEach(b=>b.onclick=()=>{ const ok=!!q.opts[+b.dataset.x].ok; root.querySelectorAll("[data-x]").forEach((z,j)=>{ z.disabled=true; if(q.opts[j].ok) z.classList.add("right"); }); if(ok){ good++; sfx("star"); } else { b.classList.add("wrongx"); miss.push(q); sfx("pop"); }
      root.querySelector("#qres").innerHTML=`<div class="msg them open" style="margin-top:10px"><div lang="es" dir="ltr">${full(q.s)}</div><div class="tr">${esc(q.s.he)}</div>${q.s.es===q.it.es?"":`<div class="muted" style="margin-top:4px"><bdi lang="es">${esc(q.it.es)}</bdi> = ${esc(q.it.he)}</div>`}</div><button class="pri big" id="qnext">${i+1>=Q.length?"לתוצאה":"הבא"}</button>`;
      hear(); const nx=root.querySelector("#qnext"); nx.onclick=()=>{ stopSpeak(); ++i>=Q.length?result(root):ask(root); }; nx.scrollIntoView({block:"nearest"}); }); $("sh-body").scrollTop=0; };
  const result=root=>{ if(good>=need()) return pass(); const st=lvState(); st.miss=miss.map(q=>q.it.id); saveG();
    root.innerHTML=`${sayBlock(who,"¡Casi! Repasamos un poco y probás de nuevo.","כמעט! חוזרות קצת ומנסות שוב.",false)}<p><b>${good} מתוך ${Q.length}.</b> צריך ${need()} כדי לעלות לרמה ${lv}. הנה מה שהתבלבל:</p><div class="list">${miss.map(q=>`<div class="it"><b class="es" lang="es">${esc(q.it.es)}</b><div class="muted">${esc(q.it.he)}</div></div>`).join("")}</div><button class="pri big" id="exr">חזרה קצרה ואז שוב</button><button class="big" id="exl">אחר כך</button>`;
    wireSay(root,""); say("¡Casi! Repasamos un poco y probás de nuevo.",V); root.querySelector("#exl").onclick=closeSheet; root.querySelector("#exr").onclick=()=>review(root,miss,0); };
  const review=(root,M,k)=>{ if(k>=M.length) return start(root); const q=M[k]; root.innerHTML=`<div class="progress"><i style="width:${100*k/M.length}%"></i></div><div class="fc"><div class="es" lang="es" style="font-size:26px">${esc(q.it.es)}</div><div class="he">${esc(q.it.he)}</div>${q.s.es===q.it.es?"":`<p class="es" lang="es" dir="ltr" style="font-size:19px;margin-bottom:4px">${full(q.s)}</p><p class="muted" style="margin:0">${esc(q.s.he)}</p>`}<button class="icon" id="exp">${SPK} להשמיע</button></div><button class="pri big" id="exn">${k+1>=M.length?"לבוחן":"הבנתי, הבאה"}</button>`;
    const hear=()=>say(q.s.es,{...V,rate:.8}); hear(); root.querySelector("#exp").onclick=hear; root.querySelector("#exn").onclick=()=>review(root,M,k+1); };
  openSheet(`הבוחן של רמה ${lv}`,"",intro); say("¿Lista para el examen?",V);
}

function openLevels(){
  const p=lvProgress(), next=lvInfo(p.lv+1);
  const near=Object.keys(S.cards).filter(k=>k.endsWith("|r")&&!mastered(S.cards[k])&&score(S.cards[k])>0).sort((a,b)=>score(S.cards[b])-score(S.cards[a])||S.cards[a].due-S.cards[b].due).map(k=>[itemById(k.split("|")[0]),S.cards[k]]).filter(x=>x[0]).slice(0,6);
  openSheet("הרמה שלי", `<div class="lvhead"><div class="badge">${p.lv}</div><div><div class="es" lang="es" style="font-size:24px">${esc(lvTitle(p.lv))}</div><div class="muted">${esc(lvHe(p.lv))}</div></div></div>${lvBarHTML(p)}
    ${examReady()?`<button class="pri big" id="exgo">🎓 לבוחן של רמה ${p.lv+1}</button>`:""}<p style="margin:6px 0"><b>${examReady()?`יש לך מספיק מילים לרמה ${p.lv+1}. נשאר רק הבוחן.`:`עוד ${p.left} מילים לרמה ${p.lv+1}, ואז בוחן קצר.`}</b> ${p.warm?`<span class="muted">${p.warm} מילים כבר בדרך (הפס הבהיר).</span>`:""}</p>
    <div class="qcard"><b>🎁 ברמה ${p.lv+1}: ${esc(next.gift)}</b><small class="muted">${esc(next.d)}</small>${gardenGift(p.lv+1)}</div>
    <p class="muted">מילה נספרת כשהיא מגיעה ל־8 נקודות: קל נותן 3, זכרתי 2, קשה 1, ושכחתי מוריד 2. תשובה נכונה במשחקים או מילה שכתבת נכון בשיחה נותנות עוד 1, פעם ביום. מילה שסימנת כמוכרת נספרת מיד. רמה שהגעת אליה לא יורדת אף פעם, גם אם מילים נחלשות.</p>
    <button class="pri big" id="lvstudy">לחזק מילים עכשיו</button>
    ${near.length?`<h3>הכי קרובות להיספר</h3><div class="list">${near.map(([it,c])=>`<div class="it"><button class="ghost icon" data-ln="${esc(it.id)}" style="padding:4px" aria-label="להשמיע">${SPK}</button><div><div class="es" lang="es" style="font-size:17px">${esc(it.es)}</div><div class="muted">${esc(it.he)}</div></div><small class="muted" style="text-align:center">${score(c)}/${GOAL} נק׳<br>${c.due<=dayAt(Date.now(),1)?"היום":fmtGap(c.due-Date.now())}</small></div>`).join("")}</div>`:""}
    <h3>כל הרמות</h3><div class="col">${LV().list.map((x,i)=>{ const lv=i+1, got=lv<=p.lv, nx=lv===p.lv+1; return `<div class="lvrow ${got?"got":""} ${nx?"nx":""}"><span class="lvn">${lv}</span><div><b lang="es">${esc(x.t)}</b> <span class="muted">${esc(x.he)}</span><br><small>${got||nx?(x.gift?esc(x.gift):"ההתחלה שלך"):"הפתעה"}</small></div><small class="muted">${got?"✓":lvNeed(lv)+" ⭐"}</small></div>`; }).join("")}<p class="muted">אחרי רמה 10 ממשיכים: כל ${LV().after} מילים עוד רמה ותיבת מטבעות.</p></div>
    <h3>אלבום החותמות</h3>${stampsHTML()}`,
  root=>{ root.querySelectorAll("[data-ln]").forEach(b=>b.onclick=()=>{ const it=itemById(b.dataset.ln); it&&say(it.es); }); root.querySelector("#exgo")?.addEventListener("click",openExam); root.querySelector("#lvstudy").onclick=()=>{ closeSheet(); enterRoom("teahouse"); setTimeout(()=>openReview(),400); }; });
}

// ================= islanders: everyone who walks around =================
const seedOf = s => { let h=2166136261; for(const c of s){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; };
function seeded(a,s){ let x=seedOf(s)||1; const r=()=>{ x^=x<<13; x>>>=0; x^=x>>>17; x^=x<<5; x>>>=0; return x/4294967296; }; a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
for(const l of Object.values(LANGS)) for(const i of (l.islanders||[])){ i.svg=ART.pet(i.look,"happy"); VP["i:"+i.n]={p:i.p,r:i.r,v:i.p>1.1?"airy":"buttery"}; }
Object.assign(VP,{pancho:{v:"glassy",p:1.15,r:1.05},olga:{v:"rounded",p:1.05,r:.95},gigi:{v:"airy",p:1.35,r:1},nelly:{v:"rounded",p:1.1,r:.95},zoe:{v:"glassy",p:1.25,r:1.05},farero:{v:"buttery",p:.7,r:.88}});
VP.coco={v:"buttery",p:.75,r:.9}; VP.quique={v:"glassy",p:1.2,r:1.1};
const RING=`<svg class="ring" viewBox="0 0 120 40"><ellipse cx="60" cy="20" rx="54" ry="16" fill="#ff8fab"/><path d="M14 11 l14 -5 l6 9 l-16 6z M60 4 h16 l-2 9 h-14z M106 11 l6 8 l-14 9 l-8 -7z M30 34 l10 -8 l14 2 l-4 8z M76 36 l-4 -8 l14 -2 l8 6z" fill="#fff"/><ellipse cx="60" cy="16" rx="34" ry="7" fill="#e0587e"/></svg>`;
let actors=[], lifeTok=0, talking=false, lastTalk=0, lastPet=Date.now(), lifeRoom=null;
const lifePaused = () => document.hidden||editMode||partyOpen()||$("sheet").classList.contains("on")||$("view-dict").classList.contains("on");
const pause = async (ms,tok) => { await wait(ms); while(tok===lifeTok&&lifePaused()) await wait(400); return tok===lifeTok; };
const eventToday = () => { const E=L.events; return E?E[Math.floor(dayStart(Date.now())/DAY)%E.length]:null; };
function castFor(id){
  if(!L.islanders||id.startsWith("visit-")) return [];
  if(homeKey(id)) return ["churro","pelusa"].filter(hasMascota).map(m=>({key:m,kind:"mascota",name:m==="churro"?"Churro":"Pelusa",svg:ART.mascota(m)}));
  const slot=dayKey(Date.now())+id+Math.floor(Date.now()/(2*HOUR)), host=ROOMS[id]?.npc?.id, ev=eventToday(), fest=ev&&ev.room===id;
  const ppl=seeded(L.islanders,slot).slice(0,fest?4:id==="map"?9:2).map(i=>({key:"i:"+i.n,kind:"isl",name:i.n,svg:i.svg}));
  const res=id==="barrio"?[]:seeded(Object.keys(L.people).filter(n=>n!==host),slot+"r").slice(0,id==="map"?3:1).map(n=>({key:n,kind:"res",name:ART.NPCS[n].name.replace(" la kitsune",""),svg:ART.NPCS[n].draw()}));
  return ppl.concat(res);
}
function busySpots(){ const R0=getRoom(room); const b=[petPos.slice(),...(R0?.spots||[]).map(s=>[s.x,s.y+5])]; if(R0?.npc) b.push([R0.npc.x,R0.npc.y]); $("spots").querySelectorAll("[data-spot]").forEach(e=>b.push([parseFloat(e.style.left),parseFloat(e.style.top)+5])); return b; }
function freeSpot(me){ if(room==="map") return islandSpot(me); const R0=getRoom(room), bs=busySpots().concat(actors.filter(a=>a!==me).map(a=>[a.x,a.y])); let best=null, bd=-1;
  for(let i=0;i<14;i++){ const x=10+Math.random()*80, y=clamp(R0.floor[0]+Math.random()*(R0.floor[1]-R0.floor[0]),room==="map"?24:0,94); const d=Math.min(99,...bs.map(([a,b])=>Math.hypot(a-x,(b-y)*1.5))); if(d>bd){ bd=d; best=[x,y]; } if(d>22) break; } return best; }
function addActor(c,x,y){ const el=document.createElement("button"); el.className="npc amb"+(c.kind==="mascota"?" pt":"")+(room==="pond"?" swim":""); el.dataset.who=c.key; el.style.left=x+"%"; el.style.top=y+"%"; el.innerHTML=`<span class="in">${c.svg}${room==="pond"?RING:""}</span><span class="nm" lang="es">${esc(c.name)}</span>`; $("spots").appendChild(el);
  const a={...c,x,y,el,busy:false}; actors.push(a); el.onclick=e=>{ e.stopPropagation(); if(editMode) return; tapActor(a); }; return a; }
function go(a,x,y){ const m=room==="map", d=m?Math.hypot((x-a.x)*MUNDO.W,(y-a.y)*MUNDO.H)/100:Math.hypot(x-a.x,y-a.y), t=Math.max(.5,d/(m?70:a.kind==="mascota"?26:17)); if(m) a.el.style.zIndex=zOf(y); a.el.style.transition=`left ${t}s linear,top ${t}s linear`; a.el.classList.add("walk"); a.el.querySelector(".in").style.transform=x>a.x&&a.key==="churro"?"scaleX(-1)":""; a.x=x; a.y=y; a.el.style.left=x+"%"; a.el.style.top=y+"%"; clearTimeout(a.h); a.h=setTimeout(()=>a.el.classList.remove("walk"),t*1000); return t*1000; }
function pop(a,em){ const s=document.createElement("span"); s.className="emo"; s.textContent=em; a.el.appendChild(s); setTimeout(()=>s.remove(),1900); }
function act(el,cls,ms){ const t=el.querySelector(".in")||el.querySelector(".flip")||el; t.classList.remove("a-wave","a-jump","a-dance","a-tango"); void t.offsetWidth; t.classList.add("a-"+cls); setTimeout(()=>t.classList.remove("a-"+cls),ms||1300); }
function spawnLife(){
  const keep=lifeRoom===room&&actors.length?Object.fromEntries(actors.map(a=>[a.key,[a.x,a.y]])):{}; const again=lifeRoom===room; lifeTok++; talking=false; actors=[]; lifeRoom=room; if(!pet()) return;
  for(const c of castFor(room)){ const p=keep[c.key]||freeSpot(); addActor(c,p[0],p[1]); }
  const tok=lifeTok; if(!again&&actors.length&&actors[0].kind!=="mascota") (async()=>{ if(!await pause(2400,tok)) return; const a=room==="map"?nearActor(petPos):rnd(actors.filter(x=>!x.busy)); if(!a) return; a.busy=true; const seen=(G.isl||{})[a.key]; const x=clamp(petPos[0]+(petPos[0]>50?-aside(22):aside(22)),10,90);
    if(await pause(go(a,x,clamp(petPos[1],...getRoom(room).floor)),tok)){ const n=pet().name; npcSay(a.el,rnd(seen?L.world.back:L.world.hi)(n),4500); act(a.el,"wave"); if(await pause(3500,tok)) a.busy=false; } })();
}
const recallWord = () => { const f=focusItems().filter(x=>x.es.length<=26&&x.he.length<=30); return f.length?rnd(f):null; };
function gossipFor(){ const th=[...new Set(focusItems().map(x=>x.t))]; const w=L.gossip.map(g=>[g,g.t.includes(room)?3:g.t.some(t=>th.includes(t))?3:g.t.includes("*")?1:0]).filter(x=>x[1]); let r=Math.random()*w.reduce((a,x)=>a+x[1],0); for(const [g,n] of w){ r-=n; if(r<=0) return g.l; } return w[0][0].l; }
async function chatter(){
  const free=shuffle(actors.filter(a=>!a.busy&&a.kind!=="mascota")); if(free.length<2) return; const a=room==="map"?nearActor(petPos):free[0], b=room==="map"?a&&nearActor([a.x,a.y],a,480):free[1], tok=lifeTok; if(!a||!b) return; talking=true; a.busy=b.busy=true; lastTalk=Date.now();
  const ok=await pause(go(b,clamp(a.x+(a.x>50?-aside(17):aside(17)),8,92),clamp(a.y+aside(2),...getRoom(room).floor)),tok);
  if(ok){ const w=Math.random()<.5?recallWord():null, W=L.world; const lines=w?[[0,...W.recall(w.he)],[1,...W.recallOk(w.es)],[0,...rnd(W.recallYes)]]:gossipFor(); if(w){ focusHit(w.id); lines[1][2]=w.he; }
    for(const [k,es,he] of lines){ const t=2300+es.length*45; npcSay(k?b.el:a.el,[es,he],t+500); act(k?b.el:a.el,"wave",700); if(!await pause(t,tok)) return; } a.busy=b.busy=false; }
  if(tok===lifeTok){ talking=false; lastTalk=Date.now(); } }
async function comeAndGo(){ const tok=lifeTok, isl=actors.filter(a=>a.kind==="isl"&&!a.busy), door=getRoom(room).spots.find(s=>s.id==="door"); if(!door) return; const dx=door.x, dy=clamp(door.y+4,...getRoom(room).floor);
  if(actors.length>3&&isl.length){ const a=rnd(isl); a.busy=true; npcSay(a.el,rnd(L.world.leave),2600); act(a.el,"wave"); if(!await pause(1800,tok)) return; if(!await pause(go(a,dx,dy),tok)) return; a.el.remove(); actors=actors.filter(x=>x!==a); }
  else { const out=L.islanders.filter(i=>!actors.some(a=>a.key==="i:"+i.n)); if(!out.length) return; const i=rnd(out), a=addActor({key:"i:"+i.n,kind:"isl",name:i.n,svg:i.svg},dx,dy); a.busy=true; npcSay(a.el,rnd(L.world.join),2600); if(!await pause(900,tok)) return; const p=freeSpot(a); if(await pause(go(a,p[0],p[1]),tok)) a.busy=false; } }
function lifeTick(){
  if(lifePaused()||!pet()) return; if(objCall()) return; const free=actors.filter(a=>!a.busy), r=Math.random();
  if(Date.now()-lastPet>45e3&&!$("pet").querySelector(".bubble")){ lastPet=Date.now(); const w=recallWord(); if(w){ petBubble(L.world.petRecall(w.es)[0],w.he,8000); focusHit(w.id); act($("pet"),"jump"); return; } }
  if(!free.length) return; const a=rnd(free);
  if(a.kind==="mascota"){ if(r<.4){ const p=freeSpot(a); go(a,p[0],p[1]); } else if(r<.46) npcSay(a.el,rnd(L.world.mascota[a.key]),3000); else if(r<.55) pop(a,a.key==="churro"?"🐾":"💤"); return; }
  if(!talking&&Date.now()-lastTalk>5000&&r<.4) chatter(); else if(r<.75){ const p=freeSpot(a); go(a,p[0],p[1]); } else if(r<.95) pop(a,rnd(L.world.think)); else if(room!=="map"&&!talking) comeAndGo();
}
setInterval(lifeTick,1500);
function tapActor(a){ sfx("pop"); lastPet=Date.now(); if(a.kind==="mascota"){ act(a.el,"jump"); pop(a,"❤️"); const l=rnd(L.world.mascota[a.key]); npcSay(a.el,l,3500); say(l[0],{who:"pet"}); G.fun=G.fun||{}; if(Date.now()-(G.fun.mascota||0)>20*MIN){ G.fun.mascota=Date.now(); bump("f",6); } return; }
  if(a.guest) return doEmote("baile"); const R0=getRoom(room); walkTo(clamp(a.x+(a.x>50?-aside(13):aside(13)),8,92),clamp(a.y+1,...R0.floor)); openIslander(a); }

// ---- multiple choice helper: today's words first ----
function pickQ(prev){ const f=focusItems(), base=L.vocab.filter(v=>v.l<=level()+1); const pool=f.length>=4?f:f.concat(shuffle(base).slice(0,12)); let t=rnd(pool); for(let i=0;i<8&&prev?.includes(t.id);i++) t=rnd(pool);
  const ok=x=>x.id!==t.id&&x.he!==t.he&&similarity(bareEs(x.es),bareEs(t.es))<.5; const near=shuffle(f.concat(base).filter(x=>ok(x)&&x.t===t.t)), any=shuffle(base.filter(ok)), o=[]; for(const x of near.concat(any)){ if(o.length>=2) break; if(!o.some(y=>y.he===x.he||bareEs(y.es)===bareEs(x.es))) o.push(x); } return {t, opts:shuffle([t,...o])}; }
function relOf(k){ G.isl=G.isl||{}; return G.isl[k]||(G.isl[k]={n:0,d:""}); }
function openIslander(a){
  const k=dayKey(Date.now()), rel=relOf(a.key), first=rel.d!==k, W=L.world, name=pet().name; let gift=null, turnN=0, prev=[];
  if(first){ rel.d=k; rel.n++; if(rel.n%3===0){ gift=rnd(TREATS); G.fridge[gift]=(G.fridge[gift]||0)+1; } if(a.kind==="res") addPts(a.key,1); saveG(); }
  const draw=root=>{ const help=turnN%2===0, st=help?null:rnd(L.smalltalk), q=help?pickQ(prev):null; if(q) prev.push(q.t.id);
    const line=help?rnd(W.helpAsk)(q.t.he):st.q, opts=help?q.opts.map(o=>({t:o.es,ok:o.id===q.t.id})):shuffle(st.o.map((t,i)=>({t,ok:i===0}))); let miss=0;
    root.innerHTML=`${gift?`<div class="task">🎁 ${esc(a.name)}: <bdi lang="es">${esc(W.gift[0])}</bdi> קיבלת ${esc(L.he(gift))}, זה במקרר.</div>`:""}${sayBlock(a.svg,line[0],line[1],false)}
      <h3>${help?"איך אומרים את זה?":"מה מתאים לענות?"}</h3><div class="col">${opts.map((o,i)=>`<button class="choice wide" data-io="${i}"><span class="es" lang="es" dir="ltr" style="font-size:18px">${esc(o.t)}</span></button>`).join("")}</div><div id="ires"></div>`;
    gift=null; wireSay(root,line[0]); if(S.settings.autoplay) say(line[0],{who:a.key});
    root.querySelectorAll("[data-io]").forEach(b=>b.onclick=()=>{ const o=opts[+b.dataset.io]; if(!o.ok){ miss++; b.classList.add("wrongx"); toast(W.helpNo[1]); return; }
      root.querySelectorAll("[data-io]").forEach(x=>x.disabled=true); b.classList.add("right"); if(help){ if(miss) meet(q.t.id); else credit(q.t.id); } const d=gday(); d.isl=(d.isl||0)+1; if(d.isl<=12) earn(miss?1:2,b); saveG(); const r=help?rnd(W.helpOk):st.r; turnN++;
      root.querySelector("#ires").innerHTML=`<div class="msg them open" style="margin-top:10px"><div class="who" lang="es">${esc(a.name)}</div><div lang="es" dir="ltr">${esc(r[0])}</div><div class="tr">${esc(r[1])}</div></div><div class="row" style="margin-top:10px"><button class="pri" id="imore">עוד קצת לדבר</button><button id="ibye">להמשיך להסתובב</button></div>`;
      say(help?o.t+". "+r[0]:r[0],{who:a.key}); root.querySelector("#imore").onclick=()=>draw(root); root.querySelector("#ibye").onclick=closeSheet; root.querySelector("#ires").scrollIntoView({block:"nearest"}); }); };
  openSheet(a.name, "", draw, ()=>{ if(turnN&&a.el.isConnected){ pop(a,"❤️"); act(a.el,"jump"); } });
}

// ================= quick emotes =================
function doEmote(id){ const e=L.emotes.find(x=>x.id===id); if(!e||(e.lv&&playerLv()<e.lv)) return; $("emenu").hidden=true; lastPet=Date.now();
  petBubble(e.es,e.he,4000); say(e.es,{who:"pet"}); const ms=e.party?6000:1300; act($("pet"),e.a,ms); if(e.party) SND.party=Date.now()+(id==="tango"?9000:7000); if(e.fire) fireworks();
  G.fun=G.fun||{}; if(Date.now()-(G.fun.emo||0)>15*MIN){ G.fun.emo=Date.now(); bump("f",5); act($("pet"),e.a,ms); }
  const tok=lifeTok, near=shuffle(actors.filter(a=>a.kind!=="mascota")); near.forEach((a,i)=>setTimeout(()=>{ if(tok!==lifeTok) return; act(a.el,e.a,ms); if(i<2) npcSay(a.el,e.re[i%e.re.length],3600); else pop(a,e.e); },700+i*650));
  actors.filter(a=>a.kind==="mascota").forEach(a=>{ act(a.el,"jump"); pop(a,"❤️"); }); const h=$("spots").querySelector("[data-npc]"); if(h) setTimeout(()=>h.isConnected&&act(h,e.a,ms),900); }
function renderEmotes(){ const m=$("emenu"); m.innerHTML=L.emotes.map(e=>{ const lock=e.lv&&playerLv()<e.lv; return `<button data-em="${e.id}" ${lock?"disabled":""} aria-label="${esc(e.he)}"><span>${lock?"🔒":e.e}</span><small lang="es">${lock?"רמה "+e.lv:esc(e.es.replace(/[¡!¿?]/g,"").split(" ").slice(-2).join(" "))}</small></button>`; }).join("")+`<button id="esnd" aria-label="צלילים"><span>${soundOn()?"🔊":"🔇"}</span><small>${soundOn()?"צלילים":"שקט"}</small></button>`;
  m.querySelectorAll("[data-em]").forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); doEmote(b.dataset.em); }); m.querySelector("#esnd").onclick=ev=>{ ev.stopPropagation(); toggleSound(); renderEmotes(); }; }
$("emo").onclick=e=>{ e.stopPropagation(); const m=$("emenu"); if(m.hidden) renderEmotes(); m.hidden=!m.hidden; };
function touchPet(){ lastPet=Date.now(); sfx("pop"); act($("pet"),"jump"); const l=rnd(L.world.petTouch); petBubble(l[0],l[1],3500); say(l[0],{who:"pet"}); const h=document.createElement("span"); h.className="emo"; h.textContent="❤️"; $("pet").appendChild(h); setTimeout(()=>h.remove(),1900); G.fun=G.fun||{}; if(Date.now()-(G.fun.touch||0)>15*MIN){ G.fun.touch=Date.now(); bump("f",4); act($("pet"),"jump"); } }
async function homeParty(){ const tok=lifeTok; if(actors.some(a=>a.guest)) return; SND.party=Date.now()+16e3; const d=document.createElement("div"); d.className="disco"; $("stage").appendChild(d); setTimeout(()=>d.remove(),16e3); petBubble(L.world.party[0],L.world.party[1],4000); say(L.world.party[0],{who:"pet"});
  const g=shuffle(Object.keys(L.people)).slice(0,4).map((n,i)=>{ const a=addActor({key:n,kind:"res",guest:true,name:ART.NPCS[n].name.replace(" la kitsune",""),svg:ART.NPCS[n].draw()},50,90); a.busy=true; go(a,[18,40,62,84][i],[74,70,70,76][i]); return a; });
  if(!await pause(2200,tok)) return; act($("pet"),"dance",12e3); g.forEach((a,i)=>{ act(a.el,"dance",12e3); if(i<2) setTimeout(()=>tok===lifeTok&&npcSay(a.el,rnd(L.emotes.find(x=>x.id==="baile").re),3500),i*2500); });
  G.fun=G.fun||{}; if(Date.now()-(G.fun.party||0)>HOUR){ G.fun.party=Date.now(); bump("f",20); } if(!await pause(12500,tok)) return; g.forEach(a=>{ npcSay(a.el,rnd(L.world.leave),2000); const t=go(a,50,92); setTimeout(()=>a.el.remove(),t); }); actors=actors.filter(a=>!a.guest); }

// ================= daily event and stamps =================
function stampsHTML(){ return `<div class="stamps">${L.events.map(e=>`<div class="${G.stamps?.[e.id]?"on":""}"><span>${G.stamps?.[e.id]?e.s:"?"}</span><small lang="es">${esc(e.es)}</small></div>`).join("")}</div>`; }
const buntingSVG = c => `<svg class="bunting" viewBox="0 0 360 60" preserveAspectRatio="none"><path d="M0 6 Q90 44 180 20 T360 8" stroke="#8a7486" stroke-width="2" fill="none"/>${Array.from({length:13},(_,i)=>{ const x=8+i*28, t=x/360, y=t<.5?6+38*Math.sin(t*2*Math.PI*.55):14+12*Math.cos(t*6); return `<path d="M${x-9} ${y} h18 l-9 20z" fill="${c[i%c.length]}"/>`; }).join("")}</svg>`;
function dressEvent(){ $("fest")?.remove(); const e=eventToday(); if(!e||e.room!==room) return; const f=document.createElement("div"); f.id="fest"; f.innerHTML=(e.night?`<div class="dusk"></div>`:"")+buntingSVG(e.c)+(calm()?"":Array.from({length:9},(_,i)=>`<span style="left:${6+i*11}%;animation-delay:-${i*1.7}s;animation-duration:${9+i%4*2}s">${e.fx[i%e.fx.length]}</span>`).join("")); $("spots").before(f); }
function openEvent(){
  const e=eventToday(), d=gday(); let n=0, good=0, prev=[]; const N=4, cast=castFor(e.room), who=()=>cast[n%cast.length];
  const intro=root=>{ root.innerHTML=`<div class="evt" style="--c:${e.c[0]}"><span>${e.s}</span><h2 class="es" lang="es">${esc(e.es)}</h2><p>${esc(e.he)}</p></div>${sayBlock(cast[0].svg,e.line[0],e.line[1],false)}<p>${N} שאלות קצרות עם המילים של היום, ומקבלים את החותמת ${e.s} לאלבום.</p><button class="pri big" id="ego">${d.ev?"לשחק שוב":"יאללה, משתתפת!"}</button><h3>אלבום החותמות</h3>${stampsHTML()}`; wireSay(root,e.line[0]); if(S.settings.autoplay) say(e.line[0],{who:cast[0].key}); root.querySelector("#ego").onclick=()=>ask(root); };
  const ask=root=>{ if(n>=N) return end(root); const q=pickQ(prev), a=who(), audio=n%2===1&&canSpeak(); prev.push(q.t.id); let miss=0;
    root.innerHTML=`<div class="progress"><i style="width:${100*n/N}%"></i></div><div class="say"><div class="who">${a.svg}</div><div class="txt">${audio?`<b>מה שמעת?</b><div class="row" style="margin-top:6px"><button class="pri icon" id="ehear">${SPK} להשמיע שוב</button></div>`:`<div class="muted">איך אומרים בספרדית</div><div style="font-size:24px;font-weight:700">${esc(q.t.he)}</div>`}</div></div><div class="col" style="margin-top:12px">${q.opts.map(o=>`<button class="choice wide" data-eo="${esc(o.id)}">${audio?`<span style="font-size:18px">${esc(o.he)}</span>`:`<span class="es" lang="es" dir="ltr" style="font-size:19px">${esc(o.es)}</span>`}</button>`).join("")}</div>`;
    if(audio){ say(q.t.es,{who:a.key}); root.querySelector("#ehear").onclick=()=>say(q.t.es,{who:a.key}); }
    root.querySelectorAll("[data-eo]").forEach(b=>b.onclick=()=>{ if(b.dataset.eo!==q.t.id){ miss++; b.classList.add("wrongx"); const w=q.opts.find(x=>x.id===b.dataset.eo); toast(`${ltr(w.es)} = ${w.he}`); return; }
      root.querySelectorAll("[data-eo]").forEach(x=>x.disabled=true); b.classList.add("right"); if(miss) meet(q.t.id); else credit(q.t.id); if(!miss) good++; sfx("star"); if(!audio) say(q.t.es,{who:a.key}); toast(`${ltr(q.t.es)} = ${q.t.he}`); n++; setTimeout(()=>{ if(root.contains(b)) ask(root); },1100); }); };
  const end=root=>{ const first=!d.ev; d.ev=1; G.stamps=G.stamps||{}; G.stamps[e.id]=(G.stamps[e.id]||0)+(first?1:0); const all=!G.album&&L.events.every(x=>G.stamps[x.id]); if(all) G.album=1; saveG(); confetti(60); sfx("level"); bump("f",12);
    root.innerHTML=`<div class="evt" style="--c:${e.c[0]}"><span class="stampin">${e.s}</span><h2 class="es" lang="es">¡Bravo!</h2><p>${good} מתוך ${N} בניסיון ראשון. ${first?"החותמת באלבום!":""}</p></div>${all?`<div class="task">🏆 האלבום מלא! קיבלת 100 מטבעות.</div>`:""}${stampsHTML()}<button class="pri big" id="eok">לחזור לחגיגה</button>`; root.querySelector("#eok").onclick=()=>{ closeSheet(); doEmote("baile"); }; earn((first?8:2)+(all?100:0),root.querySelector(".stampin")); say("¡Bravo!"); };
  openSheet(e.he, "", intro);
}

// ================= welcome: what is new today, and one small first step =================
function startSmall(){ closeSheet(); enterRoom("teahouse"); openReview(); sess={queue:buildQueue().slice(0,5),cur:null,done:0,small:true,gained:0,streak:0}; nextCard(); }
function openWelcome(then){
  const k=dayKey(Date.now()); G.welcome=k; saveG(); const h=new Date().getHours(), hi=h<5||h>=20?["¡Buenas noches!","ערב טוב!"]:h<13?["¡Buen día!","בוקר טוב!"]:["¡Buenas tardes!","צהריים טובים!"];
  const e=eventToday(), c=counts(), study=c.due+c.learning+c.newToday>0, p=lvProgress(), ga=gardenAlerts(), un=phoneUnread(), f=focusToday(); let next=null;
  const news=[]; if(un) news.push(["phone","📱",`${un} הודעות חדשות מהחברים`]); if(ga) news.push(["garden","",ga[0]]); for(const o of (L.obras||[])){ const st=G.obras?.[o.id]; if(st&&st.st==="building"&&Date.now()>=st.until) news.push(["obra","🔨",`רמון סיים לבנות את ${o.he}`]); }
  if(f.theme) news.push(["focus","📌",`המילים של היום: ${f.theme}`]);
  const gn=genteDue(); if(!genteAny()) news.push(["fotos","📸","חדש בחדר המשחקים: אני, את, הוא והיא, זכר, נקבה ורבים"]); else if(gn) news.push(["fotos","📸",gn===1?"צורה אחת מהתמונות מחכה לחזרה":`${gn} צורות מהתמונות מחכות לחזרה`]);
  const go=fn=>{ next=fn; closeSheet(); };
  openSheet("היום באי", `${sayBlock(petMini(),`${hi[0]} ¿Qué hacemos hoy?`,`${hi[1]} מה עושים היום?`,false)}
    <button class="evt" id="wev" style="--c:${e.c[0]}"><span>${e.s}</span><b class="es" lang="es">${esc(e.es)}</b><small>${esc(e.he)}. לחיצה לוקחת אותך לשם</small></button>
    <button class="pri big" id="wgo">${study?"להתחיל בקטן: 5 כרטיסים":"לקפוץ לחגיגה"}</button><p class="muted" style="text-align:center;margin:4px 0 12px">${study?(gday().small?"":"בערך שתי דקות, ו-5 מטבעות מתנה"):"סיימת את החזרות של היום"}</p>
    ${lvBarHTML(p)}<p class="muted" style="margin:4px 0 10px">${p.left?`עוד ${p.left} מילים לרמה ${p.lv+1}: ${esc(lvInfo(p.lv+1).gift)}`:"🎁 מחכה לך עלייה ברמה!"}</p>
    <div class="col">${news.map(([a,i,t])=>`<button class="choice wide" data-wn="${a}">${i} ${esc(t)}</button>`).join("")}</div>`,
  root=>{ wireSay(root,hi[0]); root.querySelector("#wev").onclick=()=>go(()=>enterRoom(e.room)); root.querySelector("#wgo").onclick=()=>go(study?startSmall:()=>enterRoom(e.room));
    root.querySelectorAll("[data-wn]").forEach(b=>b.onclick=()=>go({phone:()=>openPhone(),garden:()=>enterRoom("home-jardin"),obra:()=>openObras(),focus:()=>openFocus(),fotos:()=>{ enterRoom("juegos"); openFotos(); }}[b.dataset.wn])); },
  ()=>{ if(next) next(); then&&then(!!next); });
}
const needWelcome = () => !!pet()&&!!L.events&&G.welcome!==dayKey(Date.now());

// ================= plaza: Memotest =================
function openMemo(){ let cards=[], open=[], done=0, moves=0, lock=false;
  const deal=()=>{ const w=gameWords(6);
    cards=shuffle(w.flatMap(x=>[{id:x.id,k:"es",t:x.es},{id:x.id,k:"he",t:x.he}])); open=[]; done=0; moves=0; lock=false; };
  const draw=root=>{ root.innerHTML=`${sayBlock(ART.NPCS.coco.draw(),...(done>=6?L.memo.end:L.memo.hi),false)}<div class="memo">${cards.map((c,i)=>{ const up=open.includes(i)||c.ok; return `<button data-mc="${i}" class="${up?"up":""} ${c.ok?"ok":""}" ${c.ok?"disabled":""} aria-label="${up?esc(c.t):"קלף הפוך"}">${up?`<span ${c.k==="es"?'lang="es" class="es"':""}>${esc(c.t)}</span>`:"🍥"}</button>`; }).join("")}</div><p class="muted">זוג = מילה בספרדית והתרגום שלה · ${moves} ניסיונות</p>${done>=6?`<button class="pri big" id="magain">עוד סיבוב</button>`:""}`;
    wireSay(root,L.memo.hi[0]); root.querySelector("#magain")?.addEventListener("click",()=>{ deal(); draw(root); });
    root.querySelectorAll("[data-mc]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.mc; if(lock||open.includes(i)) return; sfx("pop"); open.push(i); const c=cards[i]; if(c.k==="es") say(c.t,{who:"coco"}); if(open.length<2) return draw(root); moves++; const [a,z]=open.map(j=>cards[j]);
      if(a.id===z.id){ a.ok=z.ok=true; open=[]; done++; credit(a.id); draw(root); sfx("star"); if(done>=6){ const d=gday(); d.memo=(d.memo||0)+1; saveG(); bump("f",12); confetti(50); earn(d.memo<=3?6:1,root.querySelector("#magain")); setTimeout(()=>say(L.memo.end[0],{who:"coco"}),900); } }
      else { lock=true; draw(root); setTimeout(()=>{ open=[]; lock=false; if(root.querySelector(".memo")) draw(root); },1300); } }); };
  deal(); openSheet("Memotest: משחק הזיכרון","",root=>{ draw(root); if(S.settings.autoplay) say(L.memo.hi[0],{who:"coco"}); }); }

// ================= word games =================
// Words for a round: today's first, then what she already studies, then easy ones.
function gameWords(n,max=22){ const fit=x=>x&&x.es&&x.he&&x.es.length<=max&&x.he.length<=max, seen=shuffle(Object.keys(S.cards).filter(k=>k.endsWith("|r")).map(k=>itemById(k.split("|")[0])).filter(fit)), f=shuffle(focusItems().filter(fit)), out=[];
  for(const x of (G.gsrc==="todas"?seen.concat(f):f.concat(seen)).concat(shuffle(L.vocab.filter(v=>v.l===1&&fit(v))))){ if(out.length>=n) break; if(!out.some(y=>y.id===x.id||sameMeaning(y,x)||norm(y.es)===norm(x.es))) out.push(x); } return out; }
const pay = (key,a,b,el) => { const d=gday(), k="g_"+key; d[k]=(d[k]||0)+1; saveG(); bump("f",12); earn(d[k]<=3?a:b,el); };
const srcHTML = () => `<div class="chips" style="margin:10px 0">${[["hoy","המילים של היום"],["todas","כל מה שאני לומדת"]].map(([k,t])=>`<button data-src="${k}" aria-pressed="${(G.gsrc||"hoy")===k}">${t}</button>`).join("")}</div>`;
const wireSrc = (root,redo) => root.querySelectorAll("[data-src]").forEach(b=>b.onclick=()=>{ G.gsrc=b.dataset.src; saveG(); redo(); });
const zoe = () => ART.NPCS.zoe.draw();
function openJuegos(){ const J=L.juegos;
  openSheet("משחקי מילים","",function draw(root){ root.innerHTML=`${sayBlock(zoe(),...J.hi,false)}${srcHTML()}<div class="col">${[["fotos","📸","מי בתמונה? אני, את, הוא, היא, אנחנו, הם והן"],["tarjetas","🃏","רואים מילה, נזכרים בתרגום, הופכים"],["arrastrar","🧲","גוררים כל מילה לתרגום שלה"],["memo","🍥","מוצאים זוגות: מילה והתרגום שלה"]].map(([k,e,d])=>`<button class="choice wide" data-jg="${k}" style="display:flex;flex-direction:row;gap:12px;align-items:center"><span style="font-size:34px">${e}</span><span><b class="es" lang="es">${esc(J[k][0])}</b> · ${esc(J[k][1])}<br><small class="muted">${d}</small></span></button>`).join("")}</div>`;
    wireSay(root,J.hi[0]); wireSrc(root,()=>draw(root)); root.querySelectorAll("[data-jg]").forEach(b=>b.onclick=()=>({fotos:openFotos,tarjetas:openTarjetas,arrastrar:openArrastrar,memo:openMemo})[b.dataset.jg]()); });
  say(J.hi[0],{who:"zoe"}); }
function gameEnd(root,text,key,again){ const J=L.juegos; confetti(50); sfx("level"); root.innerHTML=`${sayBlock(zoe(),...J.bien,false)}<p>${text}</p><button class="pri big" id="jag">עוד סיבוב</button><button class="big" id="jot">משחק אחר</button>`; wireSay(root,J.bien[0]); say(J.bien[0],{who:"zoe"}); pay(key,6,1,root.querySelector("#jag")); root.querySelector("#jag").onclick=again; root.querySelector("#jot").onclick=openJuegos; }
// ================= photos: pronouns, verbs and masculine / feminine / plural =================
// Each form (L.gente.formas) has its own breaks, like a card (sched), kept in G.gente. A round brings what is due, then up to 4 new forms.
const genteAny = () => Object.keys(G.gente?.[G.lang]||{}).length>0;
const genteCards = () => { const g=G.gente=G.gente||{}; return g[G.lang]||(g[G.lang]={}); };
const genteOpen = (c,now=Date.now()) => !!c&&(c.ivl?c.due<dayAt(now,1):c.due<=now+20*MIN);
function genteDue(){ const C=G.gente?.[G.lang]||{}; return L.gente.formas.filter(f=>genteOpen(C[f[0]])).length; }
// a right answer counts only when the form is due, so many rounds in one day do not push it away; a mistake always counts
function genteGrade(id,ok){ const C=genteCards(), c=C[id], now=Date.now(); if(c&&ok&&!genteOpen(c,now)) return; C[id]=sched(c||{},ok?3:1,now); saveG(); }
const genteStars = id => { const c=genteCards()[id]; return !c?0:mastered(c)?3:c.ivl>=2?2:1; };
function genteRound(n=8){ const C=genteCards(), ids=L.gente.formas.map(f=>f[0]), due=ids.filter(i=>genteOpen(C[i])).sort((a,b)=>C[a].due-C[b].due).slice(0,n), nw=ids.filter(i=>!C[i]).slice(0,Math.min(4,n-due.length));
  const base=due.concat(nw), weak=ids.filter(i=>C[i]&&!base.includes(i)).sort((a,b)=>score(C[a])-score(C[b])), out=base.slice(), more=shuffle(base).concat(weak); for(let i=0;out.length<n;i++) out.push(more[i%more.length]);
  // the new ones first, in order, then everything mixed
  return nw.concat(shuffle(out.filter((x,i)=>!(nw.includes(x)&&out.indexOf(x)===i)))); }
// Spanish pieces inside a Hebrew line keep their direction
const mixHTML = t => esc(t).replace(/[A-Za-zÁÉÍÓÚÑáéíóúñü][A-Za-zÁÉÍÓÚÑáéíóúñü ,.]*[A-Za-zÁÉÍÓÚÑáéíóúñü]|[A-Za-zé]/g,m=>`<bdi lang="es"><b>${m}</b></bdi>`);
// who speaks and who is in the photo, for a pronoun; g = form of the people in it: 0 he, 1 she, 2 they (men or mixed), 3 they (women)
function fotoScene(p,g){ const Q=L.gente.quien, pl=g>1, girl=g%2===1, sp=p==="yo"?rnd(girl?Q.f:Q.m):rnd(Q.m.concat(Q.f)); let who=sp, in_=[];
  const f=shuffle(Q.f.filter(x=>x!==sp)), m=shuffle(Q.m.filter(x=>x!==sp));
  if(p==="yo") in_=[sp]; else if(p==="vos") in_=["yo"]; else if(p==="él") in_=[m[0]]; else if(p==="ella") in_=[f[0]];
  else if(p==="nosotras"){ who=rnd(Q.f); in_=[who,rnd(Q.f.filter(x=>x!==who))]; } else if(p==="nosotros"){ const o=rnd(Q.m); who=rnd(Q.f.concat(Q.m).filter(x=>x!==o)); in_=[who,o]; }
  else if(p==="ustedes") in_=["yo",girl?f[0]:m[0]]; else if(p==="ellas") in_=f.slice(0,2); else in_=[m[0],Math.random()<.5?f[0]:m[1]];
  const nm=n=>L.people[n].he, sf=Q.f.includes(who), o=in_.filter(x=>x!==who&&x!=="yo").map(nm), self=sf?"עצמה":"עצמו", talk=sf?"מדברת":"מדבר";
  const cap=p==="yo"?`${nm(who)} ${talk} על ${self}`:p==="vos"?`${nm(who)} ${talk} אלייך`:p==="ustedes"?`${nm(who)} ${talk} אלייך ואל ${o[0]}`:/^nos/.test(p)?`${nm(who)} ${talk} על ${self} ועל ${o[0]}`:`${nm(who)} ${sf?"מספרת":"מספר"} לך על ${o.join(" ועל ")}`;
  return {who,in_,cap}; }
const fotoG = (p,girl) => ({yo:girl?1:0,vos:1,"él":0,ella:1,nosotras:3,nosotros:2,ellos:2,ellas:3,ustedes:girl?3:2})[p];
const cap1 = t => t[0].toUpperCase()+t.slice(1);
function fotoNoun(art){ const X=L.gente, fem=/^la/.test(art), ok=v=>{ const m=/^(el|la) (\S+)$/.exec(v.es||""); return m&&(m[1]==="la")===fem&&X.contables.has(m[2]); }, f=focusItems().filter(ok), seen=L.vocab.filter(v=>ok(v)&&S.cards[v.id+"|r"]), easy=L.vocab.filter(v=>ok(v)&&v.l<=2); return rnd(f.length&&Math.random()<.7?f:seen.length>3&&Math.random()<.6?seen:easy); }
// One question for a form: {es: sentence with ___, w: the missing word, he, opts, cap, who, in_ | v}
function fotoQ(id){ const X=L.gente, [k,a]=id.split(":"), girl=Math.random()<.5;
  if(k==="n"||k==="c"){ const art=k==="n"?a:rnd(["el","la","los","las"]), v=fotoNoun(art), pl=/s$/.test(art), b=v.es.split(" ")[1], w=pl?X.plural(b):b, base={v,n:pl?3:1,who:"zoe",cap:`${v.he}, ${pl?"רבים":"יחיד"}`};
    if(k==="n") return {...base,id,es:`___ ${w}`,w:art,full:`${art} ${w}`,he:v.he+(pl?" (רבים)":""),opts:["el","la","los","las"]};
    const live=v.t==="חיות", [j,jh]=rnd(X.cosas.filter(c=>!live||!c[2])), r=j.slice(0,-1), F=[r+"o",r+"a",r+"os",r+"as"], q=F[(pl?2:0)+(/^la/.test(art)?1:0)]; return {...base,id,es:`${art} ${w} ___`,w:q,full:`${art} ${w} ${q}`,he:`${v.he} + ${jh}${pl?" (רבים)":""}`,ask:`${j} = ${jh}`,opts:F}; }
  const all=Object.keys(X.per), p=k==="p"?a:k==="v"?rnd(all.filter(x=>X.per[x][1]===+a)):a==="e"?rnd(all):rnd([["yo","él"],["yo","ella","vos"],["nosotros","ellos","ustedes"],["nosotras","ellas","ustedes"]][+a]);
  const g=k==="a"&&a!=="e"?+a:fotoG(p,girl), sc=fotoScene(p,g), col=X.per[p][1], hp=p==="ustedes"&&g===3?"אתן":X.per[p][0], P=cap1(p);
  if(k==="a"){ const A=rnd(a==="e"?X.igual:X.adj), w=A.es[g]; return {...sc,id,es:`${P} ${A.v[col]} ___.`,w,full:`${P} ${A.v[col]} ${w}.`,he:`${hp} ${A.he[g]}.`,ask:`${A.es[0]} = ${A.he[0]}`,opts:uniq(A.es)}; }
  const v=rnd(X.verbos), he=[hp,v.he[g],v.hr].filter(Boolean).join(" ")+".", full=`${P} ${v.f[col]} ${v.r}.`;
  if(k==="v") return {...sc,id,es:`${P} ___ ${v.r}.`,w:v.f[col],full,he,hint:he,opts:[v.f[col],...shuffle(v.f.filter((_,i)=>i!==col)).slice(0,3)]};
  const near={"él":"ella",ella:"él",nosotros:"nosotras",nosotras:"nosotros",ellos:"ellas",ellas:"ellos",ustedes:"ellos",vos:"yo",yo:"vos"}[p]; return {...sc,id,es:`___ ${v.f[col]} ${v.r}.`,w:p,full,he,opts:[p,near,...shuffle(all.filter(x=>x!==p&&x!==near)).slice(0,2)]}; }
function fotoHTML(q){ if(q.v){ const k=Object.keys(L.names).find(k=>L.names[k][0]===q.v.es&&ART.ITEMS[k]); return `<div class="foto"><div class="polas">${`<figure class="pola cosa">${k?ART.ITEMS[k]:`<span lang="es">${esc(q.v.es.split(" ")[1])}</span>`}</figure>`.repeat(q.n)}</div><p>${esc(q.cap)}</p></div>`; }
  const fem=n=>n==="yo"||L.gente.quien.f.includes(n);
  return `<div class="foto"><div class="polas">${q.in_.map(n=>`<figure class="pola ${fem(n)?"ella":"el"}">${n==="yo"?petMini():ART.NPCS[n].draw()}<figcaption>${n==="yo"?"את":esc(L.people[n].he)}</figcaption></figure>`).join("")}</div><p>${esc(q.cap)}</p></div>`; }
function openFotos(){ const X=L.gente, rule=id=>X.formas.find(f=>f[0]===id)[2]; let Q=[], i=0, N=8, good=0, last="";
  const intro=root=>{ stopListen(); const st=X.formas.filter(f=>genteStars(f[0])).length, d=genteDue(); root.innerHTML=`${sayBlock(zoe(),...X.hi,false)}<p>מסתכלים מי מדבר ועל מי, ובוחרים את המילה: אני, את, הוא, היא, אנחנו, הם והן. אחר כך גם הפועל, וזכר, נקבה ורבים.</p><button class="pri big" id="fgo">${d?`להתחיל (${d} מחכות לחזרה)`:"להתחיל"}</button><button class="big" id="falb">📖 האלבום: כל הצורות בטבלה</button><p class="muted">${st} מתוך ${X.formas.length} צורות כבר באלבום.</p>`;
    wireSay(root,X.hi[0]); root.querySelector("#fgo").onclick=()=>start(root); root.querySelector("#falb").onclick=openAlbum; };
  const start=root=>{ Q=genteRound(N).map(id=>({id})); i=0; good=0; ask(root); };
  const ask=root=>{ stopListen(); const it=Q[i], fresh=!genteCards()[it.id]; let q; do q=fotoQ(it.id); while(q.full===last); last=q.full; openFotos.q=q; const opts=shuffle(q.opts), gap=q.es.split("___"); let miss=0; if(q.who&&q.who!=="zoe") speakerCtx=q.who;
    root.innerHTML=`<div class="progress"><i style="width:${100*i/Q.length}%"></i></div>${fresh?`<div class="note"><b>חדש!</b> ${mixHTML(rule(it.id))}</div>`:""}${fotoHTML(q)}<div class="globo" lang="es" dir="ltr">${esc(gap[0])}<span class="hueq">?</span>${esc(gap[1])}</div>${q.hint?`<p class="muted" style="text-align:center">${esc(q.hint)}</p>`:q.ask?`<p class="muted" style="text-align:center">${mixHTML(q.ask)}</p>`:""}<div class="choices" style="grid-template-columns:1fr 1fr">${opts.map((o,j)=>`<button class="choice" data-fo="${j}"><span class="es" lang="es" dir="ltr" style="font-size:19px">${esc(o)}</span></button>`).join("")}</div><div id="fres"></div>`;
    $("sh-body").scrollTop=0;
    root.querySelectorAll("[data-fo]").forEach(b=>b.onclick=()=>{ if(opts[+b.dataset.fo]!==q.w){ miss++; b.classList.add("wrongx"); b.disabled=true; sfx("pop"); if(miss===1){ genteGrade(it.id,false); if(!it.again) Q.splice(Math.min(i+3,Q.length),0,{id:it.id,again:1}); if(!fresh) root.querySelector("#fres").innerHTML=`<div class="note" style="margin-top:10px">${mixHTML(rule(it.id))}</div>`; } return; }
      root.querySelectorAll("[data-fo]").forEach(x=>x.disabled=true); b.classList.add("right"); const h=root.querySelector(".hueq"); h.textContent=h.previousSibling?.textContent?q.w:/[.]$/.test(q.es)?cap1(q.w):q.w; h.classList.add("ok"); sfx("star");
      if(!miss){ if(!it.again){ good++; genteGrade(it.id,true); } } if(q.v&&!miss) credit(q.v.id); const pw=q.id[0]==="p"&&wordFor(q.w); if(pw&&!miss) credit(pw.id);
      const V={who:q.who}; say(q.full,V); i++; root.querySelector("#fres").innerHTML=`<div class="msg them open" style="margin-top:10px"><div lang="es" dir="ltr">${esc(q.full)}</div><div class="tr">${esc(q.he)}</div></div><div class="row" style="margin-top:8px">${canSpeak()?`<button class="icon" id="fsay">${SPK} שוב</button>`:""}${canListen()?`<button class="icon" id="fmic">${MIC} להגיד בקול</button>`:""}</div><button class="pri big" id="fnext">${i>=Q.length?"סיום":"הבא"}</button>`;
      const nx=root.querySelector("#fnext"), mic=root.querySelector("#fmic"); root.querySelector("#fsay")?.addEventListener("click",()=>say(q.full,V)); nx.onclick=()=>i>=Q.length?end(root):ask(root); nx.scrollIntoView({block:"nearest"});
      if(mic) mic.onclick=()=>{ stopSpeak(); mic.textContent="מקשיבה…"; let done=false; listen(t=>{ if(done||!root.contains(mic)) return; done=true; stopListen(); const ok=similarity(t,q.full)>=.7; mic.innerHTML=`${MIC} ${ok?"מצוין!":"עוד פעם"}`; toast(ok?"בדיוק ככה! "+ltr(q.full):"שמעתי: "+ltr(t)); if(ok){ sfx("star"); earn(1,mic); } }, t=>{ if(!done) mic.textContent="…"+t; }, st=>{ if(st==="idle"&&!done&&root.contains(mic)) mic.innerHTML=`${MIC} להגיד בקול`; }); }; }); };
  const end=root=>{ stopListen(); const st=X.formas.filter(f=>genteStars(f[0])).length; confetti(50); sfx("level"); root.innerHTML=`${sayBlock(zoe(),...X.bien,false)}<p>${good} מתוך ${N} בניסיון ראשון. באלבום שלך ${st} מתוך ${X.formas.length} צורות. מה שהתבלבל יחזור מהר, ומה שידעת יחזור בעוד כמה ימים.</p><button class="pri big" id="fag">עוד סיבוב</button><button class="big" id="falb">📖 האלבום</button><button class="big" id="fot">משחק אחר</button>`; wireSay(root,X.bien[0]); say(X.bien[0],{who:"zoe"}); pay("fotos",6,1,root.querySelector("#fag")); root.querySelector("#fag").onclick=()=>start(root); root.querySelector("#falb").onclick=openAlbum; root.querySelector("#fot").onclick=openJuegos; };
  openSheet("מי בתמונה?","",intro,stopListen); if(S.settings.autoplay) say(X.hi[0],{who:"zoe"}); }
// the album: every form in one table, with stars for what already stays
function openAlbum(){ const X=L.gente, star=id=>{ const n=genteStars(id); return `<span class="fst" aria-label="${n} מתוך 3 כוכבים">${"★".repeat(n)}${"☆".repeat(3-n)}</span>`; }, es=t=>/[א-ת]/.test(t)||!t?esc(t):`<button class="ghost" data-fs="${esc(t.replace(" / ",", ").replace("nosotros/as","nosotros, nosotras").replace("ellos/as","ellos, ellas"))}"><bdi lang="es">${esc(t)}</bdi></button>`;
  const grid=(T,d)=>`<div class="tabla"><table dir="${d}">${T.map((r,i)=>`<tr>${r.map((c,j)=>i&&j?`<td>${es(c)}</td>`:`<th>${es(c)}</th>`).join("")}</tr>`).join("")}</table></div>`, mine=k=>`<div class="fmine">${X.formas.filter(f=>k.includes(f[0].split(":")[0])).map(f=>`<span><bdi lang="es">${esc(f[1])}</bdi> ${star(f[0])}</span>`).join("")}</div>`;
  openSheet("📖 האלבום",`${sayBlock(zoe(),...X.album,false)}<p class="muted">לחיצה על מילה בספרדית משמיעה אותה.</p><h3>מי? כינויי גוף</h3><div class="list">${X.tabla.map(([p,he,e,eh])=>`<div class="it"><button class="ghost icon" data-fs="${esc(p+". "+e)}" aria-label="להשמיע ${esc(p)}" style="padding:4px">${SPK}</button><div><div><b class="es" lang="es" style="font-size:18px">${esc(p)}</b> · ${esc(he)}</div><div class="muted"><bdi lang="es">${esc(e)}</bdi><br>${esc(eh)}</div></div>${X.per[p]?star("p:"+p):""}</div>`).join("")}</div>
    <p class="note">${mixHTML("tú היא הצורה של vos במקומות אחרים, ו־vosotros נאמר רק בספרד. בארגנטינה לא צריך אותן, רק להכיר.")}</p><h3>הפועל לפי מי שמדברים עליו</h3>${grid(X.conj,"ltr")}${mine("v")}<h3>זכר, נקבה ורבים</h3>${grid(X.gen,"rtl")}${mine("nac")}<button class="pri big" id="fpl">לשחק עם התמונות</button>`,
  root=>{ wireSay(root,X.album[0]); root.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>say(b.dataset.fs,{who:"zoe"})); root.querySelector("#fpl").onclick=openFotos; }); }
// cards: see one side, remember the other, flip. What was forgotten comes back until it is known.
function openTarjetas(){ let Q=[], N=0, known=0, first=0, again=new Set();
  const start=root=>{ const dir=G.gdir||"es"; Q=gameWords(10,40).map((it,i)=>({it,es:dir==="es"||dir==="mix"&&i%2===0})); N=Q.length; known=first=0; again=new Set(); card(root); };
  const card=root=>{ if(!Q.length) return gameEnd(root,`${N} מילים, ${first} מהן ידעת מיד.`,"tarj",()=>start(root)); const q=Q[0]; let up=false;
    root.innerHTML=`<div class="chips">${[["es","ספרדית ← עברית"],["he","עברית ← ספרדית"],["mix","מעורבב"]].map(([k,t])=>`<button data-gd="${k}" aria-pressed="${(G.gdir||"es")===k}">${t}</button>`).join("")}</div>${srcHTML()}<div class="progress"><i style="width:${100*known/N}%"></i></div>
      <button class="flipc" id="fl" aria-label="להפוך את הקלף"><span class="in"><span class="side f">${q.es?`<span class="es" lang="es" dir="ltr">${esc(q.it.es)}</span><small>מה זה בעברית?</small>`:`<span>${esc(q.it.he)}</span><small>איך אומרים בספרדית?</small>`}</span><span class="side b">${q.es?`<span>${esc(q.it.he)}</span>`:`<span class="es" lang="es" dir="ltr">${esc(q.it.es)}</span>`}<small>${q.es?`<bdi lang="es">${esc(q.it.es)}</bdi>`:esc(q.it.he)}</small></span></span></button>
      <div id="fb"><p class="muted" style="text-align:center">נזכרים בלב, ואז לוחצים על הקלף</p></div><p class="muted" style="text-align:center">מילה שידעת מיד מקבלת נקודה בבית התה, פעם ביום.</p>`;
    if(q.es) say(q.it.es); wireSrc(root,()=>start(root)); root.querySelectorAll("[data-gd]").forEach(b=>b.onclick=()=>{ G.gdir=b.dataset.gd; saveG(); start(root); });
    root.querySelector("#fl").onclick=()=>{ if(up){ say(q.it.es); return; } up=true; sfx("pop"); root.querySelector("#fl").classList.add("up"); meet(q.it.id); say(q.it.es);
      root.querySelector("#fb").innerHTML=`<div class="row" style="flex-wrap:nowrap;margin-top:12px"><button id="fno" style="flex:1;min-height:56px">עוד לא, תחזירי</button><button class="pri" id="fyes" style="flex:1;min-height:56px">ידעתי!</button></div>`;
      root.querySelector("#fyes").onclick=()=>{ Q.shift(); known++; if(!again.has(q.it.id)){ first++; credit(q.it.id); } sfx("star"); card(root); }; root.querySelector("#fno").onclick=()=>{ Q.shift(); again.add(q.it.id); Q.splice(Math.min(3,Q.length),0,q); card(root); }; }; };
  openSheet("כרטיסיות","",start); }
// drag each word onto its translation; tapping one and then the other works too
function openArrastrar(){ const ROUNDS=3; let r=0, miss=0, W=[];
  const start=root=>{ r=0; miss=0; W=gameWords(15); round(root); };
  const round=root=>{ const P=W.slice(r*5,r*5+5); if(r>=ROUNDS||P.length<2) return gameEnd(root,`${Math.min(W.length,ROUNDS*5)} מילים, ${miss} טעויות.`,"arr",()=>start(root)); const esFirst=r%2===0, A=shuffle(P), B=shuffle(P), txt=(x,es)=>es?`<span class="es" lang="es" dir="ltr">${esc(x.es)}</span>`:`<span dir="rtl">${esc(x.he)}</span>`; let left=P.length, sel=null; const bad=new Set();
    root.innerHTML=`${srcHTML()}<div class="progress"><i style="width:${100*r/ROUNDS}%"></i></div><p class="muted">גררי כל מילה ${esFirst?"בספרדית לתרגום שלה":"בעברית למילה בספרדית"}. אפשר גם ללחוץ על אחת ואז על השנייה.</p><div class="unir" dir="ltr"><div>${A.map(x=>`<button class="ficha" data-a="${esc(x.id)}">${txt(x,esFirst)}</button>`).join("")}</div><div>${B.map(x=>`<button class="hueco" data-b="${esc(x.id)}">${txt(x,!esFirst)}</button>`).join("")}</div></div>`;
    wireSrc(root,()=>start(root)); const pick=el=>{ sel?.classList.remove("sel"); sel=el; el?.classList.add("sel"); };
    const drop=(a,b)=>{ pick(null); a.style.transform=""; if(!b||b.classList.contains("ok")) return; const it=P.find(x=>x.id===a.dataset.a), to=P.find(x=>x.id===b.dataset.b);
      if(it!==to){ miss++; sfx("pop"); b.classList.add("wrongx"); setTimeout(()=>b.classList.remove("wrongx"),500); bad.add(it.id); toast(`${ltr(to.es)} = ${to.he}`); return; }
      a.classList.add("ok"); a.disabled=true; b.classList.add("ok"); b.innerHTML=txt(it,true)+txt(it,false); if(bad.has(it.id)) meet(it.id); else credit(it.id); sfx("star"); say(it.es,{who:"zoe"}); if(!--left){ r++; setTimeout(()=>root.contains(b)&&round(root),1300); } };
    root.querySelectorAll(".ficha").forEach(a=>{ let d=null; a.onpointerdown=e=>{ if(a.disabled) return; d={x:e.clientX,y:e.clientY,on:false}; a.setPointerCapture(e.pointerId); if(esFirst) say(P.find(x=>x.id===a.dataset.a).es,{who:"zoe"}); };
      const over=e=>[...root.querySelectorAll(".hueco:not(.ok)")].find(b=>{ const q=b.getBoundingClientRect(); return e.clientX>q.left-8&&e.clientX<q.right+8&&e.clientY>q.top-4&&e.clientY<q.bottom+4; });
      a.onpointermove=e=>{ if(!d) return; const x=e.clientX-d.x, y=e.clientY-d.y; if(!d.on&&Math.hypot(x,y)<6) return; d.on=true; a.classList.add("drag"); a.style.transform=`translate(${x}px,${y}px)`; const o=over(e); root.querySelectorAll(".hueco").forEach(b=>b.classList.toggle("over",b===o)); };
      const end=e=>{ if(!d) return; const on=d.on; d=null; a.classList.remove("drag"); root.querySelectorAll(".over").forEach(b=>b.classList.remove("over")); if(on) drop(a,e.type==="pointercancel"?null:over(e)); else pick(sel===a?null:a); }; a.onpointerup=end; a.onpointercancel=end; });
    root.querySelectorAll(".hueco").forEach(b=>b.onclick=()=>{ if(sel) drop(sel,b); }); };
  openSheet("להתאים מילים","",start); }

// ================= ice cream, farm, lighthouse =================
function openHelado(){ const H=L.helados, N=4, who=ART.NPCS.gigi.draw(), V={who:"gigi"}; let i=0, good=0, O=null, miss=0, en=null, my=[];
  const list=a=>enumEs(a), make=()=>{ const n=Math.min(3,1+Math.floor(Math.random()*(i<1?2:3))); O={en:rnd(Object.keys(H.en)),g:shuffle(Object.keys(H.gustos)).slice(0,n)}; O.es=H.es(H.en[O.en][0],H.bochas[n],list(O.g.map(k=>H.gustos[k][0]))); O.he=H.he(H.en[O.en][1],H.bochasHe[n],O.g.map(k=>H.gustos[k][1]).join(", ")); en=null; my=[]; miss=0; };
  const pic=()=>`<svg viewBox="0 0 120 150" class="heladopic">${en==="cucurucho"?`<path d="M36 78H84L60 146z" fill="#e0ab6c"/><path d="M42 94L78 82M48 112L74 100M44 82L66 124M62 80L74 104" stroke="#b98048" stroke-width="2"/>`:en==="vasito"?`<path d="M32 82H88L80 142H40z" fill="#ff8fab"/><path d="M34 96H86L84 110H36z" fill="#fff"/>`:`<path d="M34 80H86" stroke="#c9bfd2" stroke-width="3" stroke-dasharray="6 6"/>`}${my.map((k,j)=>`<circle cx="${my.length===1?60:my.length===2?46+j*28:[44,76,60][j]}" cy="${j===2?40:64}" r="21" fill="${H.gustos[k][2]}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>`).join("")}</svg>`;
  const draw=root=>{ root.innerHTML=`<div class="progress"><i style="width:${100*i/N}%"></i></div>${sayBlock(rnd(L.islanders).svg,O.es,O.he,canSpeak()&&S.settings.listenFirst)}<div id="hp">${pic()}</div><div class="row" style="justify-content:center">${Object.entries(H.en).map(([k,[es]])=>`<button data-he="${k}" aria-pressed="${en===k}"><span class="es" lang="es">${esc(es.replace(/^un /,""))}</span></button>`).join("")}<button id="hclr">מהתחלה</button></div>
      <div class="gustos">${Object.entries(H.gustos).map(([k,[es,,c]])=>`<button data-g1="${k}"><i style="background:${c}"></i><span class="es" lang="es">${esc(es)}</span></button>`).join("")}</div><button class="pri big" id="hok"><span lang="es" dir="ltr">¡Listo!</span></button>`;
    wireSay(root,O.es); const re=()=>{ root.querySelector("#hp").innerHTML=pic(); root.querySelectorAll("[data-he]").forEach(b=>b.setAttribute("aria-pressed",en===b.dataset.he)); };
    root.querySelectorAll("[data-he]").forEach(b=>b.onclick=()=>{ en=b.dataset.he; say(H.en[en][0],V); re(); }); root.querySelectorAll("[data-g1]").forEach(b=>b.onclick=()=>{ if(my.length>=3) return toast("עד שלושה כדורים"); my.push(b.dataset.g1); say(H.gustos[b.dataset.g1][0],V); sfx("pop"); re(); }); root.querySelector("#hclr").onclick=()=>{ my=[]; en=null; re(); };
    root.querySelector("#hok").onclick=()=>{ if(en===O.en&&my.slice().sort().join()===O.g.slice().sort().join()){ if(!miss) good++; const l=rnd(H.ok); sfx("star"); say(l[0]); toast(l[1]); i++; root.querySelector("#hok").disabled=true; setTimeout(()=>{ if(!root.querySelector("#hok")) return; if(i>=N) return end(root); make(); draw(root); say(O.es); },1500); }
      else { miss++; toast(H.no[1]+(miss>1?" "+O.he:"")); say(H.no[0]+" "+O.es,{rate:miss>1?.8:undefined}); if(miss>1) root.querySelector(".say [data-tr]")?.click(); } }; };
  const end=root=>{ const d=gday(), first=!d.hel; d.hel=1; if(first) G.fridge.helado=(G.fridge.helado||0)+1; confetti(40); sfx("level"); root.innerHTML=`${sayBlock(who,"¡Gracias por la ayuda!","תודה על העזרה!",false)}<p>${good} מתוך ${N} הזמנות בניסיון ראשון.${first?" קיבלת גלידה למקרר 🍦":""}</p><button class="pri big" id="hag">עוד הזמנות</button><button class="big" id="hby">סיום</button>`; wireSay(root,"¡Gracias por la ayuda!"); say("¡Gracias por la ayuda!",V); pay("hel",7,1,root.querySelector("#hag")); root.querySelector("#hag").onclick=()=>{ i=good=0; make(); draw(root); say(O.es); }; root.querySelector("#hby").onclick=closeSheet; };
  make(); openSheet("הגלידרייה","",root=>{ draw(root); say(O.es); }); }
const emoPic = (e,s=40) => `<span style="font-size:${s}px;line-height:1.2">${e}</span>`;
function openGranja(){ const A=L.granja.animales, PL=L.granja.pl, b=x=>x[0].replace(/^(el|la) /,""), noisy=A.filter(x=>x[3]); let used=[];
  const one=P=>{ const x=rnd(P.filter(y=>!used.includes(y))); used.push(x); return x; };
  quiz("החווה",{n:5,key:"granja",coins:7,who:ART.NPCS.nelly.draw(),voice:"nelly",make:i=>{ if(!i) used=[]; const k=i%3;
    if(k===0){ const x=one(A), art=/^la/.test(x[0]); return {es:`¿Dónde está ${x[0]}?`,he:`איפה ה${x[1]}?`,listen:true,grid:true,opts:[x,...pickN(A,3,x)].map(y=>({t:"",he:true,pic:emoPic(y[2],48),ok:y===x,why:`${ltr(y[0])} = ${y[1]}`})),after:[`¡Sí, es ${x[0]}!`,`כן, ${art?"זאת":"זה"} ${x[1]}!`]}; }
    if(k===1){ const x=one(noisy); return {es:`¿Qué animal hace «${x[3]}»?`,he:`איזו חיה עושה ${ltr("«"+x[3]+"»")}?`,opts:[x,...pickN(noisy.filter(y=>y[3]!==x[3]),2,x)].map(y=>({t:cap(y[0])+".",ok:y===x,why:`${ltr(y[0])} עושה ${ltr(y[3])}`})),after:[`¡${cap(x[3])}!`,x[1]]}; }
    const x=one(A), n=2+Math.floor(Math.random()*7), o=[n,...pickN([2,3,4,5,6,7,8,9],2,n)]; return {es:`¿Cuánt${/^la/.test(x[0])?"as":"os"} ${PL[b(x)]} hay?`,he:`כמה? (${x[1]})`,pic:`<div style="text-align:center;margin-top:10px">${emoPic(x[2].repeat(n),32)}</div>`,opts:o.map(m=>({t:`Hay ${L.num(m)} ${PL[b(x)]}.`,ok:m===n}))}; }}); }
function openFaro(){ const F=L.faro, HE={l:"משמאל למגדלור",r:"מימין למגדלור",u:"מעל המגדלור",d:"מתחת למגדלור"}, AT={l:[34,74],r:[166,74],u:[100,20],d:[100,140]}, K=Object.keys(AT);
  const sc=(o,k,s)=>`<svg viewBox="0 0 200 150" ${s?`style="width:100%;height:auto"`:`class="vista"`}><rect width="200" height="150" rx="12" fill="#c9ecfb"/><rect y="104" width="200" height="46" fill="#6cc4e8"/><path d="M90 58H110L115 112H85z" fill="#fff"/><path d="M89 72H111L113 88H87z" fill="#ef4b5c"/><rect x="88" y="46" width="24" height="13" fill="#ffd95a" stroke="#5a4a5a" stroke-width="2"/><path d="M85 46L100 35L115 46z" fill="#ef4b5c"/><text x="${AT[k][0]}" y="${AT[k][1]}" text-anchor="middle" font-size="32">${o[2]}</text></svg>`;
  const line=(o,k)=>`${cap(o[0])} está ${F.donde[k][0]} del faro.`; let used=[];
  quiz("המבט מהמגדלור",{n:5,key:"faro",coins:8,who:ART.NPCS.farero.draw(),voice:"farero",make:i=>{ if(!i) used=[]; const o=rnd(F.cosas.filter(x=>!used.includes(x))), k=rnd(K); used.push(o);
    if(i%2===0) return {es:`¿Dónde está ${o[0]}?`,he:`איפה ${o[1]}?`,pic:sc(o,k),opts:[k,...pickN(K,2,k)].map(z=>({t:line(o,z),ok:z===k,why:HE[z]})),after:["¡Buena vista!","עין חדה!"]};
    return {es:line(o,k),he:`${o[1]}: ${HE[k]}`,listen:true,grid:true,opts:K.map(z=>({t:"",he:true,pic:sc(o,z,1),ok:z===k,why:HE[z]})),after:["¡Eso mismo!","בדיוק!"]}; }}); }


// ================= beach: treasure hunt by directions =================
function openTesoro(){ const T=L.tesoro, C=5; let r=0, pos=[2,2], goal, text, he, got=[], holes=[], miss=0;
  const make=()=>{ holes=[]; miss=0; do{ goal=[Math.floor(Math.random()*C),Math.floor(Math.random()*C)]; }while(goal[0]===pos[0]&&goal[1]===pos[1]||(r<2&&goal[0]!==pos[0]&&goal[1]!==pos[1])); const p=[], q=[], dx=goal[0]-pos[0], dy=goal[1]-pos[1]; if(dx){ const d=dx>0?"r":"l"; p.push(T.step[d](T.n[Math.abs(dx)])); q.push(Math.abs(dx)+" "+T.he[d]); } if(dy){ const d=dy>0?"d":"u"; p.push(T.step[d](T.n[Math.abs(dy)])); q.push(Math.abs(dy)+" "+T.he[d]); } if(Math.random()<.5){ p.reverse(); q.reverse(); } text=p.join(" y ").replace(/^./,c=>c.toUpperCase())+"."; he=q.join(" ו-"); };
  const draw=root=>{ if(r>=5){ const d=gday(); d.tes=(d.tes||0)+1; saveG(); bump("f",12); confetti(50); sfx("level"); root.innerHTML=`${sayBlock(ART.NPCS.quique.draw(),"¡Encontraste todos los tesoros!","מצאת את כל האוצרות!",false)}<p style="font-size:40px;text-align:center;margin:10px">${got.join(" ")}</p><button class="pri big" id="tagain">עוד ציד אוצרות</button>`; wireSay(root,""); say("¡Encontraste todos los tesoros!",{who:"quique"}); earn(d.tes<=3?8:1,root.querySelector("#tagain")); root.querySelector("#tagain").onclick=()=>{ r=0; got=[]; make(); draw(root); say(text,{who:"quique"}); }; return; }
    root.innerHTML=`<div class="progress"><i style="width:${r*20}%"></i></div>${sayBlock(ART.NPCS.quique.draw(),text,he,S.settings.listenFirst&&canSpeak())}<p class="muted">סופרים צעדים מ${esc(pet().name)}, ולוחצים על המקום לחפור. ${got.join(" ")}</p><div class="arena" dir="ltr">${Array.from({length:C*C},(_,i)=>{ const x=i%C, y=Math.floor(i/C), me=x===pos[0]&&y===pos[1]; return `<button data-tx="${x}" data-ty="${y}" ${me?"disabled":""} aria-label="שורה ${y+1} עמודה ${x+1}">${me?petMini():holes.includes(i)?`<span class="hole"></span>`:""}</button>`; }).join("")}</div>`;
    wireSay(root,text); root.querySelectorAll("[data-tx]").forEach(b=>b.onclick=()=>{ const x=+b.dataset.tx,y=+b.dataset.ty; if(x===goal[0]&&y===goal[1]){ const l=T.loot[r]; got.push(l); sfx("star"); b.innerHTML=`<span class="loot">${l}</span>`; say(rnd(T.ok),{who:"quique"}); pos=goal; r++; root.querySelectorAll("[data-tx]").forEach(z=>z.disabled=true); setTimeout(()=>{ if(!root.contains(b)) return; if(r<5) make(); draw(root); if(r<5) say(text,{who:"quique"}); },1300); }
      else { miss++; holes.push(y*C+x); draw(root); toast(T.no[1]); say(miss>1?text:T.no[0]+" "+text,{who:"quique",rate:miss>1?.8:undefined}); if(miss>1) root.querySelector(".say [data-tr]")?.click(); } }); };
  make(); openSheet("ציד אוצרות","",root=>{ draw(root); say(T.hi[0]+" "+text,{who:"quique"}); }); }

// ================= nav & boot =================
$("nav").querySelectorAll("button").forEach(b=>b.onclick=()=>{ const n=b.dataset.n; if(n==="dict") openDict(); else if(n==="home"&&homeKey(room)&&room!=="home") walkHouse("sala"); else enterRoom(n); });
$("lvbar").onclick=openLevels; $("gear").onclick=openSettings; $("phone").onclick=()=>openPhone(); $("focus").onclick=()=>openFocus();
function saveHot(){ }
window.claude?.hot?.snapshot?.(()=>({room, chat:{scene:chat.scene,msgs:chat.msgs,autoSpeak:chat.autoSpeak}}));
setInterval(()=>{ decay(); renderHud(); drawPet(); const c=itemPic("reloj"); document.querySelectorAll("#spots .clk").forEach(x=>x.innerHTML=c.replace(/^<span class="clk">|<\/span>$/g,"")); }, 60e3);
function start(d){
  if(d&&d.chat) chat={...chat,...d.chat,busy:false};
  decay(); const nm=phoneDaily(); questsTick(); renderHud();
  const hello=needWelcome();
  if(!hello){ if(nm) setTimeout(()=>toast("📱 "+nm+" הודעות חדשות בטלפון"),1500);
  const ga=gardenAlerts(); if(ga) setTimeout(()=>toast(ga[0]),4200);
  for(const o of (L.obras||[])){ const st=G.obras?.[o.id]; if(st&&st.st==="building"&&Date.now()>=st.until){ setTimeout(()=>toast("🔨 רמון סיים לבנות את "+o.he+"! לכי לראות"),6500); break; } } }
  if(!pet()){ enterRoom("map",true); openCreator(true); } else { enterRoom(d&&d.room||"home", true); greetDay(); }
  G.last=Date.now(); moveCards(); saveG(); initCaps(); initCloud();
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
function greetDay(){ if(needWelcome()) setTimeout(()=>{ if(!$("sheet").classList.contains("on")&&needWelcome()) openWelcome(went=>{ if(!went) levelCheck(); }); },500); else setTimeout(levelCheck,1200); }
function wake(){ if(!pet()) return; decay(); const nm=phoneDaily(); questsTick(); renderHud(); drawPet(); if(needWelcome()&&!$("sheet").classList.contains("on")) greetDay(); else if(nm) toast("📱 "+nm+" הודעות חדשות בטלפון"); else { const ga=gardenAlerts(); if(ga) toast(ga[0]); } }
window.__mm={FURN_ACT,openPlot,studies,credit,said,heard,wordOf,isSentence,items,addCustom,expo,moreNew,moveCards,focusToday,buildQueue,walkHouse,goSite:id=>goSite(getRoom("map").spots.find(s=>s.id===id)),travel,islandState:()=>({pet:petPos,sail,walking:!!trip,mision:G.mision,cam:camAt}),openAlquiler,openJuegos,openFotos,openAlbum,fotoQ,genteDue,genteGrade,foto:()=>openFotos.q,openTarjetas,openArrastrar,openHelado,openGranja,openFaro,gameWords,seat:()=>seat,migrateHouse,newMision,levelCheck,openReview,openDict,openStories,openListen,exam:()=>openExam.q,news,goTo,openExam,examReady,examQ,quizSentence,mastered,itemById,playerLv,lvProgress,lvNeed,openLevels,openWelcome,openEvent,openMemo,openTesoro,doEmote,homeParty,closeLevelUp,partyOpen,eventToday,actors:()=>actors,chatter,tapActor,focusItems,toast,exportText,initCaps,closeSheet,openSettings,wake,RATE,room:()=>room,openFocus,focusToday,prosody,houseLinks,housePos,housePath,doorsOf,moveRoom,setKind,kindOf,roomNm,snapHome,loadHome,openPlano,openTipo,openFalta,openSaves,openRooms,startEdit,whereLine,plotState,health,harvestN,planEv,gardenTimes,gardenAt,openGalpon,wishDish,canCook,FILL,openObras,openHost,openSongs,openStars,furnAct,tapFurn,openVinyl,openGuitar,openPiano,openBombo,openClock,openCalendar,openGlobe,openPicture,openPeces,openMirror,recStart,SND,FURN,WEAR,PRICES,objCall:()=>{nextCall=0;return objCall();},garden,openListen,openCook,openPaint,openQuest,questsTick,addPts,openPhone,openCmd,cmdParse:t=>cmdParse(t,CMD||cmdNew()),phoneDaily,G:()=>G,S:()=>S,sched,makeOrder,level,enterRoom,openFishing,openRamen,care,openShop,openReview,openStories,openChat,openDict,openCloset};
}
