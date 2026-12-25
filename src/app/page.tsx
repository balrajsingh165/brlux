import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Preloader } from "@/components/ui/Preloader";
import { Nav } from "@/components/ui/Nav";
import { Cursor } from "@/components/ui/Cursor";
import { Concierge } from "@/components/ui/Concierge";
import { Watermark } from "@/components/ui/Watermark";
import { site } from "@/content/site";
import { Hero } from "@/components/sections/Hero";
import { Statement } from "@/components/sections/Statement";
import { Collections } from "@/components/sections/Collections";
import { Gallery } from "@/components/sections/Gallery";
import { Atelier } from "@/components/sections/Atelier";
import { Materials } from "@/components/sections/Materials";
import { Visit } from "@/components/sections/Visit";
import { Footer } from "@/components/sections/Footer";

export default function Home() {
  return (
    <SmoothScroll>
      <Preloader />
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Collections />
        <Gallery />
        <Atelier />
        <Materials />
        <Visit />
      </main>
      <Footer />
      <Concierge />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      {site.demoWatermark && <Watermark />}
    </SmoothScroll>
  );
}
