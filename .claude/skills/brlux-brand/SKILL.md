---
name: brlux-brand
description: BR Luxe Furniture brand rules for this repo — palette, typography, copy voice, photo inventory and where business details live. Use before adding or restyling any page, section, or copy on the BR Luxe site.
---

# BR Luxe Furniture: brand guide

The brand comes from the real showroom: a mahogany facade with a perforated triangle screen,
white channel letters, and the tagline **"Imported elegance · Timeless comfort."** Products are
imported sofas, beds, dining sets, centre tables, mattresses and office chairs.

## Palette (tokens in `src/app/globals.css`)

| Token | Hex | Use |
|---|---|---|
| `espresso` | `#1c120e` | Page base, the facade after dusk |
| `mahogany` / `mahogany-deep` | `#4a2520` / `#2d1814` | Rooms section, Visit and deep panels |
| `brass` / `brass-soft` | `#c29a5b` / `#d9bd8a` | The only accent: primary CTA, focus ring, eyebrows |
| `linen` | `#ede6db` | Text on dark |
| `ink` | `#2a1c17` | Text on linen |
| `cognac` | `#9a5b34` | Rare secondary accent on linen |
| `stone` | `#9c8f80` | Muted labels on dark |

The redesign is dark editorial throughout: espresso and mahogany sections, linen type, full-bleed photos. Keep brass for one thing per viewport.

## Type

- Display: **Bodoni Moda** (`.display` class, `font-display`). Also used for the 3D signage via
  `public/fonts/bodoni-moda-latin-{600,700}-normal.woff` (troika needs woff, not woff2).
- Body: **Instrument Sans**.
- No ALL-CAPS labels in the UI (the 3D signage is the exception because the real sign is caps).
- Headlines are sentence case. Italic brass is the accent for a second line or key phrase ("timeless comfort.", "to touch."), and is used at most once per heading.

## Copy voice

Plain, specific and in sentence case. Say what happens ("Get directions", "Ask about this finish").
**Never invent facts**: no years in business, awards, counts, hours, addresses or claims about sourcing trips.
Business details live only in `src/content/site.ts`. An empty field hides its UI, so leave it empty
rather than adding a placeholder.

## Photos (`public/images/*.webp`, originals in `assets/source-photos/`)

| File | What it shows | Real or render |
|---|---|---|
| `storefront` | Building facade in daylight | real |
| `showroom-floor`, `showroom-woven-sofas`, `showroom-lounge` | Showroom interiors | real |
| `bed-rosso-marble`, `bed-walnut-storage` | Beds on the floor | real |
| `sofa-sculpted-walnut-arm` | Sofa set on the floor | real |
| `sofa-ivory-cognac`, `sofa-emerald-tufted`, `sofa-terracotta-set` | Studio renders | render |

Do not caption renders as "photographed in our showroom".

To add a photo, convert it to WebP (max 2000px wide, q≈84) with the project's sharp, keep the
original in `assets/source-photos/`, and register it in `site.ts` (`IMG`/`photos`, then `pieces`, `rooms` or `materials`).
