# Trip page upgrades: plan and Everest Base Camp pilot (26 Nov 2026, for Aryan's approval)

## What the audit found (11 main trips)

| Trip | Overview | Info panels | FAQs | Links to our guides | Map | Problem |
|---|---|---|---|---|---|---|
| Everest Base Camp (1) | 244w | 20 | **141** | 1 | yes | 1.28 MB page, 13,900 words; overview error ("then starting the ascent to the summit") |
| Annapurna Base Camp (3) | 343w | 6 | **104** | 0 | yes | |
| Mardi Himal (11) | 358w | 20 | 64 | 3 | yes | |
| Gokyo Ri (12) | 323w | 20 | 69 | 0 | yes | |
| Manaslu Circuit (2) | 313w | 21 | 61 | 2 | yes | |
| Langtang Valley (6) | 332w | 19 | 60 | 1 | **no** | 13-day sister trip still starts at Syabrubesi |
| Everest View (38) | 309w | 10 | 60 | 0 | **no** | FAQs numbered "1.", "2." in the question text |
| Poon Hill (15) | 180w | 6 | 20 | 0 | yes | days conflict (needs client) |
| Upper Mustang (29) | 361w | 12 | 20 | 0 | **no** | price review (permit now about US$350) |
| EBC heli tour (24) | 290w | **0** | 15 | 0 | no | |
| Kailash Mansarovar (16) | 443w | **2** | **0** | 0 | no | **Google does not index it** |

The main trips do not lack content; they have too much of the wrong kind:
- **Very long FAQ lists with one-line answers** (7–23 words each), many duplicated: EBC asks "Do I need a guide?" three times, permits four times, "cultural highlights" twice (one starts "8."). Thin, repeated Q&A reads to Google as low-quality filler, and it is not used for rich results (no FAQ data is output).
- **The same generic panels on every trip** (Arrival in Nepal, Accommodation in Kathmandu, Currency & Payment, Nepal Arrival & Visa): duplicated across about 10 trips and already covered by our travel-info pages.
- **Almost no links to our own guides**, so Google does not connect the trip page to the posts that rank (EBC cost, EBC in December, is it safe, beginners…).
- **Page weight:** the EBC page is 1.28 MB of HTML. Cutting thin text makes it faster.

## The upgrade (same recipe for every trip)
1. **Overview:** fix errors; 250–350 words written for a buyer; links to 5–8 of our guides (cost, best time, difficulty, safety, permits, packing, insurance, related trips).
2. **New "Cost and what's included" panel:** our price, what it covers, what it does not, and a link to the full cost guide.
3. **New "Best time" panel:** month-by-month in a few lines, with links to the seasonal guides.
4. **FAQs:** replace the long list with 15–20 real questions people search, each answered properly (40–90 words). Booking facts (20% deposit etc.) are kept word for word.
5. **Remove the 4 generic panels** (arrival, Kathmandu hotel, currency, visa); the overview links to the travel-info pages instead. Trek-specific panels stay.
6. **Google title and description:** keyword first, price and length in the description.
7. **Fix the data errors** found earlier on each trip.

Nothing is deleted from the CMS history: Payload keeps the old values in the database backup, and I keep a copy of every replaced field in `seo-plan/trip-upgrades/backup/`.

Proposed order: **EBC (pilot) → Kailash (needs most, not indexed) → ABC → Mardi → Manaslu → Gokyo → Everest View → Langtang → Upper Mustang → heli tour → Poon Hill (after the client confirms its days).**

---

## EBC pilot: exact changes

### Google title and description
- Title (stays): Everest Base Camp Trek 14 Days | Full Itinerary
- **Description (new, 155):** Everest Base Camp trek, 14 days from US$1,566: Lukla flights, guide, porter, permits and all meals on the trek. Itinerary, cost, best time and difficulty.

### Overview (new, replaces the current text)
The Everest Base Camp trek is the classic Himalayan journey: two weeks on foot through the Sherpa homeland of the Khumbu, from Lukla to Everest Base Camp (5,364m) and the viewpoint of Kala Patthar (5,545m), with Everest, Lhotse, Nuptse and Ama Dablam in view. No climbing skills are needed; it is a long walk at high altitude on a well-marked trail with lodges every hour or two.

Our 14-day itinerary flies to Lukla, walks through Phakding to Namche Bazaar and spends rest days in Namche and Dingboche to acclimatise before Lobuche, Gorak Shep and Base Camp. You climb Kala Patthar at dawn for the best close view of Everest, then walk back down to Lukla. The trip is private, with a licensed English-speaking guide, a porter for every two trekkers, all meals on the trek and both permits included; see the full list under "Cost and what's included".

