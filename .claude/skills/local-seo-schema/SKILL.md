---
name: local-seo-schema
description: Local SEO for the BR Luxe showroom site — metadata, Open Graph, JSON-LD FurnitureStore schema, sitemap/robots, crawlable text alongside WebGL, and the Google Business Profile checklist. Use when touching layout metadata, adding pages, or when the owner supplies address/phone/hours.
---

# Local SEO for a showroom

A furniture showroom wins on "furniture shop near me", map results and its brand name. The 3D is invisible to crawlers, so the text around it must carry the meaning.

## Never invent business data

Address, phone, hours, geo coordinates, price range and reviews come **only** from `src/content/site.ts`. A field that is empty there is omitted from the schema; it is never filled with placeholders. Fake structured data can get a site penalised.

## JSON-LD

Render it in `layout.tsx` (or `page.tsx`) as `<script type="application/ld+json">`, built from `site`:

```ts
const ld = {
  "@context": "https://schema.org",
  "@type": "FurnitureStore",
  name: site.name,
  slogan: site.tagline,
  description: site.description,
  ...(site.phone && { telephone: site.phone }),
  ...(site.email && { email: site.email }),
  ...(site.address && { address: { "@type": "PostalAddress", streetAddress: site.address } }),
  ...(site.instagram && { sameAs: [site.instagram] }),
  image: "/images/storefront.webp",
};
```

Add `openingHoursSpecification` only once hours are structured data (days plus opens/closes), not free text. Escape `<` in the JSON (`.replace(/</g, "\\u003c")`).

## Metadata

- Set `metadataBase` from `process.env.NEXT_PUBLIC_SITE_URL`; the build warns while it is missing.
- Title pattern: `BR Luxe Furniture — Imported sofas, beds & dining | <City>`. Add the city only once it's known.
- The OG image is the storefront at dusk, 1200 × 630.
- Read `node_modules/next/dist/docs/` for `generateMetadata`, `sitemap.ts` and `robots.ts` in this Next.js version before adding them.

## Crawlable content

- Each section has a real `<h2>` and a sentence of plain text near its canvas. Canvases are `aria-hidden` or carry a `role="img"` label.
- Product names, materials and categories appear as text (Collections, ShowroomPanel), not only inside 3D.
- Images get descriptive `alt` text ("Rosso marble bed with brass inlay"), never "image1".

## Off-site checklist for the owner (highest value)

1. Claim the Google Business Profile with the exact name "BR Luxe Furniture", category "Furniture store", hours and photos. The site's photos can be reused.
2. Use the same name, address and phone (NAP) everywhere: site, GBP, JustDial, IndiaMart, Instagram.
3. Ask happy customers for Google reviews. Never post reviews on their behalf.
4. Link the site from the Instagram bio and the GBP.
