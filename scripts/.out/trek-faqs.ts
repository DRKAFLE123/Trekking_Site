import { getPayload } from "payload";
import config from "../../payload/payload.config";
// List a trek's FAQ questions with answer length. ID=1 node --env-file=.env trek-faqs.mjs
const plain = (n: any): string => (n == null ? "" : typeof n === "string" ? n : n.text ?? (n.root ? plain(n.root) : (n.children || []).map(plain).join(" ")));
(async () => {
  const p = await getPayload({ config });
  const t = (await p.findByID({ collection: "treks", id: Number(process.env.ID), depth: 0, overrideAccess: true })) as any;
  (t.faqs || []).forEach((f: any, i: number) => console.log(`${i + 1}\t${f.category || "-"}\t${plain(f.answer).split(/\s+/).length}w\t${f.question}`));
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
