// Every internal link inside published blog posts: status, final destination, malformed URLs.
//   node scripts/.out/a2-links.mjs > seo-plan/a2-link-problems.tsv
import fs from "fs";
const B = JSON.parse(fs.readFileSync("seo-plan/.a1/blogs.json", "utf8")).docs;
const SITE = "https://natureheaventreks.com";
const found = new Map(); // raw url -> Set(slug)
for (const b of B) {
  const w = (x) => {
    if (!x) return;
    if (x.type === "link" || x.type === "autolink") {
      const u = x.fields?.url || "";
      if (u.startsWith("/") || /natureheaventreks\.com|%2F%2F/i.test(u)) (found.get(u) || found.set(u, new Set()).get(u)).add(`${b.id}:${b.slug}`);
    }
    (x.children || []).forEach(w);
  };
  w(b.body.root);
}
const out = ["status\traw_url\tfinal_url\tposts"];
let ok = 0;
for (const [raw, posts] of found) {
  let path = decodeURIComponent(raw).replace(/^(https?:\/\/)+/i, "").replace(/^(https?:\/\/)+/i, "");
  path = path.replace(/^(www\.)?natureheaventreks\.com/i, "") || "/";
  const malformed = !/^(\/|https:\/\/(www\.)?natureheaventreks\.com)/.test(raw) || /%2F|https?:\/\/https?/i.test(raw);
  let status = "ERR", final = "";
  try {
    const r = await fetch(SITE + path, { redirect: "follow" });
    const first = await fetch(SITE + path, { redirect: "manual" });
    status = first.status === 200 ? "200" : `${first.status}->${r.status}`;
    final = r.url.replace(SITE, "");
  } catch (e) { status = "ERR " + e.message; }
  if (status === "200" && !malformed) { ok++; continue; }
  out.push(`${malformed ? "MALFORMED " : ""}${status}\t${raw}\t${final}\t${[...posts].join(" ")}`);
}
console.log(out.join("\n"));
console.error(`${found.size} unique internal links, ${ok} fine, ${out.length - 1} need fixing`);
