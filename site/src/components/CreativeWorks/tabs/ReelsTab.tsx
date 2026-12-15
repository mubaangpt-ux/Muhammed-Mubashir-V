import { useState } from "react";
import { creativeWorkAssets, type Company, type CreativeReel } from "../data";
import { MediaDialog } from "../Lightbox";
import { artworkPreview } from "../previews";

export default function ReelsTab({ company }: { company: Company }) {
  const [playing, setPlaying] = useState<CreativeReel | null>(null);
  const reels = company.reels ?? Array.from({ length: company.reelCount ?? 6 }, (_, index) => ({
    video: creativeWorkAssets.reel(company, index),
    cover: creativeWorkAssets.reelCover(company, index),
    label: `${company.name} reel ${index + 1}`,
  }));

  return (
    <>
      <div className="work-media-grid">
        {reels.map((reel) => (
          <button type="button" className="work-media-tile work-reel" key={reel.video} onClick={() => setPlaying(reel)} aria-label={`Play ${reel.label}`}>
            <img {...artworkPreview(reel.cover)} alt="" loading="lazy" decoding="async" />
            <span aria-hidden="true">▶</span>
          </button>
        ))}
      </div>
      {playing && (
        <MediaDialog label={playing.label} onClose={() => setPlaying(null)}>
          <video className="work-dialog-art" src={playing.video} poster={artworkPreview(playing.cover).src} aria-label={playing.label} controls playsInline autoPlay>
            {playing.captions && <track kind="captions" label="English" srcLang="en" src={playing.captions} />}
          </video>
          {playing.description && <p className="work-dialog-tools">{playing.description}</p>}
          <a href={playing.video} download>Download original</a>
        </MediaDialog>
      )}
    </>
  );
}