**Plan your trek:** [Everest Base Camp trek cost](/blogs/everest-base-camp-trek-cost) · [Is it safe to trek to EBC?](/blogs/is-it-safe-to-trek-to-everest-base-camp) · [EBC in December](/blogs/everest-base-camp-trek-in-december) · [EBC in January and February](/blogs/everest-base-camp-trek-in-january-and-february) · [Do you need to climb Kala Patthar?](/blogs/does-the-everest-base-camp-trek-5364m-need-to-climb-the-kala-patthar-at-5545-m) · [Preventing altitude sickness](/blogs/how-to-prevent-altitude-sickness-while-trekking-in-nepal) · [Packing list](/packing-list) · [Travel insurance](/blogs/travel-insurance-for-trekking-in-nepal) · [Getting to Nepal and visas](/travel-info/getting-to-nepal-and-visas).

Short on time? See the 7-day [Everest View trek](/trips/everest-view-trek) or the [EBC helicopter tour](/trips/everest-base-camp-heli-tour).

### New panel: "Cost and what's included"
Our private 14-day trek costs from **US$1,566 per person**.

Included: Lukla flights (from Kathmandu or Manthali) and the shared transfer to Manthali when needed; airport pick-up and drop-off; 13 nights' accommodation on the trek; breakfast, lunch and dinner on the trek; a licensed English-speaking guide; a porter for every two trekkers; the Sagarmatha National Park permit and the Khumbu Pasang Lhamu fee; a sleeping bag, down jacket and duffel bag if needed; basic medical kit and oximeter checks.

Not included: international flights; Nepal visa; hotels and meals in Kathmandu before and after the trek; travel insurance covering high altitude and helicopter evacuation (required); tips; snacks, drinks, hot showers, Wi-Fi and charging.

For a full budget, including what to carry in cash, read the [Everest Base Camp trek cost](/blogs/everest-base-camp-trek-cost) guide.

### New panel: "Best time for the Everest Base Camp trek"
- **October–November:** the clearest skies and the busiest trails.
- **March–May:** warmer, rhododendrons lower down; April–May is the Everest climbing season, so Base Camp is full of expedition tents.
- **December–February:** quiet, clear and very cold (−15 to −20°C at night at Gorak Shep); see [EBC in December](/blogs/everest-base-camp-trek-in-december) and [January and February](/blogs/everest-base-camp-trek-in-january-and-february).
- **June–September:** monsoon; cloud, rain lower down and frequent Lukla flight delays.

### Panels removed (4, duplicated on every trip)
Arrival in Nepal · Accommodation in Kathmandu · Currency & Payment Information · Nepal Arrival & Visa Information. (Linked from the overview instead: /travel-info/getting-to-nepal-and-visas.)

### FAQs: 141 → 20

