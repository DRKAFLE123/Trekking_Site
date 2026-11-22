import { getPayload } from "payload";
import config from "../../payload/payload.config";
(async () => { const p = await getPayload({ config }); for (const id of process.env.IDS!.split(",").map(Number)) { const t = (await p.findByID({ collection: "treks", id, depth: 0, overrideAccess: true })) as any;
  console.log(`\n== ${id} ${t.slug} difficulty=${t.difficulty} | acc=${t.accommodationType} | meals=${t.mealsIncluded}`);
  (t.dayByDayItinerary || []).forEach((d: any, i: number) => { if (process.env.DAYS?.split(",").includes(String(i + 1))) console.log(`  D${i + 1}`, JSON.stringify({ title: d.title, keys: Object.keys(d) })); });
  for (const s of t.inclusions || []) for (const pt of s.points || []) { const v = JSON.stringify(pt); if (/500|Restricted/i.test(v)) console.log("  INC", s.heading, v); } }
  process.exit(0); })().catch((e) => { console.error(e.message); process.exit(1); });
