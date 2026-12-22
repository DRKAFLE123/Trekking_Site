import { getPayload } from "payload";
import config from "../../payload/payload.config";
// Set "Publish on" dates on drafts. Usage: SET="92=2026-11-06T03:15:00.000Z,93=..." node --env-file=.env sched.mjs
// Without SET it only prints the current state.
(async () => {
  const payload = await getPayload({ config });
  for (const pair of (process.env.SET || "").split(",").filter(Boolean)) {
    const [id, at] = pair.split("=");
    await payload.update({ collection: "blogPosts", id: Number(id), depth: 0, draft: true, overrideAccess: true, data: { scheduledPublishAt: at } as any });
  }
  for (const id of [90, 92, 93, 94, 95]) {
    const d = (await payload.findByID({ collection: "blogPosts", id, depth: 0, draft: true, overrideAccess: true })) as any;
    const l = (await payload.findByID({ collection: "blogPosts", id, depth: 0, draft: false, overrideAccess: true })) as any;
    const txt = JSON.stringify(d.body);
    console.log(`${id} ${d.slug} | latest:${d._status} main:${l._status} | publishOn:${d.scheduledPublishAt ?? "-"} | pub:${(d.publishedAt || "").slice(0, 10)} | blocks:${d.body.root.children.filter((n: any) => n.type === "block").length} imgs:${d.body.root.children.filter((n: any) => n.type === "upload").length} oldGuideText:${txt.includes("Not legally")}`);
  }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
