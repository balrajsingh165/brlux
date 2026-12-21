/**
 * All copy and business details live here so the site can be updated
 * without touching components. Empty strings hide the matching UI.
 */
type SiteInfo = {
  name: string;
  short: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  mapsUrl: string;
  demoWatermark: boolean;
};

export const site: SiteInfo = {
  name: "BR Luxe Furniture",
  short: "BR Luxe",
  tagline: "Imported elegance. Timeless comfort.",
  description:
    "BR Luxe Furniture brings imported sofas, beds and dining sets to one showroom floor, so you can sit, touch and compare before you choose.",

  // TODO(owner): fill these in. Leaving a field empty hides its button/line.
  phone: "", // e.g. "+91 90000 00000"
  whatsapp: "", // digits only with country code, e.g. "919000000000"
  email: "",
  address: "", // e.g. "Plot 12, Main Road, City 000000"
  hours: "", // e.g. "Open every day, 10:30 am to 9:00 pm"
  instagram: "", // full URL
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=BR+Luxe+Furniture",
  // Set to false to remove the slanted "DEMO" overlay before launch.
  demoWatermark: true,
};

export type Collection = {
  name: string;
  note: string;
  image?: string;
};

/** Matches the categories on the showroom's side signboard. */
export const collections: Collection[] = [
  { name: "Sofas", note: "Leather, bouclé and velvet sets", image: "/images/sofa-ivory-cognac.webp" },
  { name: "Beds", note: "Upholstered and marble-panelled frames", image: "/images/bed-rosso-marble.webp" },
  { name: "Living sets", note: "Sofas, armchairs and rugs styled together", image: "/images/sofa-terracotta-set.webp" },
  { name: "Centre tables", note: "Stone tops on sculpted bases", image: "/images/showroom-woven-sofas.webp" },
  { name: "Dining sets", note: "Marble tables with upholstered chairs", image: "/images/showroom-floor.webp" },
  { name: "Mattresses", note: "Try them on the floor, not in a photo" },
  { name: "Office chairs", note: "For the study and the boardroom" },
];

export type GalleryItem = {
  src: string;
  title: string;
  caption: string;
  w: number;
  h: number;
};

export const gallery: GalleryItem[] = [
  { src: "/images/showroom-floor.webp", title: "The showroom floor", caption: "Living, bedroom and dining, laid out as rooms", w: 1280, h: 960 },
  { src: "/images/sofa-ivory-cognac.webp", title: "Ivory & cognac", caption: "Bouclé seats wrapped in a cognac leather shell", w: 1280, h: 853 },
  { src: "/images/bed-rosso-marble.webp", title: "Rosso marble bed", caption: "Linen headboard cut with red marble and brass", w: 1280, h: 960 },
  { src: "/images/sofa-emerald-tufted.webp", title: "Emerald tufted", caption: "Deep green leather with a walnut band", w: 1280, h: 852 },
  { src: "/images/showroom-woven-sofas.webp", title: "Woven leather", caption: "Hand-woven sides, stitched taupe cushions", w: 1280, h: 960 },
  { src: "/images/sofa-terracotta-set.webp", title: "Terracotta set", caption: "A three-seater with two framed armchairs", w: 1280, h: 853 },
  { src: "/images/sofa-sculpted-walnut-arm.webp", title: "Sculpted walnut arm", caption: "Carved armrests over linen and leather", w: 1280, h: 960 },
  { src: "/images/bed-walnut-storage.webp", title: "Walnut storage bed", caption: "Leather headboard, hydraulic storage base", w: 765, h: 1020 },
  { src: "/images/showroom-lounge.webp", title: "The lounge", caption: "Mocha leather under warm cove lighting", w: 1280, h: 621 },
];

export type Finish = {
  id: string;
  name: string;
  kind: "leather" | "boucle" | "velvet";
  color: string;
  /** colour of the scatter cushions on this finish */
  accent: string;
};

export const finishes: Finish[] = [
  { id: "cognac", name: "Cognac leather", kind: "leather", color: "#8a4f2c", accent: "#efe6d8" },
  { id: "ivory", name: "Ivory bouclé", kind: "boucle", color: "#e8e0d2", accent: "#a5643a" },
  { id: "emerald", name: "Emerald leather", kind: "leather", color: "#1f3d38", accent: "#d9c9a8" },
  { id: "terracotta", name: "Terracotta velvet", kind: "velvet", color: "#a24a31", accent: "#e9dfcf" },
  { id: "mocha", name: "Mocha leather", kind: "leather", color: "#5a3a2c", accent: "#5a3a2c" },
];

export type Wood = { id: string; name: string; color: string };

export const woods: Wood[] = [
  { id: "walnut", name: "Walnut", color: "#4a2c1c" },
  { id: "oak", name: "Smoked oak", color: "#7a5a3e" },
  { id: "ebony", name: "Ebony", color: "#1d1512" },
];

export const materials = [
  { name: "Rosso marble", note: "Red stone with white veining, used on bed panels and table tops" },
  { name: "Brushed brass", note: "Trim, legs and inlays that warm up under lamplight" },
  { name: "Walnut", note: "Solid arms, plinths and table bases" },
  { name: "Bouclé", note: "A looped wool weave that softens a room" },
] as const;