| # | Category | Question | Answer (new or kept) |
|---|---|---|---|
| 1 | general | How much does the Everest Base Camp trek cost? | Our private 14-day trek costs from US$1,566 per person, including Lukla flights, a licensed guide, a porter for every two trekkers, permits and all meals on the trek. Independent trekkers usually spend US$1,100–1,400 and guided packages range from about US$1,300 to over US$2,900. See the [EBC cost guide](/blogs/everest-base-camp-trek-cost). |
| 2 | general | How many days does the Everest Base Camp trek take? | 14 days from Kathmandu on our itinerary: 11 days of trekking from Lukla and back, including rest days in Namche Bazaar and Dingboche, plus arrival and departure. We recommend keeping one or two spare days for Lukla flight delays. |
| 3 | prep_fitness | How difficult is the Everest Base Camp trek? | It is a hard trek because of altitude, not technical difficulty. You walk 5–7 hours a day on a good trail and sleep above 4,900m for two nights. Fit beginners who train and take the acclimatisation days succeed; read [is it safe to trek to EBC](/blogs/is-it-safe-to-trek-to-everest-base-camp). |
| 4 | prep_fitness | Can beginners do the Everest Base Camp trek? | Yes, if they are fit and patient. Train for two or three months with long hill walks and stairs, and follow an itinerary with acclimatisation days. If you are unsure, the 7-day [Everest View trek](/trips/everest-view-trek) is a gentler start. |
| 5 | general | How high is Everest Base Camp? | Everest Base Camp is at 5,364m (17,598ft). The highest point of the trek is Kala Patthar at 5,545m (18,192ft), and the highest night is at Gorak Shep, 5,164m. |
| 6 | weather_seasons | What is the best time for the Everest Base Camp trek? | October–November and March–May. Autumn has the clearest skies; spring is warmer and coincides with the Everest climbing season. December–February is clear but very cold; June–September is the monsoon. |
| 7 | weather_seasons | Can you trek to Everest Base Camp in winter? | Yes. December to February is quiet and usually clear, but nights at Gorak Shep drop to −15 to −20°C and some higher lodges close. Bring four-season gear and keep spare days; see [EBC in January and February](/blogs/everest-base-camp-trek-in-january-and-february). |
| 8 | permits | Which permits do I need, and are they included? | Two: the Sagarmatha National Park permit and the Khumbu Pasang Lhamu Rural Municipality fee, about NPR 6,000 in total for most foreigners. Both are included in our trek. |
| 9 | guides_staff | Do I need a guide for Everest Base Camp? | The Everest region's local government does not require one, unlike most of Nepal, but most first-time trekkers take a guide for safety, altitude and logistics. Our trek includes a licensed English-speaking guide. Read [can you trek in Nepal without a guide](/blogs/trekking-in-nepal-without-a-guide). |
| 10 | health_safety | How do I avoid altitude sickness on the EBC trek? | Walk slowly, drink 3–4 litres of water a day, take the rest days in Namche and Dingboche, and tell your guide about any headache, nausea or breathlessness early. If symptoms get worse, the treatment is to go down. See [preventing altitude sickness](/blogs/how-to-prevent-altitude-sickness-while-trekking-in-nepal). |
| 11 | transportation_flights | How do I get to Lukla, and what if flights are delayed? | You fly from Kathmandu or, in busy seasons, from Manthali (Ramechhap), about 4–5 hours' drive from Kathmandu. Flights depend on visibility and are sometimes delayed or cancelled; keep at least one spare day before your flight home, two in winter. |
| 12 | accommodation_facilities | What is included in the trek price? | Lukla flights, airport transfers, 13 nights' accommodation on the trek, all meals on the trek, a licensed guide, a porter for every two trekkers, both permits, and a sleeping bag, down jacket and duffel bag if needed. See "Cost and what's included" above. |
| 13 | accommodation_facilities | What is not included? | International flights, the Nepal visa, hotels and meals in Kathmandu, travel insurance (required), tips, and personal extras such as snacks, drinks, hot showers, Wi-Fi and charging. |
| 14 | accommodation_facilities | Where do we stay on the trek? | In teahouse lodges: rooms with attached bathrooms where available in Lukla, Phakding and Namche, and standard twin rooms with shared bathrooms higher up. Rooms are simple; the dining room stove is the warm place in the evening. |
| 15 | insurance_visa | Do I need travel insurance? | Yes. Your policy must cover trekking up to at least 6,000m and helicopter evacuation. Read our [travel insurance guide](/blogs/travel-insurance-for-trekking-in-nepal). |
| 16 | guides_staff | How much should I tip my guide and porter? | Tips are not included. A common guide is about US$10–15 a day for a guide and US$8–12 a day for a porter on a private trek; see [how much to tip](/blogs/how-much-to-tip-trekking-guides-and-porters-in-nepal). |
| 17 | booking_payments | How do I book, and how much is the deposit? | Fill in the booking form and pay a 20% deposit to confirm your booking; you receive a confirmation with your trip details. The remaining balance is settled before the trek begins or on arrival in Kathmandu. *(company facts kept from the current answers)* |
| 18 | booking_payments | What payment methods do you accept? | Bank transfer, online payment and other secure options arranged during booking. *(kept)* |
| 19 | booking_payments | Can I cancel or change my booking? | Yes. Cancellation and date-change terms depend on the notice period; deposits are partially refundable depending on timing. *(kept)* |
| 20 | general | Can I customise the itinerary or book a private trek? | Yes. All our treks run privately, and the itinerary can be adjusted, for example adding Gokyo or the Cho La pass, or extra rest days. *(kept, with examples)* **Check: is every trek private?** |

## What I need from you
1. Approve the recipe, or tell me what to keep (for example, "keep more FAQs").
2. Approve the EBC pilot to go live. I will save a backup of every replaced field, measure page size before and after, and run the head check.
3. FAQ 20: is every trek private (the site sells "private trekking")? If not, I will reword it.
