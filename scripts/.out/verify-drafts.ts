import { getPayload } from "payload";
import config from "../../payload/payload.config";
// Read-only check of draft posts: links resolve, images present, guide-rule wording, word count.
const S = "https://natureheaventreks.com";
const IDS = [90, 91, 92, 93, 94, 95, 37, 51, 42, 89, 57, 54];
const LATER = new Set(["/blogs/poon-hill-trek-for-beginners", "/blogs/annapurna-base-camp-trek-in-winter", "/blogs/everest-base-camp-trek-in-december", "/blogs/mardi-himal-trek-cost", "/blogs/internet-phone-signal-nepal-treks"]);
(async () => {
  const payload = await getPayload({ config });
  const seen = new Map<string, number>();
  for (const id of IDS) {
    const d = (await payload.findByID({ collection: "blogPosts", id, depth: 0, draft: true, overrideAccess: true })) as any;
    const links: string[] = []; let text = "", imgs = 0, cards = 0;
    const w = (x: any) => { if (!x) return; if (x.type === "link") links.push(x.fields?.url || ""); if (x.type === "upload") imgs++; if (x.type === "block") cards++; if (x.text) text += x.text + " "; (x.children || []).forEach(w); }; w(d.body?.root);
    const bad: string[] = [];
    for (const u of new Set(links)) {
      const path = u.replace(S, "");
      if (LATER.has(path)) continue;
      if (!seen.has(u)) { let c = 0; try { c = (await fetch(u.startsWith("/") ? S + u : u, { redirect: "manual" })).status; } catch { c = 0; } seen.set(u, c); }
      const c = seen.get(u)!; if (c !== 200 && u.startsWith(S)) bad.push(`${c} ${path}`); else if (!(c >= 200 && c < 400) && !u.startsWith(S)) bad.push(`ext ${c} ${u.slice(0, 60)}`);
    }
    const guide = (text.match(/[^.]*\b(mandatory|legally|must trek|required for foreign|requires foreign|without a (licensed )?guide)\b[^.]*\./gi) || []).map((s) => s.trim().slice(0, 170));
    console.log(`\n# ${id} ${d.slug} [${d._status}] ${text.split(/\s+/).length} words | imgs ${imgs} | cards ${cards} | links ${links.length} | cover ${d.coverImage ?? "NONE"}\n  bad links: ${bad.join("; ") || "none"}${guide.length ? "\n  guide claims: " + guide.join(" || ") : ""}`);
  }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
