import { getPayload } from "payload";
import config from "../../payload/payload.config";
// 22 Nov factual trek fixes (no client decision needed). Treks have no drafts. DRY=1 prints only.
type Fix = { id: number; arrays?: [string, string][]; set?: Record<string, any>; trimDay3?: boolean };
const FIXES: Fix[] = [
  // Upper Mustang permit: US$50 per day since the cabinet decision of 18 Nov 2025 (Rising Nepal). Price unchanged.
  { id: 29, arrays: [["Upper Mustang Restricted Area Permit (USD 500 per person for the first 10 days, plus a daily fee thereafter)", "Upper Mustang Restricted Area Permit (USD 50 per person per day in the restricted area, the rate since November 2025)"]] },
  // Langtang 9-day: Day 3 title wrapped in line breaks (renders blank); grade matches our posts (max 4,773–4,984m viewpoints).
  { id: 6, trimDay3: true, set: { difficulty: "moderate" } },
  // Kala Patthar is 5,545m on all our other pages.
  { id: 36, arrays: [["Kala Patthar (5,555m)", "Kala Patthar (5,545m)"]] },
  // 5,545m = 18,192ft (not 18,519ft).
  { id: 1, arrays: [["18,519 ft", "18,192 ft"], ["18,519ft", "18,192ft"]] },
  // Nepal–Bhutan tour had Everest-trek text; neutral, accurate wording until the client sends hotel/meal details.
  { id: 54, set: { accommodationType: "Hotels in Kathmandu, Pokhara and Bhutan", mealsIncluded: "Meals as listed in the day-by-day itinerary" } },
];
(async () => {
  const p = await getPayload({ config });
  for (const f of FIXES) {
    const t = (await p.findByID({ collection: "treks", id: f.id, depth: 0, overrideAccess: true })) as any;
    const data: any = { ...(f.set || {}) };
    for (const field of ["dayByDayItinerary", "inclusions"]) {
      let s = JSON.stringify(t[field] || []); const before = s;
      for (const [a, b] of f.arrays || []) s = s.split(a).join(b);
      if (s !== before) data[field] = JSON.parse(s);
    }
    if (f.trimDay3) { const it = data.dayByDayItinerary || JSON.parse(JSON.stringify(t.dayByDayItinerary)); it[2].title = String(it[2].title).trim(); data.dayByDayItinerary = it; }
    const changes = Object.keys(data);
    console.log(f.id, t.slug, "changes:", changes.join(", ") || "none", f.set ? JSON.stringify(f.set) : "");
    if (changes.length && process.env.DRY !== "1") await p.update({ collection: "treks", id: f.id, depth: 0, overrideAccess: true, data });
  }
  process.exit(0);
})().catch((e) => { console.error(e.message, JSON.stringify(e.data?.errors)); process.exit(1); });
