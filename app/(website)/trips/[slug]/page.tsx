import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Trek, Testimonial, Faq } from "@/types";
import { getPayload } from "payload";
import config from "@/payload/payload.config";
import { TREK_CARD_SELECT, TREK_LINK_POPULATE } from "@/lib/payload-select";
import TrekDetailClient from "@/components/TrekDetailClient";
import cloudinaryLoader, { getMediaUrl } from "@/lib/cloudinary-loader";
import { lexicalToParagraphs } from "@/lib/lexical-text";

export const revalidate = 86400; // Revalidate every 24 hours (86400 seconds) as requested

interface TripDetailPageProps {
  params: Promise<{ slug: string }>;
}

// Generate static params for all treks to pre-render pages
export async function generateStaticParams() {
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "treks",
      limit: 200,
      depth: 0,
    });
    return res.docs.map((trek: any) => ({
      slug: trek.slug,
    }));
  } catch (err: any) {
    console.warn("[Trips Page] generateStaticParams bypassed (normal for a fresh database during build):", err.message);
    return [];
  }
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: TripDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "treks",
      where: { slug: { equals: slug } },
      depth: 2,
    });
    const trek = (res.docs[0] || null) as unknown as Trek | null;
    if (!trek) {
      return { title: "Trip Not Found | Nature Heaven Trekking & Expedition" };
    }

    // Determine fallback social share image
    let heroImageUrl = "";
    const rawImage = getMediaUrl(trek.heroImage);
    if (rawImage) {
      heroImageUrl = cloudinaryLoader({ src: rawImage, width: 1200 });
    } else {
      heroImageUrl = "/opengraph-image"; // brand-generated 1200x630 fallback
    }

    const trekName = (trek.title || "").replace(/\s*[-–—]?\s*\d+\s*days?\s*$/i, "").trim();
    const title = trek.metaTitle || `${trekName} - ${trek.duration} Days`;
    const description = trek.metaDescription || `Join our private, customizable ${trek.duration}-day ${trekName}, guided by native Sherpa experts with a safe acclimatization schedule.`;
    const openGraphImages = heroImageUrl ? [{ url: heroImageUrl, alt: trek.title }] : [];

    return {
      title,
      description,
      alternates: { canonical: `/trips/${trek.slug}` },
      openGraph: {
        title,
        description,
        type: "website",
        url: `/trips/${trek.slug}`,
        images: openGraphImages,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: heroImageUrl ? [heroImageUrl] : [],
      },
    };
  } catch (err: any) {
    return {
      title: "Nature Heaven Trekking & Expedition",
    };
  }
}

