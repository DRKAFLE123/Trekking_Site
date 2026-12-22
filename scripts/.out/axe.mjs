// Run axe-core (the engine behind Lighthouse accessibility) on live pages via headless Chrome CDP.
//   MSYS_NO_PATHCONV=1 node scripts/.out/axe.mjs / /b2b-partners
import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

const pages = process.argv.slice(2);
const AXE = fs.readFileSync("node_modules/axe-core/axe.min.js", "utf8");
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const port = 9450;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "axe-"));
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ok;
for (let i = 0; i < 40 && !ok; i++) { await sleep(250); ok = await fetch(`http://127.0.0.1:${port}/json/version`).then((r) => r.ok).catch(() => false); }
const tab = (await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json())).find((t) => t.type === "page");
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const wait = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m.result); delete wait[m.id]; } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await send("Network.enable");
await send("Network.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" });
await send("Emulation.setDeviceMetricsOverride", { width: 412, height: 915, deviceScaleFactor: 2, mobile: true });

for (const p of pages) {
  await send("Page.navigate", { url: "https://natureheaventreks.com" + p });
  await sleep(8000);
  await send("Runtime.evaluate", { expression: AXE });
  const r = await send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','best-practice'] } }).then(res => res.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, n: v.nodes.length, nodes: v.nodes.slice(0, 5).map(x => ({ t: x.target.join(' ').slice(0, 110), h: x.html.slice(0, 140), f: (x.failureSummary||'').replace(/\\s+/g,' ').slice(0, 160) })) })))`,
  });
  const v = r?.result?.value || [];
  console.log(`\n=== ${p}: ${v.length} rule(s) failing`);
  for (const x of v) {
    console.log(`- [${x.impact}] ${x.id} (${x.n}): ${x.help}`);
    for (const n of x.nodes) console.log(`     ${n.t}\n       ${n.h}\n       ${n.f}`);
  }
}
ws.close(); chrome.kill();
