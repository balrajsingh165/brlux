import { site } from "@/content/site";

export function Footer() {
  const year = 2026;
  return (
    <footer className="relative overflow-hidden bg-mahogany-deep px-6 pt-24 pb-10 md:px-12">
      <div className="flex flex-col justify-between gap-10 md:flex-row">
        <p className="max-w-sm text-linen/70">{site.description}</p>
        <nav aria-label="Footer" className="flex gap-10 text-sm">
          <ul className="space-y-3">
            <li><a href="#collections" className="hover:text-brass">Collections</a></li>
            <li><a href="#gallery" className="hover:text-brass">Showroom</a></li>
            <li><a href="#atelier" className="hover:text-brass">Atelier</a></li>
          </ul>
          <ul className="space-y-3">
            <li><a href="#visit" className="hover:text-brass">Visit</a></li>
            <li><a href={site.mapsUrl} target="_blank" rel="noreferrer" className="hover:text-brass">Directions</a></li>
            {site.instagram && (
              <li><a href={site.instagram} target="_blank" rel="noreferrer" className="hover:text-brass">Instagram</a></li>
            )}
          </ul>
        </nav>
      </div>

      <p aria-hidden="true" className="display mt-24 select-none whitespace-nowrap text-center text-[clamp(4rem,17vw,19rem)] leading-[0.8] tracking-[0.02em] text-linen/[0.08]">
        BR LUXE
      </p>

      <div className="mt-8 flex flex-col justify-between gap-2 border-t border-linen/10 pt-6 text-xs text-linen/50 md:flex-row">
        <p>© {year} {site.name}</p>
        <p>{site.tagline}</p>
      </div>
    </footer>
  );
}
