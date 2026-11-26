import { getPayload } from "payload";
import config from "../../payload/payload.config";
// Print FAQ answers for given categories, the overview text and info-section sizes. ID=1 CATS="booking_payments"
const plain = (n: any): string => (n == null ? "" : typeof n === "string" ? n : n.text ?? (n.root ? plain(n.root) : (n.children || []).map(plain).join(" ")));
(async () => {
  const p = await getPayload({ config });
  const t = (await p.findByID({ collection: "treks", id: Number(process.env.ID), depth: 0, overrideAccess: true })) as any;
  const cats = (process.env.CATS || "").split(",");
  for (const f of t.faqs || []) if (cats.includes(f.category)) console.log(`Q: ${f.question}\nA: ${plain(f.answer).replace(/\s+/g, " ").trim()}\n`);
  console.log("OVERVIEW:", plain(t.overview).replace(/\s+/g, " ").trim());
  console.log("\nINFO SECTIONS:"); for (const s of t.tripInfoSections || []) console.log(`- ${s.title}: ${plain(s.content).split(/\s+/).length}w`);
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
