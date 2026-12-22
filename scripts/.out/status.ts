import { getPayload } from "payload";
import config from "../../payload/payload.config";
(async () => {
  const payload = await getPayload({ config });
  for (const id of [90, 89, 57, 51, 42, 37]) {
    const d = (await payload.findByID({ collection: "blogPosts", id, depth: 0, draft: true, overrideAccess: true })) as any;
    const l = (await payload.findByID({ collection: "blogPosts", id, depth: 0, draft: false, overrideAccess: true }).catch(() => null)) as any;
    const latest = (await payload.findVersions({ collection: "blogPosts", where: { parent: { equals: id } }, sort: "-updatedAt", limit: 1, depth: 0, overrideAccess: true })).docs[0] as any;
    console.log(`${id} ${d.slug} | live: ${l ? l._status + ' "' + l.title + '"' : "NOT PUBLISHED"} | newest version: ${latest?.version?._status} ${latest?.updatedAt?.slice(0, 16)} | draft title: "${d.title}"`);
  }
  const pub = await payload.count({ collection: "blogPosts", where: { _status: { equals: "published" } }, overrideAccess: true });
  console.log("published posts:", pub.totalDocs);
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
