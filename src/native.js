// Phone layer: everything the game gets from claude.ai in the browser version is provided here
// by the phone itself (speech, microphone, reminders, files), so the game runs on its own.
import { registerPlugin } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Share } from "@capacitor/share";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

const Mic = registerPlugin("Mic");
const REPO = "shanishponder1-glitch/mochi-mundo";
const PACKS = `https://raw.githubusercontent.com/${REPO}/main/packs/`;
const GKEY = "mochi-mundo-v1", AIKEY = "mm-ai-key", PACKKEY = "mm-packs", CFG = "mm-native";
const HOUR = 3600e3;
const $ = id => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const cfg = () => ({ remind: true, asked: false, ...read(CFG, {}) });
const setCfg = o => write(CFG, { ...cfg(), ...o });
const mm = () => window.__mm;
const toast = t => mm()?.toast(t);
const lang = () => LANGS[mm()?.G().lang] || LANGS.es;

// ---------- speech out: the standard speechSynthesis API on top of the phone's voices ----------
let voices = [], speaking = null;
const synth = {
  onvoiceschanged: null,
  getVoices: () => voices,
  cancel() { const u = speaking; speaking = null; TextToSpeech.stop().catch(() => {}); u?.onend?.(); },
  speak(u) {
    speaking = u;
    const done = ok => { if (speaking !== u) return; speaking = null; (ok ? u.onend : u.onerror || u.onend)?.(); };
    const o = { text: u.text, lang: u.lang || "es-US", rate: u.rate || 1, pitch: u.pitch || 1, category: "playback" };
    if (u.voice) o.voice = u.voice.index;
    TextToSpeech.speak(o).then(() => done(true), () => {
      if (speaking !== u) return;
      TextToSpeech.speak({ text: u.text, lang: "es-ES", rate: o.rate, pitch: o.pitch }).then(() => done(true), () => {
        done(false);
        if (!synth.warned) { synth.warned = true; toast("אין בטלפון קול בספרדית. בהגדרות המשחק יש כפתור להתקנה, בחינם"); }
      });
    });
  }
};
class Utterance { constructor(text) { this.text = text; this.rate = 1; this.pitch = 1; } }
Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utterance, configurable: true });
async function refreshVoices() {
  try {
    const r = await TextToSpeech.getSupportedVoices();
    voices = r.voices.map((v, index) => ({ index, name: v.name, lang: String(v.lang).replace("_", "-"), voiceURI: v.voiceURI || v.name, localService: v.localService }))
      .sort((a, b) => (b.localService ? 1 : 0) - (a.localService ? 1 : 0));
    synth.onvoiceschanged?.();
  } catch (e) { console.warn("voices", e); }
}

// ---------- speech in: the standard SpeechRecognition API on top of the phone's recognizer ----------
let active = null;
function onMic(ev) {
  const r = active; if (!r || (r.session && ev.session !== r.session)) return;
  if (ev.type === "partial" || ev.type === "final") {
    const res = [{ transcript: ev.value }]; res.isFinal = ev.type === "final";
    r.onresult?.({ resultIndex: 0, results: [res] });
  } else if (ev.type === "error") {
    if (ev.value === "network") toast("זיהוי הדיבור צריך אינטרנט, או ספרדית מותקנת בזיהוי הקולי של הטלפון");
    r.onerror?.({ error: ev.value === "network" ? "aborted" : ev.value });
  } else if (ev.type === "end") { active = null; r.onend?.(); }
}
class Recognition {
  start() {
    synth.cancel(); active = this;
    Mic.start({ lang: this.lang || "es-AR" }).then(x => { this.session = x.session; }, e => {
      if (active === this) active = null;
      const code = e?.code || e?.message;
      if (code === "unavailable") toast("אין בטלפון זיהוי דיבור. צריך את אפליקציית Google");
      this.onerror?.({ error: code === "unavailable" ? "aborted" : code || "failed" }); this.onend?.();
    });
  }
  stop() { Mic.stop().catch(() => {}); }
  abort() { this.stop(); }
}
window.webkitSpeechRecognition = window.SpeechRecognition = Recognition;

