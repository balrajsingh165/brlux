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

export const categories = ["Sofas", "Beds", "Mattresses", "Dining sets", "Centre tables", "Office chairs"];

export type Photo = { src: string; w: number; h: number; render?: boolean };

const IMG = {
  storefront: { src: "/images/storefront.webp", w: 765, h: 1020 },
  floor: { src: "/images/showroom-floor.webp", w: 1280, h: 960 },
  woven: { src: "/images/showroom-woven-sofas.webp", w: 1280, h: 960 },
  lounge: { src: "/images/showroom-lounge.webp", w: 1280, h: 621 },
  sculpted: { src: "/images/sofa-sculpted-walnut-arm.webp", w: 1280, h: 960 },
  rosso: { src: "/images/bed-rosso-marble.webp", w: 1280, h: 960 },
  walnutBed: { src: "/images/bed-walnut-storage.webp", w: 765, h: 1020 },
  ivory: { src: "/images/sofa-ivory-cognac.webp", w: 1280, h: 853, render: true },
  emerald: { src: "/images/sofa-emerald-tufted.webp", w: 1280, h: 852, render: true },
  terracotta: { src: "/images/sofa-terracotta-set.webp", w: 1280, h: 853, render: true },
} satisfies Record<string, Photo>;

export const photos = IMG;

export type Piece = {
  id: string;
  name: string;
  category: string;
  materials: string;
  note: string;
  photo: Photo;
};

/** The pieces documented in the owner's photos. Renders are flagged by photo.render. */
export const pieces: Piece[] = [
  { id: "sculpted", name: "Sculpted walnut-arm sofa", category: "Sofas", materials: "Linen, cognac leather, walnut", note: "Carved walnut armrests over linen seats and cognac leather backs, shown with an octagonal stone table.", photo: IMG.sculpted },
  { id: "rosso", name: "Rosso marble bed", category: "Beds", materials: "Linen, rosso marble, brass", note: "A wide linen headboard cut diagonally by red marble and a brass line, with marble nightstands.", photo: IMG.rosso },
  { id: "woven", name: "Woven leather sofas", category: "Sofas", materials: "Woven leather, taupe leather", note: "Hand-woven leather sides around deep, stitched taupe cushions.", photo: IMG.woven },
  { id: "mocha", name: "Mocha lounge set", category: "Sofas", materials: "Mocha leather, marble", note: "Soft mocha leather sofas with checked cushions and a marble-top coffee table.", photo: IMG.lounge },
  { id: "walnut-bed", name: "Walnut storage bed", category: "Beds", materials: "Leather, walnut, brass", note: "A leather headboard over a storage base, with drum nightstands topped in brass.", photo: IMG.walnutBed },
  { id: "ivory", name: "Ivory & cognac sofa", category: "Sofas", materials: "Bouclé, cognac leather", note: "Rounded ivory bouclé seats wrapped in a cognac leather shell on slim legs.", photo: IMG.ivory },
  { id: "emerald", name: "Emerald tufted sofa", category: "Sofas", materials: "Emerald leather, walnut", note: "Deep green leather with channel-stitched seats, a tufted outer back and a walnut band.", photo: IMG.emerald },
  { id: "terracotta", name: "Terracotta set", category: "Living sets", materials: "Terracotta fabric, ivory fabric", note: "A terracotta three-seater with piping, paired with ivory framed armchairs.", photo: IMG.terracotta },
  { id: "dining", name: "Dining sets", category: "Dining sets", materials: "Marble, upholstered chairs", note: "Marble-top tables with upholstered chairs, set out on the showroom floor.", photo: IMG.floor },
];

export type Room = { id: string; title: string; line: string; photo: Photo };

export const rooms: Room[] = [
  { id: "living", title: "The living floor", line: "Sofas, armchairs and stone tables laid out the way they would sit at home.", photo: IMG.floor },
  { id: "salon", title: "The salon", line: "Carved walnut arms, linen and cognac leather around an octagonal stone table.", photo: IMG.sculpted },
  { id: "bedroom", title: "The bedroom", line: "Red marble, linen and a single brass line, made up and ready to sit on.", photo: IMG.rosso },
  { id: "lounge", title: "The lounge", line: "Mocha leather under warm cove lighting.", photo: IMG.lounge },
  { id: "woven", title: "The woven corner", line: "Leather woven by hand, stitched in taupe.", photo: IMG.woven },
];

export type Material = {
  name: string;
  where: string;
  care: string;
  photo: Photo;
  /** Point of the photo to centre on (0..1, from top-left) and how far to magnify. */
  focus: [number, number];
  zoom: number;
};

/** Close-ups cropped from the real photos. */
export const materials: Material[] = [
  { name: "Rosso marble", where: "Headboards, nightstands, table tops", care: "Use coasters and wipe citrus or wine away at once.", photo: IMG.rosso, focus: [0.36, 0.33], zoom: 6.7 },
  { name: "Brass", where: "Trims, inlays and legs", care: "Dry-dust; a mild polish brings the shine back.", photo: IMG.rosso, focus: [0.79, 0.76], zoom: 7.2 },
  { name: "Woven leather", where: "Sofa sides and backs", care: "Dust weekly and condition every 6 to 12 months.", photo: IMG.woven, focus: [0.43, 0.78], zoom: 5.4 },
  { name: "Walnut", where: "Arms, plinths and bases", care: "A dry cloth; keep it away from standing water and heat.", photo: IMG.sculpted, focus: [0.4, 0.71], zoom: 5.8 },
  { name: "Bouclé", where: "Seats and cushions", care: "Vacuum with a soft brush and blot spills, never rub.", photo: IMG.ivory, focus: [0.37, 0.62], zoom: 6.4 },
  { name: "Stone tops", where: "Centre and coffee tables", care: "Wipe spills quickly and reseal now and then.", photo: IMG.sculpted, focus: [0.63, 0.43], zoom: 6.4 },
];
