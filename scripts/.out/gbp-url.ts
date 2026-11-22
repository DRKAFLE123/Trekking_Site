import { getPayload } from "payload";
import config from "../../payload/payload.config";
// 22 Nov: Google Reviews card -> Business Profile (Knowledge Graph id from Aryan's share link).
(async () => { const p = await getPayload({ config }); const s = (await p.find({ collection: "siteSettings", depth: 0, limit: 1, overrideAccess: true })).docs[0] as any;
  const platforms = s.reviewPlatforms.map((r: any) => r.name === "Google Reviews" ? { ...r, url: "https://www.google.com/search?kgmid=/g/11h89dkn6b" } : r);
  await p.update({ collection: "siteSettings", id: s.id, depth: 0, overrideAccess: true, data: { reviewPlatforms: platforms } as any });
  const a = (await p.find({ collection: "siteSettings", depth: 0, limit: 1, overrideAccess: true })).docs[0] as any;
  console.log(a.reviewPlatforms.map((r: any) => `${r.name}: ${r.url}`).join("\n")); process.exit(0); })().catch((e) => { console.error(e.message); process.exit(1); });
