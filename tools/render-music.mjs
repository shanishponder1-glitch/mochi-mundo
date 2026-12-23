// Renders the traditional songs of www/musica.js to www/audio/*.mp3 with real sampled instruments.
// Needs fluidsynth, ffmpeg and a General MIDI sound font (Ubuntu: fluidsynth fluid-soundfont-gm). Run: node tools/render-music.mjs [id...]
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import vm from "node:vm"; import { execFileSync } from "node:child_process";
const SF = process.env.SOUNDFONT || "/usr/share/sounds/sf2/FluidR3_GM.sf2", only = process.argv.slice(2);
const ctx = { LANG_ES: {} }; vm.runInNewContext(fs.readFileSync("www/musica.js", "utf8"), ctx);
const CH = { Do: [0, 4, 7], Fa: [5, 9, 12], Sol: [7, 11, 14], Rem: [2, 5, 9], Lam: [9, 12, 16], Mim: [4, 7, 11] }, TPB = 480, LEAD = .12;
const vlq = n => { const b = [n & 127]; while (n >>= 7) b.unshift(n & 127 | 128); return b; };
const INST = { // [program, volume] for the tune, the chords and the bass
  g: { tune: [24, 112], comp: [24, 60], bass: [32, 78], strum: .02 },
  b: { tune: [23, 114], comp: [24, 58], bass: [32, 82], strum: .02, pad: [21, 34] } };
function midi(s, inst) {
  const I = INST[inst], ev = [], lead = LEAD * s.bpm / 60, put = (ch, n, at, len, v) => { ev.push([Math.round((lead + at) * TPB), 1, [0x90 | ch, n, v]], [Math.round((lead + at + len) * TPB), 0, [0x80 | ch, n, 0]]); };
  [["tune", 0], ["comp", 1], ["bass", 2], ["pad", 3]].forEach(([k, c]) => I[k] && ev.push([0, -1, [0xC0 | c, I[k][0]]]));
  ev.push([0, -1, [0xB1, 10, 44]], [0, -1, [0xB0, 91, 50]], [0, -1, [0xB1, 91, 45]]);
  const spans = []; let at = 0;
  for (const l of s.lines) l.p.forEach((_, i) => { const len = l.mel[i].reduce((a, n) => a + n[1], 0), cs = l.ch[i].split(" "); cs.forEach((c, j) => spans.push([at + len * j / cs.length, c])); for (const [n, d] of l.mel[i]) { if (n !== null) put(0, 60 + n, at, d * (inst === "b" ? .95 : 1.05), I.tune[1] - (at % 1 ? 8 : 0)); at += d; } });
  const chord = t => spans.filter(x => x[0] <= t + .001).pop()?.[1] || spans[0][1];
  for (let t = s.pre, k = 0; t < at - .01; t++, k++) { const n = CH[chord(t)], b = k % s.bar;
    if (b === 0 || (s.bar === 4 && b === 2)) put(2, 36 + (b === 2 ? n[2] - 12 : n[0]), t, .9, I.bass[1]);
    if (b !== 0 && !(s.bar === 4 && b === 2)) n.forEach((x, j) => put(1, 48 + x, t + j * I.strum, .8, I.comp[1] - j * 3));
    if (b === 0) { [n[0] - 12, n[2] - 12].forEach((x, j) => put(1, 48 + x, t + j * I.strum, .9, I.comp[1] - 6)); if (I.pad) n.forEach(x => put(3, 48 + x, t, s.bar * .95, I.pad[1])); } }
  const last = CH[chord(at)]; [-12, -5, 0, 4, 7].forEach((x, j) => put(1, 48 + last[0] % 12 + x, at + j * .03, 2, I.comp[1]));
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return track(ev, s.bpm);
}
function track(ev, bpm) {
  const body = [0, 0xFF, 0x51, 3, ...[16, 8, 0].map(x => Math.round(6e7 / bpm) >> x & 255)]; let p = 0;
  for (const [t, , b] of ev) { body.push(...vlq(t - p), ...b); p = t; } body.push(0, 0xFF, 0x2F, 0);
  return Buffer.concat([Buffer.from([0x4D, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, TPB >> 8, TPB & 255, 0x4D, 0x54, 0x72, 0x6B, ...[24, 16, 8, 0].map(x => body.length >> x & 255)]), Buffer.from(body)]);
}
function mp3(mid, end, name, fx = "") {
  const m = path.join(tmp, "a.mid"), w = path.join(tmp, "a.wav"); fs.writeFileSync(m, mid);
  execFileSync("fluidsynth", ["-ni", "-q", "-g", "0.8", "-r", "44100", "-F", w, SF, m]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", w, "-t", String(end), "-af", `${fx}loudnorm=I=-17:TP=-1.5,afade=t=out:st=${end - .8}:d=0.8`, "-ac", "1", "-ar", "32000", "-b:a", "56k", "-map_metadata", "-1", `www/audio/${name}.mp3`]);
}
fs.mkdirSync("www/audio", { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mus-"));
for (const s of ctx.LANG_ES.canciones) if (s.kind === "coro" && (!only.length || only.includes(s.id))) for (const inst of ["g", "b"]) {
  const end = s.lines.at(-1).t[1] + 1.4; mp3(midi(s, inst), end, `${s.id}-${inst}`);
  console.log(s.id, inst, s.beats, "beats", end.toFixed(1) + "s"); }
// single chords (3 seconds each) and piano notes (2 seconds each) for playing freely
const notes = (prog, list, step, len) => { const ev = [[0, -1, [0xC0, prog]], [0, -1, [0xB0, 91, 40]]]; list.forEach((ns, i) => ns.forEach((n, j) => { const t = i * step + j * .022; ev.push([Math.round(t * 960), 1, [0x90, n, 100 - j * 3]], [Math.round((t + len) * 960), 0, [0x80, n, 0]]); })); ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]); return track(ev, 120); };
const six = ["Do", "Rem", "Mim", "Fa", "Sol", "Lam"].map(c => CH[c]);
// the drum: a skin hit and a rim click together, so a small phone speaker carries it too
const hit = [[0, 1, [0x99, 48, 110]], [0, 1, [0x99, 63, 127]], [4, 1, [0x99, 37, 90]], [900, 0, [0x89, 48, 0]], [900, 0, [0x89, 63, 0]], [900, 0, [0x89, 37, 0]]];
if (!only.length || only.includes("bombo")) mp3(track(hit, 120), 1, "bombo", "highpass=f=300,equalizer=f=500:t=q:w=1:g=6,acompressor=threshold=0.1:ratio=4:makeup=3,");
if (!only.length) for (const [f, m, len] of [["acordes-g", notes(24, six.map(n => [n[0] - 12, n[2] - 12, n[0], n[1], n[2], n[0] + 12].map(x => 60 + x)), 3, 2.4), 18], ["acordes-b", notes(23, six.map(n => n.map(x => 48 + x)), 3, 1.6), 18], ["piano", notes(0, [0, 2, 4, 5, 7, 9, 11, 12].map(n => [60 + n]), 2, 1.3), 16]]) mp3(m, len, f);
fs.rmSync(tmp, { recursive: true });
