import { Fragment, useEffect, useRef, useState } from "react";

import CompanyCard from "./CompanyCard";
import { companies } from "./data";
import ExpandPanel from "./ExpandPanel";

export default function CreativeWorks() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [columns, setColumns] = useState(1);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tablet = matchMedia("(min-width: 768px)");
    const desktop = matchMedia("(min-width: 1024px)");
    const syncColumns = () => setColumns(desktop.matches ? 3 : tablet.matches ? 2 : 1);
    syncColumns();
    tablet.addEventListener("change", syncColumns);
    desktop.addEventListener("change", syncColumns);
    return () => {
      tablet.removeEventListener("change", syncColumns);
      desktop.removeEventListener("change", syncColumns);
    };
  }, []);

  // Smooth scroll to panel after it appears
  useEffect(() => {
    if (!expandedId || !panelOpen || !panelRef.current) return;
    const t = window.setTimeout(() => {
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      panelRef.current?.scrollIntoView({ behavior, block: "nearest" });
    }, 80);
    return () => window.clearTimeout(t);
  }, [expandedId, panelOpen]);

  const expandedIndex = companies.findIndex((company) => company.id === expandedId);
  const expandedCompany = companies[expandedIndex];
  const rowEnd = Math.min(Math.ceil((expandedIndex + 1) / columns) * columns, companies.length) - 1;

  function handleToggle(id: string) {
    // Same card: toggle close
    if (expandedId === id && panelOpen) {
      setPanelOpen(false);
      return;
    }
    // Different card: instantly switch (no double-close flash)
    setExpandedId(id);
    // If a panel is already open, close then reopen in the new row
    if (panelOpen) {
      setPanelOpen(false);
      requestAnimationFrame(() => setPanelOpen(true));
    } else {
      setPanelOpen(true);
    }
  }

  function handlePanelExited() {
    if (!panelOpen) setExpandedId(null);
  }

  return (
    <section className="relative overflow-hidden bg-transparent px-3 py-14 md:px-4 md:py-16">
      <div className="relative mx-auto max-w-[82rem]">
        <div className="mb-8 max-w-2xl md:mb-10">
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.36em] text-[#93c5fd]/75">
            Creative Works
          </p>
          <h2
            className="text-balance text-4xl font-semibold text-white md:text-5xl"
            style={{ fontFamily: "Orbitron, sans-serif", letterSpacing: "-0.03em" }}
          >
            Creative Studio
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-400">
            Brand identities, digital experiences &amp; visual systems.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {companies.map((company, index) => (
            <Fragment key={company.id}>
              <CompanyCard
                company={company}
                isExpanded={expandedId === company.id && panelOpen}
                onToggle={() => handleToggle(company.id)}
              />
              {expandedCompany && index === rowEnd && (
                <div className="col-span-full" ref={panelRef}>
                  <ExpandPanel
                    key={expandedCompany.id}
                    company={expandedCompany}
                    onClose={() => setPanelOpen(false)}
                    open={panelOpen}
                    onExited={handlePanelExited}
                  />
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