export default async function TripDetailPage({ params }: TripDetailPageProps) {
  const { slug } = await params;
  let trek: Trek | null = null;
  let similarTreks: Trek[] = [];
  let displayTestimonials: Testimonial[] = [];
  let faqs: Faq[] = [];

  try {
    const payload = await getPayload({ config });
    const res = await payload.find({
      collection: "treks",
      where: { slug: { equals: slug } },
      depth: 2,
    });
    trek = (res.docs[0] || null) as unknown as Trek | null;

    if (trek) {
      // Fetch similar treks (same region, exclude current trek) in parallel with testimonials and FAQs
      const [allTreksRes, testimonialsRes, faqsRes] = await Promise.all([
        payload.find({
          collection: "treks",
          depth: 1,
          limit: 100,
          // Similar-trek cards only; without this every trek's full itinerary
          // was loaded just to pick three by region.
          select: TREK_CARD_SELECT,
        }),
        payload.find({
          collection: "testimonials",
          depth: 1,
          limit: 100,
          // Each testimonial's `trek` relation was populating the whole trek
          // document, and all testimonials are passed to the client slider.
          populate: TREK_LINK_POPULATE,
        }),
        payload.find({
          collection: "faqs",
          depth: 0,
          limit: 500, // Fetch all to filter in JS safely
        })
      ]);

      const allTreks = allTreksRes.docs as unknown as Trek[];
      similarTreks = allTreks
        .filter((t) => t.region?.slug === trek!.region?.slug && t.slug !== trek!.slug)
        .slice(0, 3);

      // Pass ALL testimonials to the client, sorted so the ones linked to
      // this specific trek come first, then everything else. The client-side
      // reviews slider handles pagination + filtering — we don't slice here.
      const testimonials = testimonialsRes.docs as unknown as Testimonial[];
      const trekSpecific = testimonials.filter((t) => t.trek?.slug === trek!.slug);
      const others = testimonials.filter((t) => t.trek?.slug !== trek!.slug);
      displayTestimonials = [...trekSpecific, ...others];

      // Filter FAQs: matches if treks array contains this trek ID OR showOnAllTreks is true
      const generalAndCategoryFaqs = faqsRes.docs.filter((faq: any) => {
        if (faq.showOnAllTreks === true) return true;
        if (faq.treks && faq.treks.length > 0) {
          const trekIds = faq.treks.map((t: any) => typeof t === 'object' ? t.id : t);
          return trekIds.includes(trek!.id);
        }
        return false;
      }) as unknown as Faq[];

      // Map trek-specific nested FAQs into the Faq interface format
      const trekSpecificFaqs = (trek.faqs || []).map((faq: any, idx: number) => ({
        id: `trek-faq-${idx}`,
        question: faq.question,
        category: faq.category || "general",
        answer: faq.answer,
      })) as unknown as Faq[];

      // Merge trek-specific FAQs first, then general/category FAQs
      faqs = [...trekSpecificFaqs, ...generalAndCategoryFaqs];
    }
  } catch (err: any) {
    console.warn("[Trip Detail Page] Failed to query trip details:", err.message);
  }

  if (!trek) {
    notFound();
  }

  // Extract a plain URL string for the schema `image` field. Passing the
  // full Payload media object leaks its internal `id` field which JSON-LD
  // interprets as `@id` (must be an IRI) and Google Search Console flags
  // as "Structured data with syntax errors detected: Incorrect value type
  // '@id'". Using getMediaUrl gives us just the string.
  const trekImageUrl = getMediaUrl(trek.heroImage);
  const SITE_URL = "https://natureheaventreks.com";

  // Schema: Breadcrumbs
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": SITE_URL,
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Trips",
        "item": `${SITE_URL}/trips`,
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": trek.title,
        "item": `${SITE_URL}/trips/${trek.slug}`,
      },
    ],
  };

  // Schema: Product (TouristTrip)
  const trekSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": trek.title,
    "sku": trek.slug,
    "brand": {
      "@type": "Brand",
      "name": "Nature Heaven Trekking & Expedition",
    },
    "description":
      trek.metaDescription || `Join our ${trek.duration}-day ${trek.title} in Nepal.`,
    "offers": {
      "@type": "Offer",
      "priceCurrency": "USD",
      "price": trek.discountedPrice || trek.price,
      "availability": "https://schema.org/InStock",
      "url": `${SITE_URL}/trips/${trek.slug}`,
    },
  };
  // Only include image when we actually have a URL. Omitting keeps the
  // schema valid; emitting an empty string or the media object breaks it.
  if (trekImageUrl) trekSchema.image = trekImageUrl;

  // Schema: FAQPage, from the same FAQs the page shows (answers are in the HTML even when collapsed).
  const faqEntities = faqs
    .map((f: any) => ({ q: String(f.question || "").trim(), a: lexicalToParagraphs(f.answer).join(" ").trim() }))
    .filter((f) => f.q && f.a)
    .map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }));

  return (
    <>
      {/* Inject Schema tags dynamically */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(trekSchema).replace(/</g, "\\u003c"),
        }}
      />
      {faqEntities.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqEntities }).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <TrekDetailClient
        trek={trek}
        similarTreks={similarTreks}
        testimonials={displayTestimonials}
        faqs={faqs}
      />
    </>
  );
}


