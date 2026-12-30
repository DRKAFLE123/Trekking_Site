import { getPayload } from "payload";
import crypto from "crypto";
import fs from "fs";
import config from "../../payload/payload.config";
// Trip page upgrade from a JSON spec (scripts/.out/trip-specs/<slug>.json). Backs up replaced fields first.
//   SPEC=scripts/.out/trip-specs/x.json DRY=1 node --env-file=.env scripts/.out/trek-upgrade.mjs
// Spec: { id, metaTitle?, metaDescription?, overview?: md, addPanels?: [{title, icon, md}], removePanels?: [title],
//         replaceFaqs?: [{c, q, a(md)}], inclusionsReplace?: [[from, to]], exclusionsReplace?: [[from, to]], dayFields?: {n: {accommodation, meals}} }
// Markdown supported: paragraphs, "- " bullets, **bold**, [text](url), | tables |.
const S = "https://natureheaventreks.com";
const DRY = process.env.DRY === "1";
const spec = JSON.parse(fs.readFileSync(process.env.SPEC!, "utf8"));
const nid = () => crypto.randomBytes(12).toString("hex");
const txt = (text: string, format = 0) => ({ mode: "normal", text, type: "text", style: "", detail: 0, format, version: 1 });
const link = (url: string, children: any[]) => { const u = url.startsWith("/") ? S + url : url; return { id: nid(), type: "link", fields: { url: u, newTab: !u.startsWith(S), linkType: "custom" }, format: "", indent: 0, version: 3, direction: null, children }; };
function inline(s: string): any[] {
  const out: any[] = []; const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g; let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(s))) { if (m.index > last) out.push(txt(s.slice(last, m.index))); if (m[1]) out.push(link(m[2], [txt(m[1])])); else out.push(txt(m[3], 1)); last = m.index + m[0].length; }
  if (last < s.length) out.push(txt(s.slice(last))); return out;
}
const para = (s: string) => ({ type: "paragraph", children: inline(s), direction: "ltr", format: "", indent: 0, version: 1, textFormat: 0, textStyle: "" });
const list = (items: string[]) => ({ type: "list", tag: "ul", listType: "bullet", start: 1, format: "", indent: 0, version: 1, direction: "ltr", children: items.map((it, i) => ({ type: "listitem", value: i + 1, format: "", indent: 0, version: 1, direction: "ltr", children: inline(it) })) });
const cell = (s: string, h: boolean) => ({ type: "tablecell", format: "", indent: 0, colSpan: 1, rowSpan: 1, version: 1, headerState: h ? 1 : 0, backgroundColor: null, direction: null, children: [para(s)] });
const table = (rows: string[][]) => ({ type: "table", format: "", indent: 0, version: 1, direction: null, children: rows.map((r, i) => ({ type: "tablerow", format: "", height: null, indent: 0, version: 1, direction: null, children: r.map((c) => cell(c, i === 0)) })) });
function rich(md: string) {
  const lines = md.replace(/\r/g, "").split("\n"); const nodes: any[] = []; let i = 0;
  while (i < lines.length) {
    const l = lines[i].trim();
    if (!l) { i++; continue; }
    if (l.startsWith("- ")) { const items: string[] = []; while (i < lines.length && lines[i].trim().startsWith("- ")) items.push(lines[i++].trim().slice(2)); nodes.push(list(items)); continue; }
    if (l.startsWith("|")) { const rows: string[][] = []; while (i < lines.length && lines[i].trim().startsWith("|")) { const r = lines[i++].trim(); if (/^\|[\s:|-]+\|$/.test(r)) continue; rows.push(r.slice(1, -1).split("|").map((c) => c.trim())); } nodes.push(table(rows)); continue; }
    const buf: string[] = []; while (i < lines.length && lines[i].trim() && !lines[i].trim().startsWith("- ") && !lines[i].trim().startsWith("|")) buf.push(lines[i++].trim());
    nodes.push(para(buf.join(" ")));
  }
  return { root: { type: "root", format: "", indent: 0, version: 1, direction: "ltr", children: nodes } };
}
(async () => {
  const p = await getPayload({ config });
  const t = (await p.findByID({ collection: "treks", id: spec.id, depth: 0, overrideAccess: true })) as any;
  const backupDir = "seo-plan/trip-upgrades/backup"; fs.mkdirSync(backupDir, { recursive: true });
  const backupFile = `${backupDir}/${t.id}-${t.slug}.json`;
  if (!fs.existsSync(backupFile)) fs.writeFileSync(backupFile, JSON.stringify({ savedAt: new Date().toISOString(), overview: t.overview, tripInfoSections: t.tripInfoSections, faqs: t.faqs, metaTitle: t.metaTitle, metaDescription: t.metaDescription, inclusions: t.inclusions, title: t.title, duration: t.duration, dayByDayItinerary: t.dayByDayItinerary }, null, 1));
  const data: any = {};
  if (spec.set) Object.assign(data, spec.set); // plain fields, e.g. {title, duration}
  if (spec.dayTitles) data.dayByDayItinerary = (t.dayByDayItinerary || []).map((d: any, i: number) => (spec.dayTitles[i + 1] ? { ...d, title: spec.dayTitles[i + 1] } : d));
  if (spec.dayFields) data.dayByDayItinerary = (data.dayByDayItinerary || t.dayByDayItinerary || []).map((d: any, i: number) => ({ ...d, ...(spec.dayFields[i + 1] || {}) })); // e.g. {"2": {accommodation, meals}}
  if (spec.exclusionsReplace) { let s = JSON.stringify(t.exclusions); for (const [a, b] of spec.exclusionsReplace) { if (!s.includes(a)) throw new Error("exclusion not found: " + a); s = s.split(a).join(b); } data.exclusions = JSON.parse(s); }
  if (spec.metaTitle) data.metaTitle = spec.metaTitle;
  if (spec.metaDescription) data.metaDescription = spec.metaDescription;
  if (spec.overview) data.overview = rich(spec.overview);
  if (spec.addPanels || spec.removePanels) {
    const keep = (t.tripInfoSections || []).filter((s: any) => !(spec.removePanels || []).includes(String(s.title).trim()));
    const removed = (t.tripInfoSections || []).length - keep.length;
    const added = (spec.addPanels || []).map((x: any) => ({ title: x.title, icon: x.icon, content: rich(x.md) }));
    const addedTitles = new Set(added.map((a: any) => a.title));
    data.tripInfoSections = [...added, ...keep.filter((s: any) => !addedTitles.has(String(s.title).trim()))].map(({ id, ...s }: any) => s);
    console.log(`panels: removed ${removed}${(spec.removePanels || []).length !== removed ? ` (of ${(spec.removePanels || []).length} requested!)` : ""}, added ${added.length}, total ${data.tripInfoSections.length}`);
  }
  if (spec.replaceFaqs) data.faqs = spec.replaceFaqs.map((f: any) => ({ question: f.q, category: f.c, answer: rich(f.a), isFeatured: false }));
  if (spec.inclusionsReplace) { let s = JSON.stringify(t.inclusions); for (const [a, b] of spec.inclusionsReplace) { if (!s.includes(a)) console.warn("inclusion not found: " + a); s = s.split(a).join(b); } data.inclusions = JSON.parse(s); }
  const bad = JSON.stringify(data).match(/https:\/\/natureheaventreks\.com\/[^"]*/g) || [];
  console.log(`${t.id} ${t.slug}: fields ${Object.keys(data).join(", ")} | faqs ${(t.faqs || []).length} -> ${data.faqs ? data.faqs.length : "same"} | meta ${data.metaTitle ? data.metaTitle.length : "-"}/${data.metaDescription ? data.metaDescription.length : "-"}`);
  console.log("LINKS " + [...new Set(bad)].join(" "));
  if (!DRY) { await p.update({ collection: "treks", id: t.id, depth: 0, overrideAccess: true, data }); console.log("SAVED"); }
  process.exit(0);
})().catch((e) => { console.error(e.message, JSON.stringify(e.data?.errors)); process.exit(1); });
