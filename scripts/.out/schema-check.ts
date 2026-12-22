import { getPayload } from "payload";
import config from "../../payload/payload.config";

const why = (e: any) => `${String(e?.cause?.message || "")} || ${String(e?.message || "").slice(-400)}`;

(async () => {
  const payload = await getPayload({ config });
  const bad: string[] = [];
  const only = process.argv[2];
  for (const c of payload.config.collections) {
    if (only && c.slug !== only) continue;
    try {
      const r = await payload.find({ collection: c.slug as any, limit: 2, depth: 1, overrideAccess: true });
      console.log("ok  ", c.slug.padEnd(28), r.totalDocs);
    } catch (e: any) {
      bad.push(c.slug);
      console.log("FAIL", c.slug.padEnd(28), why(e));
    }
  }
  if (!only) {
    for (const g of payload.config.globals || []) {
      try {
        await payload.findGlobal({ slug: g.slug as any, depth: 1, overrideAccess: true });
        console.log("ok  ", ("global:" + g.slug).padEnd(28));
      } catch (e: any) {
        bad.push(g.slug);
        console.log("FAIL", ("global:" + g.slug).padEnd(28), why(e));
      }
    }
  }
  console.log(bad.length ? "SCHEMA_PROBLEMS " + bad.join(",") : "ALL_OK");
  process.exit(0);
})().catch((e) => {
  console.error("BOOT_FAIL", e.message);
  process.exit(1);
});
