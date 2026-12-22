import { getPayload } from "payload";
import fs from "fs";
import config from "../../payload/payload.config";
// FILE=seo-plan/ctr-2026-12-05.json [DRY=1] node --env-file=.env scripts/.out/seo-set.mjs
// Entries: {kind:"post"|"trek"|"path", id|path, title, desc}. Posts with a newer draft are skipped.
(async () => {
  const p = await getPayload({ config });
  const list = JSON.parse(fs.readFileSync(process.env.FILE!, "utf8"));
  const dry = process.env.DRY === "1";
  for (const e of list) {
    if (e.title.length > 60) { console.log("TOO LONG", e.title.length, e.title); continue; }
    if (e.kind === "post") {
      const v = await p.findVersions({ collection: "blogPosts", where: { parent: { equals: e.id } }, sort: "-updatedAt", limit: 1, overrideAccess: true, depth: 0 });
      if ((v.docs[0] as any)?.version?._status === "draft") { console.log("SKIP draft on top", e.id); continue; }
      const d: any = await p.findByID({ collection: "blogPosts", id: e.id, depth: 0, overrideAccess: true });
      if (d._status !== "published") { console.log("SKIP unpublished", e.id); continue; }
      e.old = { title: d.seo?.metaTitle, desc: d.seo?.metaDescription };
      if (!dry) await p.update({ collection: "blogPosts", id: e.id, depth: 0, overrideAccess: true, data: { seo: { ...d.seo, metaTitle: e.title, metaDescription: e.desc }, _status: "published" } });
    } else if (e.kind === "trek") {
      const d: any = await p.findByID({ collection: "treks", id: e.id, depth: 0, overrideAccess: true });
      e.old = { title: d.metaTitle, desc: d.metaDescription };
      if (!dry) await p.update({ collection: "treks", id: e.id, depth: 0, overrideAccess: true, data: { metaTitle: e.title, metaDescription: e.desc } });
    } else {
      const s: any = (await p.find({ collection: "siteSettings", limit: 1, depth: 0, overrideAccess: true })).docs[0];
      const row = s.pageSeo.find((r: any) => r.path === e.path);
      e.old = { title: row.metaTitle, desc: row.metaDescription };
      row.metaTitle = e.title; row.metaDescription = e.desc;
      if (!dry) await p.update({ collection: "siteSettings", id: s.id, depth: 0, overrideAccess: true, data: { pageSeo: s.pageSeo } });
    }
    console.log(dry ? "DRY" : "SAVED", e.kind, e.id ?? e.path, `${e.title.length}/${e.desc.length}`, "|", e.old.title, "->", e.title);
  }
  if (!dry) fs.writeFileSync(process.env.FILE!.replace(".json", ".done.json"), JSON.stringify(list, null, 1));
  process.exit(0);
})();
