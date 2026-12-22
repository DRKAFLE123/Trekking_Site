// Measure FCP/LCP under Lighthouse-like mobile throttling (slow 4G, 4x CPU) via CDP.
//   MSYS_NO_PATHCONV=1 node scripts/.out/lcp.mjs / 3
import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

const p = process.argv[2] || "/";
const DESKTOP = process.argv.includes("--desktop");
const runs = Number(process.argv[3] || 3);
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
for (let run = 0; run < runs; run++) {
  const port = 9500 + run;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lcp-"));
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "about:blank"], { stdio: "ignore" });
  let ok;
  for (let i = 0; i < 40 && !ok; i++) { await sleep(250); ok = await fetch(`http://127.0.0.1:${port}/json/version`).then((r) => r.ok).catch(() => false); }
  const tab = (await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json())).find((t) => t.type === "page");
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait[m.id]) { wait[m.id](m.result); delete wait[m.id]; } };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Network.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Linux; Android 14; Moto G Power) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" });
  if (DESKTOP) { await send("Network.emulateNetworkConditions", { offline: false, latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (10 * 1024 * 1024) / 8 }); await send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.CPU || 1) }); await send("Emulation.setDeviceMetricsOverride", { width: 1350, height: 940, deviceScaleFactor: 1, mobile: false }); }
  else { await send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await send("Emulation.setDeviceMetricsOverride", { width: 412, height: 823, deviceScaleFactor: 1.75, mobile: true }); }
  await send("Page.enable");
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__lcp=0;window.__lcpEl='';window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push([Math.round(e.startTime),Math.round(e.duration),(e.attribution&&e.attribution[0]&&e.attribution[0].containerSrc)||''])}).observe({type:'longtask',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries()){window.__lcp=e.startTime;window.__lcpEl=(e.element&&e.element.tagName)+' '+(e.url||'').slice(0,90)}}).observe({type:'largest-contentful-paint',buffered:true});` });
  await send("Page.navigate", { url: `https://natureheaventreks.com${p}${p.includes("?") ? "&" : "?"}r=${Date.now()}` });
  await sleep(15000);
  const v = (await send("Runtime.evaluate", { returnByValue: true, expression: `({fcp:(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0, lcp:window.__lcp, el:window.__lcpEl, ttfb:performance.getEntriesByType('navigation')[0].responseStart, nav:performance.getEntriesByType('navigation')[0].responseEnd, hero:(performance.getEntriesByType('resource').filter(r=>r.name.includes('cloudinary')).sort((a,b)=>a.startTime-b.startTime).slice(0,3).map(r=>Math.round(r.startTime)+'-'+Math.round(r.responseEnd)+' '+r.name.split('/').slice(-2).join('/').slice(0,40)).join(' ; ')), lt:window.__lt, js:Math.round(performance.getEntriesByType('resource').filter(r=>r.initiatorType==='script').reduce((m,r)=>Math.max(m,r.responseEnd),0))})` })).result.value;
  results.push(v);
  console.log(`run ${run + 1}: TTFB ${Math.round(v.ttfb)}ms htmlEnd ${Math.round(v.nav)} FCP ${Math.round(v.fcp)}ms  LCP ${Math.round(v.lcp)}ms jsEnd ${v.js}
   cloudinary: ${v.hero}
   TBT~${v.lt.filter(t=>t[0]>v.fcp).reduce((a,t)=>a+Math.max(0,t[1]-50),0)}ms longtasks: ${v.lt.map(t=>t[0]+'+'+t[1]).join(' ')}`);
  ws.close(); chrome.kill();
}
const med = (k) => results.map((r) => r[k]).sort((a, b) => a - b)[Math.floor(results.length / 2)];
console.log(`median: FCP ${Math.round(med("fcp"))}ms  LCP ${Math.round(med("lcp"))}ms`);
