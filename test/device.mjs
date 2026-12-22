// Drives the test APK on the emulator through the WebView's debugging socket: the real plugins, not fakes.
import { execSync } from "child_process"; import http from "http"; import assert from "assert";
const sh = c => execSync(c, { encoding: "utf8" }), sleep = ms => new Promise(r => setTimeout(r, ms));
const PKG = "app.mochimundo.che";
sh(`adb forward tcp:9333 localabstract:webview_devtools_remote_${sh(`adb shell pidof ${PKG}`).trim()}`);
const list = await new Promise((ok, no) => http.get("http://127.0.0.1:9333/json", r => { let s = ""; r.on("data", d => s += d); r.on("end", () => ok(JSON.parse(s))); }).on("error", no));
const ws = new WebSocket(list.find(t => t.type === "page").webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
let id = 0; const wait = {}; ws.onmessage = m => { const o = JSON.parse(m.data); wait[o.id]?.(o); };
const js = async e => { const o = await new Promise(r => { wait[++id] = r; ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression: `(async()=>{${e}})()`, awaitPromise: true, returnByValue: true } })); }); if (o.result.exceptionDetails) throw Error(JSON.stringify(o.result.exceptionDetails)); return o.result.result.value; };
// after the app was closed and opened again: the pet, coins and friendship saved before must still be there
if (process.argv[2] === "again") {
  const g = await js(`const g=__mm.G(); return {pet:g.pets.es?.name, coins:g.coins, maki:g.friends?.maki?.pts, title:document.querySelector("#sh-title").textContent}`); console.log("after restart:", g);
  assert(g.pet, "pet lost"); assert.equal(g.coins, 4321, "coins lost"); assert(g.maki >= 1, "friendship lost");
  await js(`__mm.closeSheet(); return 1`); ws.close(); process.exit(0);
}
await js(`if(!__mm.G().pets.es) document.querySelector("#done").click(); return 1`); await sleep(1500);
console.log("fonts", await js(`await document.fonts.ready; return [document.fonts.check("16px Rubik","שלום"), document.fonts.check("800 16px 'M PLUS Rounded 1c'","hola")]`), "top inset", await js(`return getComputedStyle(document.body).paddingTop`));
console.log("spanish voices", await js(`return speechSynthesis.getVoices().filter(v=>/^es/.test(v.lang)).map(v=>v.name+" "+v.lang)`));
console.log("speak:", await js(`return await Promise.race([new Promise(r=>{const u=new SpeechSynthesisUtterance("Che, ¿cómo andás?");u.lang="es-US";u.onend=()=>r("ended");u.onerror=()=>r("error");speechSynthesis.speak(u);}),new Promise(r=>setTimeout(()=>r("timeout"),15000))])`));
// listeners dropped during a slow start must come back when the page-open event arrives (2 or more sets = it did)
console.log("listener sets:", await js(`return MM.listenSet()`));
await js(`await Capacitor.Plugins.Mic.removeAllListeners(); dispatchEvent(new Event("nativeready")); await new Promise(r=>setTimeout(r,500)); return 1`);
const mic = await js(`const ev=[];const r=new SpeechRecognition();r.lang="es-AR";r.onresult=()=>ev.push("result");r.onerror=e=>ev.push("error:"+e.error);await new Promise(ok=>{r.onend=()=>{ev.push("end");ok();};setTimeout(ok,25000);r.start();setTimeout(()=>r.stop(),4000);});return ev`);
console.log("mic:", mic); assert(mic.includes("end"), "microphone button would get stuck"); assert(!mic.includes("error:not-allowed"));
console.log("reminders:", await js(`const p=Capacitor.Plugins.LocalNotifications; MM.hidden(); await new Promise(r=>setTimeout(r,2500)); const l=(await p.getPending()).notifications; return l.map(n=>n.title)`));
assert(await js(`return (await Capacitor.Plugins.LocalNotifications.getPending()).notifications.length`) > 3, "reminders not scheduled");
assert.equal(await js(`const t=__mm.exportText(); return JSON.parse(t).app`), "mochi-mundo");
await js(`__mm.G().coins=4321; __mm.addPts("maki",1); return 1`);
console.log("device checks passed"); ws.close();
