import { useState } from "react";
import { creativeWorkAssets, type Company, type CreativeImageItem } from "../data";
import { artworkPreview } from "../previews";
import Lightbox from "../Lightbox";

export default function PostersTab({ company, carousels = false }: { company: Company; carousels?: boolean }) {
  const [open, setOpen] = useState<CreativeImageItem[] | null>(null);
  const [showAll, setShowAll] = useState(false);
  const fallback = Array.from({ length: company.posterCount ?? 9 }, (_, index) => ({
    type: "single" as const,
    alt: `${company.name} poster ${index + 1}`,
    src: creativeWorkAssets.poster(company, index),
  }));
  const posters = (company.posterGallery ?? fallback)
    .filter((item) => carousels ? item.type === "carousel" : item.type === "single")
    .flatMap((item) => {
      const slides = "slides" in item && item.slides?.length ? item.slides : item.src ? [{ src: item.src, alt: item.alt }] : [];
      return slides.length ? [{ alt: item.alt, slides }] : [];
    });
  const visible = showAll ? posters : posters.slice(0, 8);
  const format = carousels ? "carousels" : "posters";

  return (
    <>
      <div className="work-media-grid">
        {visible.map(({ alt, slides }) => (
          <button type="button" key={slides[0].src} className="work-media-tile" onClick={() => setOpen(slides)}>
            <img {...artworkPreview(slides[0].src)} alt={alt} loading="lazy" decoding="async" />
            {slides.length > 1 && <span>{slides.length} slides</span>}
          </button>
        ))}
      </div>
      {posters.length > 8 && (
        <button type="button" className="work-outline work-more" aria-expanded={showAll} onClick={() => setShowAll((current) => !current)}>
          {showAll ? `Show fewer ${format}` : `Show all ${posters.length} ${format}`}
        </button>
      )}
      {open && <Lightbox images={open} initialIndex={0} onClose={() => setOpen(null)} />}
    </>
  );
}