// ---------- AI chat: only with the person's own free Gemini key ----------
// Best first. Each model has its own small free quota, so a busy, slow or missing one is skipped for a while.
const MODELS = ["gemini-flash-latest", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-flash-lite-latest"];
const SLOW_MS = 12000;
let resting = {};
function modelsNow() {
  const now = Date.now(), free = MODELS.filter(m => !(resting[m] > now));
  return free.length ? free : [[...MODELS].sort((a, b) => resting[a] - resting[b])[0]];
}
async function askModel(m, prompt, key, think) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, signal: AbortSignal.timeout(SLOW_MS),
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", ...(think ? { thinkingConfig: { thinkingLevel: "low" } } : {}) } })
  });
  const text = await r.text(); let body = {}; try { body = JSON.parse(text); } catch (e) {}
  if (think && r.status === 400 && /thinking/i.test(body.error?.message || "")) return askModel(m, prompt, key, false);
  return { status: r.status, ok: r.ok, body };
}
async function gemini(prompt, key) {
  let last = null;
  const rest = (m, sec) => { resting[m] = Date.now() + sec * 1000; };
  for (const m of modelsNow()) {
    let r;
    try { r = await askModel(m, prompt, key, true); }
    catch (e) {
      if (e?.name !== "TimeoutError" && e?.name !== "AbortError") throw { code: "network" };
      rest(m, 60); last = { code: "slow", detail: `${m}: timeout` }; continue;
    }
    if (r.ok) {
      const t = (r.body.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || "").join("");
      try { return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch (e) { last = { code: "bad_answer" }; continue; }
    }
    const err = r.body.error || {}, details = err.details || [];
    const reason = details.map(d => d.reason).find(Boolean) || err.status || "";
    const detail = `${r.status} ${reason}: ${String(err.message || "").replaceAll(key, "***").slice(0, 200)}`;
    if (r.status === 401 || reason === "API_KEY_INVALID") throw { code: "bad_key", detail };
    if (r.status === 400 || r.status === 403) { last = { code: "refused", detail }; continue; }
    if (r.status === 429) rest(m, /PerDay/i.test(JSON.stringify(details)) ? 3600 : parseFloat(details.map(d => d.retryDelay).find(Boolean)) || 60);
    else rest(m, r.status === 404 ? 86400 : 30);
    last = { code: r.status === 429 ? "rate_limited" : "failed", detail };
  }
  throw last;
}
window.claude = {
  use: async n => (n === "sample" && localStorage.getItem(AIKEY)) ? { json: p => gemini(p, localStorage.getItem(AIKEY)) } : null
};

// ---------- family name from the restored backup, and downloaded word packs ----------
(function personalize() {
  const p = read(GKEY, {}).partner; if (!p?.es || !p?.he) return;
  const sub = s => s.replaceAll("Nico", p.es).replaceAll("ניקו", p.he);
  const walk = o => { for (const k in o) { if (typeof o[k] === "string") o[k] = sub(o[k]); else if (o[k] && typeof o[k] === "object") walk(o[k]); } };
  walk(STORIES); walk(SCENES);
})();
const clean = s => String(s ?? "").replace(/[<>]/g, "").trim();
function applyPack(p) {
  const L = LANGS[p.lang || "es"]; if (!L || !Array.isArray(p.words)) return;
  const seen = new Set(L.vocab.map(v => v.es.toLowerCase()));
  for (const w of p.words) {
    const es = clean(w[0]), he = clean(w[1]); if (!es || !he || seen.has(es.toLowerCase())) continue;
    seen.add(es.toLowerCase()); L.vocab.push({ id: "w:" + es, es, he, t: clean(w[2]), l: +w[3] || +p.level || 6, w: true });
  }
}
Object.values(read(PACKKEY, {})).forEach(applyPack);
function validPack(p) { return p && p.kind === "mochi-pack" && /^[\w-]{1,40}$/.test(p.id) && Array.isArray(p.words) && p.words.every(Array.isArray); }
function storePack(p) { const all = read(PACKKEY, {}); all[p.id] = p; write(PACKKEY, all); }
async function checkOnline(manual) {
  if (!manual && Date.now() - (cfg().checked || 0) < 12 * HOUR) return;
  let n = 0;
  try {
    const r = await fetch(PACKS + "index.json", { cache: "no-store" });
    if (r.ok) {
      const have = read(PACKKEY, {});
      for (const e of (await r.json()).packs || []) {
        if (!/^[\w-]{1,40}$/.test(e.id) || (have[e.id]?.version || 0) >= e.version) continue;
        const q = await fetch(PACKS + e.id + ".json", { cache: "no-store" }); if (!q.ok) continue;
        const p = await q.json(); if (validPack(p) && p.id === e.id) { storePack(p); n += p.words.length; }
      }
      setCfg({ checked: Date.now() });
    }
    const rel = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`);
    if (rel.ok) {
      const j = await rel.json(), code = +String(j.tag_name).split(".").pop(), mine = +(await App.getInfo()).build;
      const apk = (j.assets || []).find(a => a.name.endsWith(".apk"));
      setCfg({ update: code > mine && apk ? { url: apk.browser_download_url, tag: j.tag_name } : null });
      if (code > mine && apk) toast("יש גרסה חדשה של המשחק. אפשר להוריד אותה בהגדרות");
    }
  } catch (e) { if (manual) toast("אין חיבור לאינטרנט כרגע"); return; }
  if (n) toast(`ירדו ${n} מילים חדשות. הן ייכנסו למשחק בפתיחה הבאה`);
  else if (manual) toast(cfg().update ? "יש גרסה חדשה להורדה" : "הכול מעודכן");
}

// ---------- backup ----------
const stamp = () => new Date().toISOString().slice(0, 10);
async function shareBackup() {
  const name = `mochi-mundo-${stamp()}.json`;
  const f = await Filesystem.writeFile({ path: name, data: mm().exportText(), directory: Directory.Cache, encoding: Encoding.UTF8 });
  try { await Share.share({ title: "גיבוי Mochi Mundo", files: [f.uri], dialogTitle: "איפה לשמור את הגיבוי?" }); setCfg({ saved: Date.now() }); }
  catch (e) { if (!/cancel/i.test(e?.message || "")) toast("השיתוף לא עבד, נסי שוב"); }
}
async function autoBackup() {
  if (!mm()?.G().pets?.es || Date.now() - (cfg().auto || 0) < 12 * HOUR) return;
  let inst = cfg().inst; if (!inst) { inst = Math.random().toString(36).slice(2, 7); setCfg({ inst }); }
  const o = { path: `MochiMundo/auto-${inst}-${new Date().getDate() % 3}.json`, data: mm().exportText(), encoding: Encoding.UTF8, recursive: true };
  try { await Filesystem.writeFile({ ...o, directory: Directory.Documents }); setCfg({ auto: Date.now(), autoWhere: "docs" }); }
  catch (e) { try { await Filesystem.writeFile({ ...o, directory: Directory.Data }); setCfg({ auto: Date.now(), autoWhere: "app" }); } catch (e2) { console.warn("backup", e2); } }
}
let restoring = false;
function parseIncoming(text) {
  let o; try { o = JSON.parse(text.trim()); } catch (e) { throw "הקובץ לא נקרא. צריך את קובץ הגיבוי המלא"; }
  if (validPack(o)) return { pack: o };
  const g = o?.app === "mochi-mundo" && o.data && typeof o.data[GKEY] === "string" ? JSON.parse(o.data[GKEY]) : null;
  if (!g || !g.pets) throw "זה לא קובץ גיבוי של המשחק";
  const s = JSON.parse(o.data["che-hablemos-v1"] || "{}");
  return { backup: o, g, words: Object.keys(s.cards || {}).filter(k => k.endsWith("|r")).length };
}
function restore(b, g) {
  write("mm-before-restore", JSON.parse(mm().exportText()));
  restoring = true;
  for (const k of Object.keys(localStorage)) if (k === GKEY || k.startsWith("che-hablemos-v1")) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(b.data)) if ((k === GKEY || /^che-hablemos-v1(-\w+)?$/.test(k)) && typeof v === "string") localStorage.setItem(k, v);
  if (b.partner) localStorage.setItem(GKEY, JSON.stringify({ ...g, partner: b.partner }));
  location.reload();
}

// ---------- reminders ----------
function daytime(ts, deadline) {
  const d = new Date(ts), h = d.getHours() + d.getMinutes() / 60; if (h >= 9 && h < 22) return ts;
  if (deadline) { const e = new Date(ts); if (h < 9) e.setDate(e.getDate() - 1); e.setHours(21, 30, 0, 0); if (e > Date.now() + 10 * 60e3) return +e; }
  if (h >= 22) d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return +d;
}
function plan(now = Date.now()) {
  const G = mm().G(), S = mm().S(), L = lang(), pet = G.pets[G.lang], out = []; if (!pet) return out;
  const add = (at, es, he, deadline) => { at = daytime(at, deadline); if (at > now + 5 * 60e3) out.push({ at, es, he }); };
  const N = pet.needs, say = {
    h: ["¡Tengo hambre!", `${pet.name} רעב/ה ומחכה לאוכל`], c: ["¡Estoy sucio!", `${pet.name} צריך/ה מקלחת`],
    f: ["Estoy aburrido…", `ל-${pet.name} משעמם בלעדייך`], s: ["Tengo sueño…", `${pet.name} עייף/ה מאוד`]
  };
  if (N) {
    const at = {};
    for (const k in say) { const drop = N[k] - 25; if (drop <= 0) { at[k] = now + 3 * HOUR; continue; }
      const e = drop / mm().RATE[k]; at[k] = (N.t || now) + (e <= 8 ? e : 8 + (e - 8) * 10) * HOUR; }
    const k = Object.keys(at).sort((a, b) => at[a] - at[b])[0]; add(at[k], ...say[k]);
    for (const d of [2, 4, 7, 14]) { const t = new Date(now); t.setDate(t.getDate() + d); t.setHours(17, 0, 0, 0); add(+t, "Te extraño…", `${pet.name} עצוב/ה ומתגעגע/ת אלייך`); }
  }
  if (G.garden && G.house?.rooms?.includes("jardin")) {
    const D = L.garden, first = {};
    const put = (k, t) => { if (t > now && (!first[k] || t < first[k])) first[k] = t; };
    for (const p of G.garden.plots) { if (!p.c) continue; const lw = p.lw || p.t0, ripe = p.t0 + D.crops[p.c].grow * HOUR;
      if (lw + D.dry * HOUR < Math.min(now, ripe)) continue;
      if (lw + D.thirsty * HOUR < ripe) put("thirsty", lw + D.thirsty * HOUR);
      if (lw + D.dry * HOUR < ripe) put("dying", lw + (D.dry - 3) * HOUR); else { put("ripe", ripe); put("rot", ripe + (D.window - 4) * HOUR); } }
    if (first.thirsty) add(first.thirsty, "¡Las plantas tienen sed!", "הצמחים בגינה צמאים");
    if (first.dying) add(first.dying, "¡Las plantas se secan!", "הצמחים מתייבשים. אם לא משקים בקרוב הם ימותו", true);
    if (first.ripe) add(first.ripe, "¡Hay verduras maduras!", "יש יבול בשל בגינה");
    if (first.rot) add(first.rot, "¡Cosechá hoy!", "היבול בגינה עומד להירקב", true);
  }
  for (const o of L.obras || []) { const s = G.obras?.[o.id]; if (s?.st === "building" && s.until > now) add(s.until, "¡Terminé la obra!", `רמון סיים לבנות את ${o.he}`); }
  for (let d = 1; d <= 3; d++) { const t = new Date(now); t.setDate(t.getDate() + d); t.setHours(10, 30, 0, 0); add(+t, "Tenés mensajes nuevos", "מישהו מהאי כתב לך הודעה בטלפון"); }
  const dueBy = t => Object.values(S.cards).filter(c => c.ivl && c.due <= t).length;
  for (let d = 0; d <= 6; d++) { const t = new Date(now); t.setDate(t.getDate() + d); t.setHours(19, 0, 0, 0); const n = dueBy(+t); if (n > 0) add(+t, "¿Repasamos?", n === 1 ? "מילה אחת מחכה לחזרה, לפני שהיא נשכחת" : `${n} מילים מחכות לחזרה, לפני שהן נשכחות`); }
  out.sort((a, b) => a.at - b.at);
  const keep = [], per = {};
  for (const n of out) { const day = new Date(n.at).toDateString(); if ((per[day] || 0) >= 3 || (keep.length && n.at - keep[keep.length - 1].at < 90 * 60e3)) continue; per[day] = (per[day] || 0) + 1; keep.push(n); }
  return keep;
}
let chain = Promise.resolve();
const reschedule = () => (chain = chain.then(async () => {
  const old = (await LocalNotifications.getPending()).notifications;
  if (old.length) await LocalNotifications.cancel({ notifications: old.map(n => ({ id: n.id })) });
  if (!cfg().remind || (await LocalNotifications.checkPermissions()).display !== "granted") return;
  const list = plan();
  if (list.length) await LocalNotifications.schedule({ notifications: list.map((n, i) => ({
    id: 100 + i, title: n.es, body: n.he, channelId: "pet", isExactNotification: false, schedule: { at: new Date(n.at), allowWhileIdle: true } })) });
}).catch(e => console.warn("reminders", e)));
async function askReminders() {
  const p = await LocalNotifications.requestPermissions(); setCfg({ asked: p.display === "granted" || p.display === "denied" });
  if (p.display === "denied") toast("התזכורות כבויות. אפשר להפעיל אותן בהגדרות הטלפון"); return reschedule();
}

// ---------- settings block ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function settings(box) {
  const c = cfg();
  box.innerHTML = `
    <h3>תזכורות</h3>
    <label class="f row"><input type="checkbox" id="n-rem" ${c.remind ? "checked" : ""} style="min-height:auto;width:22px;height:22px"> לשלוח לי תזכורות (הדמות, הגינה, הודעות וחזרות)</label>
    <p class="muted">עד 3 ביום, ורק בין 9:00 ל-22:00.</p>
    <h3>גיבוי</h3>
    <div class="row"><button id="n-save">לשמור גיבוי</button><button id="n-load">לשחזר מגיבוי</button></div>
    <p class="muted">${c.autoWhere === "docs" ? "בנוסף, המשחק שומר לבד עותק בתיקייה Documents/MochiMundo בטלפון." : "כדאי לשמור גיבוי ל-Google Drive מדי פעם."}${c.saved ? " גיבוי אחרון ששמרת: " + new Date(c.saved).toLocaleDateString("he-IL") + "." : ""}</p>
    <div id="n-in" hidden><p>בחרי קובץ גיבוי (או חבילת מילים), או הדביקי את הטקסט שהעתקת:</p>
      <input type="file" id="n-file" style="width:100%"><textarea id="n-text" rows="3" dir="ltr" style="width:100%;margin-top:8px;font-size:16px"></textarea>
      <button id="n-read">להמשיך עם הטקסט</button><div id="n-conf"></div></div>
    <h3>שיחה חופשית עם הדמויות</h3>
    <p class="muted">בלי מפתח השיחות הן שאלות מוכנות עם תשובה לדוגמה. לשיחה חופשית עם תיקונים אפשר ליצור <a href="https://aistudio.google.com/apikey" target="_blank">מפתח חינמי של Google</a> (בלי כרטיס אשראי) ולהדביק כאן. במסלול החינמי יש מכסה יומית, ו-Google רשאית להשתמש בטקסט של השיחות כדי לשפר את המוצרים שלה.</p>
    <div class="row"><input id="n-key" type="password" autocomplete="off" dir="ltr" placeholder="${localStorage.getItem(AIKEY) ? "מפתח שמור ✓" : "המפתח"}" style="flex:1"><button id="n-keysave">לשמור</button>${localStorage.getItem(AIKEY) ? `<button id="n-keydel" class="ghost">להסיר</button>` : ""}</div>
    <p class="muted" id="n-keymsg" role="status"></p>
    <h3>קול ועדכונים</h3>
    <div class="row"><button id="n-tts">להתקין קול בספרדית</button><button id="n-upd">לבדוק אם יש חדש</button></div>
    ${c.update ? `<p><a href="${esc(c.update.url)}" target="_blank">להוריד את הגרסה החדשה (${esc(c.update.tag)})</a>. מתקינים מעל הקיימת וההתקדמות נשארת.</p>` : ""}
    <p class="muted" id="n-ver"></p>`;
  const q = id => box.querySelector("#" + id);
  App.getInfo().then(i => { q("n-ver").textContent = "גרסה " + i.version; }).catch(() => {});
  q("n-rem").onchange = e => { setCfg({ remind: e.target.checked }); e.target.checked ? askReminders() : reschedule(); };
  q("n-save").onclick = () => shareBackup().catch(() => toast("הגיבוי לא נשמר, נסי שוב"));
  q("n-load").onclick = () => { q("n-in").hidden = !q("n-in").hidden; };
  const take = text => {
    let r; try { r = parseIncoming(text); } catch (e) { q("n-conf").innerHTML = `<p style="color:var(--bad)">${esc(typeof e === "string" ? e : "הקובץ פגום")}</p>`; return; }
    if (r.pack) { storePack(r.pack); toast(`נוספו ${r.pack.words.length} מילים`); location.reload(); return; }
    q("n-conf").innerHTML = `<p>בגיבוי: <b>${esc(Object.values(r.g.pets)[0]?.name || "")}</b>, ${esc(+r.g.coins || 0)} מטבעות, ${r.words} מילים בלמידה. השחזור מחליף את מה שיש עכשיו באפליקציה.</p><button class="pri" id="n-go">לשחזר</button>`;
    q("n-go").onclick = () => restore(r.backup, r.g);
  };
  q("n-file").onchange = async e => { const f = e.target.files[0]; if (f) take(await f.text()); };
  q("n-read").onclick = () => take(q("n-text").value);
  q("n-keysave").onclick = async () => {
    // Pasting on a phone can add invisible direction marks, spaces or quotes. Keys are letters, digits, . _ -
    const k = q("n-key").value.replace(/[^A-Za-z0-9._-]/g, ""); if (!k) return;
    q("n-keysave").disabled = true; q("n-keymsg").textContent = "בודק את המפתח…";
    resting = {};
    try { await gemini('Respondé SOLO JSON: {"ok":true}', k); }
    catch (e) {
      if (e.code !== "rate_limited") {
        const why = e.code === "bad_key" ? "Google דחתה את המפתח. העתיקי אותו שוב בכפתור ההעתקה ב-AI Studio, ואם זה חוזר, צרי מפתח חדש."
          : e.code === "network" ? "לא הצלחתי להגיע ל-Google. בדקי את החיבור ונסי שוב." : "Google לא אישרה את הבקשה. נסי שוב, או צלמי מסך ושלחי לי.";
        q("n-keymsg").innerHTML = `${why}${e.detail ? `<br><bdi dir="ltr">${esc(e.detail)}</bdi>` : ""}`;
        q("n-keysave").disabled = false; return;
      }
    }
    localStorage.setItem(AIKEY, k); mm().initCaps(); toast("השיחות החופשיות פועלות"); settings(box); };
  q("n-keydel")?.addEventListener("click", () => { localStorage.removeItem(AIKEY); mm().initCaps(); settings(box); });
  q("n-tts").onclick = () => TextToSpeech.openInstall().catch(() => toast("אפשר להתקין דרך הגדרות הטלפון: המרת טקסט לדיבור"));
  q("n-upd").onclick = () => checkOnline(true);
}

// ---------- app life ----------
function hidden() { if (restoring || !mm()) return; synth.cancel(); reschedule(); autoBackup(); }
window.MM = { settings, plan, hidden, checkOnline, isRestoring: () => restoring, listenSet: () => listenSet };
document.addEventListener("visibilitychange", () => { if (document.hidden) hidden(); else { mm()?.wake(); refreshVoices(); LocalNotifications.removeAllDeliveredNotifications().catch(() => {}); } });
function onBack() {
  if ($("sheet").classList.contains("on")) mm().closeSheet();
  else if (mm().room() !== "home") mm().enterRoom("home");
  else App.minimizeApp();
}
// On a slow start Android drops listeners that were added before it finished opening the page.
// MainActivity sends "nativeready" right after that, and they are added again. Only the newest set answers.
let listenSet = 0;
function listen() {
  const n = ++listenSet;
  Mic.addListener("mic", ev => { if (n === listenSet) onMic(ev); });
  App.addListener("backButton", () => { if (n === listenSet) onBack(); });
}
listen();
window.addEventListener("nativeready", listen);
window.addEventListener("load", async () => {
  LocalNotifications.createChannel({ id: "pet", name: "תזכורות מהמשחק", importance: 3 }).catch(() => {});
  refreshVoices(); setTimeout(refreshVoices, 3000);
  const poll = setInterval(() => { if (mm()?.G().pets?.es && !$("sheet").classList.contains("on")) { clearInterval(poll); if (!cfg().asked) askReminders().catch(() => {}); } }, 5000);
  setTimeout(() => checkOnline(false), 8000);
});
