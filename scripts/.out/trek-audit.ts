import { getPayload } from "payload";
import config from "../../payload/payload.config";
// Audit trip pages: overview length/links, info sections, FAQs, meta. SLUGS="a,b" node --env-file=.env trek-audit.mjs
const plain = (n: any): string => (n == null ? "" : typeof n === "string" ? n : n.text ?? (n.root ? plain(n.root) : (n.children || []).map(plain).join(" ")));
(async () => {
  const p = await getPayload({ config });
  for (const slug of process.env.SLUGS!.split(",")) {
    const t = (await p.find({ collection: "treks", where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true })).docs[0] as any;
    const ov = plain(t.overview);
    const links = (JSON.stringify(t.overview || "").match(/"url":"[^"]+"/g) || []).length;
    console.log(`\n== ${t.id} ${slug} | ${t.duration}d US$${t.discountedPrice ?? t.price} | overview ${ov.split(/\s+/).filter(Boolean).length}w, ${links} links | map:${t.mapImage ? "y" : "n"} gallery:${(t.gallery || []).length} video:${t.youtubeVideoId ? "y" : "n"} groupDisc:${(t.groupDiscounts || []).length}`);
    console.log(`   meta: ${t.metaTitle || "-"} | ${(t.metaDescription || "-").slice(0, 90)}`);
    console.log(`   info: ${(t.tripInfoSections || []).map((s: any) => s.title).join(" / ")}`);
    console.log(`   faqs ${(t.faqs || []).length}: ${(t.faqs || []).slice(0, 4).map((f: any) => f.question).join(" | ")}`);
  }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
