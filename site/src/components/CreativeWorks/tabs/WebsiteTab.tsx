import { useState } from "react";
import Lightbox from "../Lightbox";
import { creativeWorkAssets, type Company } from "../data";
import { artworkPreview } from "../previews";

export default function WebsiteTab({ company }: { company: Company }) {
  const [index, setIndex] = useState<number | null>(null);
  const screenshots = company.websiteGallery ?? Array.from({ length: 3 }, (_, i) => ({
    src: creativeWorkAssets.website(company, i),
    alt: `${company.name} website screen ${i + 1}`,
  }));

  return (
    <>
      <div className="work-media-grid">
        {screenshots.map((image, i) => (
          <button type="button" key={image.src} className="work-media-tile work-media-screen" onClick={() => setIndex(i)}>
            <img {...artworkPreview(image.src)} alt={image.alt} loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
      {index !== null && <Lightbox images={screenshots} initialIndex={index} onClose={() => setIndex(null)} />}
    </>
  );
}
