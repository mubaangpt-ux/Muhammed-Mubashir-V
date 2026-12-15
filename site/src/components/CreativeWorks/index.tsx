import { lazy, Suspense, useState } from "react";
import { companies, tabLabels, type Company, type Tab } from "./data";
import Lightbox from "./Lightbox";
import { artworkPreview } from "./previews";
import BusinessCardsTab from "./tabs/BusinessCardsTab";
import LogoTab from "./tabs/LogoTab";
import PostersTab from "./tabs/PostersTab";
import ReelsTab from "./tabs/ReelsTab";
import WebAppTab from "./tabs/WebAppTab";
import WebsiteTab from "./tabs/WebsiteTab";
import { workArtwork } from "../work/artwork.mjs";

const DocumentTab = lazy(() => import("./tabs/DocumentTab"));

const featured = [
  { id: "alameen", artwork: workArtwork.transport },
  { id: "180degree", artwork: workArtwork.meal },
  { id: "bluemark", artwork: workArtwork.property },
  { id: "raslanbc", artwork: workArtwork.raslan },
];

const wall = [
  workArtwork.rental,
  workArtwork.meal,
  workArtwork.wash,
  workArtwork.property,
  workArtwork.limousine,
  workArtwork.raslan,
];

type Format = Tab | "carousels";

function Gallery({ company }: { company: Company }) {
  const formats: Format[] = company.deliverables.flatMap((tab) => {
    if (tab !== "posters" || !company.posterGallery) return [tab];
    const choices: Format[] = [];
    if (company.posterGallery.some((item) => item.type === "single")) choices.push("posters");
    if (company.posterGallery.some((item) => item.type === "carousel")) choices.push("carousels");
    return choices;
  });
  const [format, setFormat] = useState<Format>(formats[0]);

  function renderGallery() {
    switch (format) {
      case "posters": return <PostersTab key={format} company={company} />;
      case "carousels": return <PostersTab key={format} company={company} carousels />;
      case "reels": return <ReelsTab company={company} />;
      case "website": return <WebsiteTab company={company} />;
      case "webapp": return <WebAppTab company={company} />;
      case "logo": return <LogoTab company={company} />;
      case "profile": return <DocumentTab key={format} company={company} kind={format} />;
      case "brandidentity": return <DocumentTab key={format} company={company} kind={format} />;
      case "businesscards": return <BusinessCardsTab company={company} />;
    }
  }

  return (
    <>
      <div className="work-filters" role="group" aria-label="Filter by format">
        {formats.map((tab) => (
          <button type="button" key={tab} aria-pressed={tab === format} onClick={() => setFormat(tab)}>
            {tab === "carousels" ? "Carousels" : tabLabels[tab]}
          </button>
        ))}
      </div>
      <div className="work-gallery-content">
        <Suspense fallback={<p role="status">Loading document preview…</p>}>{renderGallery()}</Suspense>
      </div>
    </>
  );
}

export default function CreativeWorks() {
  const [activeId, setActiveId] = useState(companies[0].id);
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [artworkIndex, setArtworkIndex] = useState<number | null>(null);
  const activeCompany = companies.find((company) => company.id === activeId) ?? companies[0];

  return (
    <>
      <section id="work-brands" className="work-brands" aria-labelledby="work-brands-title">
        <div className="work-shell">
          <div className="work-section-heading">
            <h2 id="work-brands-title">Behind the work.</h2>
            <p>Pick a card to see the brief for each brand.</p>
          </div>
          <div className="work-badges">
            {featured.map(({ id, artwork }) => {
              const company = companies.find((item) => item.id === id);
              if (!company) return null;
              const flipped = flippedId === id;
              return (
                <article className="work-badge" key={id}>
                  <div className="work-badge-strap" aria-hidden="true" />
                  <button
                    type="button"
                    className="work-flip"
                    aria-label={`${company.name} project brief`}
                    aria-pressed={flipped}
                    onClick={() => setFlippedId(flipped ? null : id)}
                  >
                    <span className="work-flip-inner">
                      <span className="work-flip-face work-flip-front" aria-hidden={flipped}>
                        <img {...artworkPreview(artwork.src, "(max-width: 47rem) 45vw, 275px")} alt="" loading="lazy" decoding="async" />
                        <span>{company.name}</span>
                      </span>
                      <span className="work-flip-face work-flip-back" aria-hidden={!flipped}>
                        <strong>{company.name}</strong>
                        <span>{company.description}</span>
                      </span>
                    </span>
                  </button>
                  <a href="#work-archive" onClick={() => setActiveId(id)} aria-label={`View work by ${company.name}`}>
                    View work <span aria-hidden="true">↘</span>
                  </a>
                </article>
              );
            })}
          </div>
          <p className="work-brand-summary sr-only" aria-live="polite">
            {companies.find((company) => company.id === flippedId)?.description}
          </p>
        </div>
      </section>

      <section className="work-wall-section work-shell" aria-labelledby="work-wall-title">
        <div className="work-section-heading work-heading-inline">
          <h2 id="work-wall-title">In the studio.</h2>
          <p>Campaign art, social content, and design for screen.</p>
        </div>
        <div className="work-wall">
          {wall.map((art, index) => (
            <button type="button" key={art.src} className="work-wall-tile" onClick={() => setArtworkIndex(index)}>
              <img {...artworkPreview(art.src, "(max-width: 47rem) 30vw, 180px")} alt={art.alt} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
        {artworkIndex !== null && <Lightbox images={wall} initialIndex={artworkIndex} onClose={() => setArtworkIndex(null)} />}
      </section>

      <section id="work-archive" className="work-archive work-shell" aria-labelledby="work-archive-title">
        <div className="work-section-heading work-heading-inline">
          <div>
            <h2 id="work-archive-title">Creative archive.</h2>
            <p>{activeCompany.description}</p>
          </div>
          <div className="work-company-filter">
            <label htmlFor="work-company">Brand</label>
            <select id="work-company" value={activeId} onChange={(event) => setActiveId(event.target.value)}>
              {companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
            </select>
          </div>
        </div>
        <Gallery key={activeCompany.id} company={activeCompany} />
      </section>
    </>
  );
}
