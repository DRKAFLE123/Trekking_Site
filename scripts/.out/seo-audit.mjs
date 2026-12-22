// Site-wide on-page SEO audit of every URL in the live sitemap.
//   node scripts/.out/seo-audit.mjs > scripts/.out/seo-audit.json
const SITE = "https://natureheaventreks.com";
const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const dec = (s) => (s || "").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').trim();
const meta = (h, attr, v) => dec((h.match(new RegExp(`<meta[^>]*${attr}="${v}"[^>]*content="([^"]*)"`, "i")) || h.match(new RegExp(`<meta[^>]*content="([^"]*)"[^>]*${attr}="${v}"`, "i")) || [])[1]);
const pages = {};
const inlinks = {};
const linkStatus = {};
const pool = async (items, n, fn) => { const q = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
await pool(urls, 6, async (u) => {
  const r = await fetch(`${u}${u.includes("?") ? "&" : "?"}audit=1`, { redirect: "manual" });
  const h = await r.text();
  const path = u.replace(SITE, "") || "/";
  const body = h.replace(/<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>|<nav[\s\S]*?<\/nav>/gi, "");
  const links = [...h.matchAll(/<a[^>]*href="(\/[^"#?]*)/g)].map((m) => m[1].replace(/\/$/, "") || "/");
  const bodyLinks = new Set([...body.matchAll(/<a[^>]*href="(\/[^"#?]*)/g)].map((m) => m[1].replace(/\/$/, "") || "/"));
  for (const l of new Set(links)) (inlinks[l] ||= new Set()).add(path);
  const imgs = [...h.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  pages[path] = {
    status: r.status,
    title: dec((h.match(/<title>([^<]*)/) || [])[1]),
    desc: meta(h, "name", "description"),
    ogImage: meta(h, "property", "og:image"),
    ogTitle: meta(h, "property", "og:title"),
    canonical: (h.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/) || [])[1] || "",
    robots: meta(h, "name", "robots"),
    h1: [...h.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => dec(m[1].replace(/<[^>]+>/g, ""))),
    jsonld: [...h.matchAll(/"@type":"([A-Za-z]+)"/g)].map((m) => m[1]).filter((v, i, a) => a.indexOf(v) === i),
    imgNoAlt: imgs.filter((t) => !/\balt=/.test(t)).length, // alt="" is correct for decorative images
    imgs: imgs.length,
    bodyInternalLinks: bodyLinks.size,
    links: [...new Set(links)],
  };
});
// Status of every internal link target (catches 404s and redirect hops).
const targets = [...new Set(Object.values(pages).flatMap((p) => p.links))];
await pool(targets, 6, async (t) => { const r = await fetch(SITE + t, { redirect: "manual", method: "GET" }).catch(() => null); linkStatus[t] = r ? r.status : 0; });
for (const p of Object.values(pages)) delete p.links;
const brokenLinks = Object.entries(linkStatus).filter(([, s]) => s >= 400 || s === 0).map(([t, s]) => ({ t, s, from: [...(inlinks[t] || [])].slice(0, 5) }));
const redirectLinks = Object.entries(linkStatus).filter(([, s]) => s >= 300 && s < 400).map(([t, s]) => ({ t, s, from: [...(inlinks[t] || [])].slice(0, 5) }));
const orphans = Object.keys(pages).filter((p) => p !== "/" && ![...(inlinks[p] || [])].some((f) => f !== p));
console.log(JSON.stringify({ pages, brokenLinks, redirectLinks, orphans, inlinkCount: Object.fromEntries(Object.keys(pages).map((p) => [p, (inlinks[p] || new Set()).size])) }, null, 1));
