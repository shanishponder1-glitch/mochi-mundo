// The browser checks at the same time; fails if one fails.
import { spawn } from "child_process";
const run = f => new Promise(r => { let out = ""; const c = spawn(process.execPath, ["test/" + f], { env: process.env }); c.stdout.on("data", d => out += d); c.stderr.on("data", d => out += d); c.on("close", code => { console.log(`--- ${f}\n${out}`); r(code); }); });
process.exit((await Promise.all(["smoke.mjs", "hogar.mjs", "gente.mjs"].map(run))).some(Boolean) ? 1 : 0);
