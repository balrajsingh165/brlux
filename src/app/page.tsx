import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Preloader } from "@/components/ui/Preloader";
import { Nav } from "@/components/ui/Nav";
import { Cursor } from "@/components/ui/Cursor";
import { Concierge } from "@/components/ui/Concierge";
import { Watermark } from "@/components/ui/Watermark";
import { site } from "@/content/site";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Rooms } from "@/components/sections/Rooms";
import { Marquee } from "@/components/sections/Marquee";
import { Pieces } from "@/components/sections/Pieces";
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
        <Manifesto />
        <Rooms />
        <Marquee />
        <Pieces />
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
