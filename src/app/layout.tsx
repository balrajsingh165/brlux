import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Instrument_Sans } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl && { metadataBase: new URL(siteUrl) }),
  title: `${site.name} | ${site.tagline}`,
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    images: [{ url: "/images/storefront.webp", width: 765, height: 1020, alt: "The BR Luxe Furniture storefront" }],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#1c120e",
};

/** FurnitureStore structured data, built only from fields the owner has filled in. */
const jsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FurnitureStore",
  name: site.name,
  slogan: site.tagline,
  description: site.description,
  image: "/images/storefront.webp",
  ...(siteUrl && { url: siteUrl }),
  ...(site.phone && { telephone: site.phone }),
  ...(site.email && { email: site.email }),
  ...(site.address && { address: { "@type": "PostalAddress", streetAddress: site.address } }),
  ...(site.instagram && { sameAs: [site.instagram] }),
}).replace(/</g, "\\u003c");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bodoni.variable} ${instrument.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        {children}
      </body>
    </html>
  );
}
