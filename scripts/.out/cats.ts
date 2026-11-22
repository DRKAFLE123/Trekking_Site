import { getPayload } from "payload";
import config from "../../payload/payload.config";
(async () => { const p = await getPayload({ config }); const r = await p.find({ collection: "blogPosts", limit: 500, depth: 0, overrideAccess: true, select: { category: true } as any }); const c: Record<string, number> = {}; for (const d of r.docs as any[]) c[d.category] = (c[d.category] || 0) + 1; console.log(JSON.stringify(c)); process.exit(0); })().catch((e) => { console.error(e.message); process.exit(1); });
