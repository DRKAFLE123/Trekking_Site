import { getPayload } from "payload";
import crypto from "crypto";
import config from "../../payload/payload.config";
// Set tags, related treks and insert one Trek Card block before the FAQ on a DRAFT post.
//   ID=<post id> TAGS="a,b" TREKS="11,15" CARD=11 node --env-file=.env scripts/.out/post-extras.mjs
const ID = Number(process.env.ID), TAGS = (process.env.TAGS || "").split(",").map((s) => s.trim()).filter(Boolean);
const TREKS = (process.env.TREKS || "").split(",").map(Number).filter(Boolean), CARD = Number(process.env.CARD || 0);
(async () => {
  const payload = await getPayload({ config });
  const d = (await payload.findByID({ collection: "blogPosts", id: ID, depth: 0, draft: true, overrideAccess: true })) as any;
  const body = d.body; const kids = body.root.children;
  if (CARD && !kids.some((n: any) => n.type === "block")) {
    const at = kids.findIndex((n: any) => n.type === "heading" && /frequently asked/i.test((n.children || []).map((c: any) => c.text).join("")));
    kids.splice(at >= 0 ? at : kids.length, 0, { type: "block", fields: { id: crypto.randomBytes(12).toString("hex"), trek: CARD, blockName: "", blockType: "trekCardBlock", customOneLiner: "", headline: "", buttonText: "View Trek Details" }, format: "", version: 2 });
  }
  await payload.update({ collection: "blogPosts", id: ID, depth: 0, draft: true, overrideAccess: true, data: { body, tags: TAGS.map((tag) => ({ tag })), relatedTreks: TREKS } });
  const a = (await payload.findByID({ collection: "blogPosts", id: ID, depth: 0, draft: true, overrideAccess: true })) as any;
  console.log(`${ID} ${a._status} | tags: ${a.tags.map((t: any) => t.tag).join(", ")} | relatedTreks: ${a.relatedTreks.join(",")} | blocks: ${a.body.root.children.filter((n: any) => n.type === "block").length}`);
  process.exit(0);
})().catch((e) => { console.error(e.message, JSON.stringify(e.data?.errors)); process.exit(1); });
