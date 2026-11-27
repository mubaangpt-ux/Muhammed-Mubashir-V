const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const numberFormat = new Intl.NumberFormat("en-US");
let teardown: (() => void) | undefined;

function observeMetrics() {
  teardown?.();
  const cards = document.querySelectorAll<HTMLElement>("[data-metric]");
  if (!cards.length || !("IntersectionObserver" in window)) return;

  const motionSections = document.querySelectorAll(".hero-section, .ticker-section");
  const motionObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting);
  });
  motionSections.forEach((section) => motionObserver.observe(section));

  const active = new Map<HTMLElement, { end: number; suffix: string; start: number; original: string }>();
  let frame = 0;
  function animate(now: number) {
    for (const [counter, value] of active) {
      const progress = Math.min((now - value.start) / 1100, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const text = progress === 1 ? value.original : numberFormat.format(Math.round(value.end * eased)) + value.suffix;
      if (counter.textContent !== text) counter.textContent = text;
      if (progress === 1) active.delete(counter);
    }
    frame = active.size ? requestAnimationFrame(animate) : 0;
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      if (!isIntersecting && boundingClientRect.top > innerHeight) {
        target.classList.remove("metric-in");
        continue;
      }
      if (!isIntersecting) continue;
      target.classList.add("metric-in");
      observer.unobserve(target);
      const counter = target.querySelector<HTMLElement>("[data-counter-root]");
      const original = counter?.textContent?.trim() ?? "";
      const match = /^(\d[\d,]*)(.*)$/.exec(original);
      if (!counter || !match) continue;
      active.set(counter, { end: Number(match[1].replaceAll(",", "")), suffix: match[2], start: performance.now(), original });
      if (!frame) frame = requestAnimationFrame(animate);
    }
  }, { threshold: 0.12 });
  if (!reducedMotion.matches && finePointer.matches) {
    cards.forEach((card) => observer.observe(card));
  }
  teardown = () => {
    observer.disconnect();
    motionObserver.disconnect();
    cancelAnimationFrame(frame);
    for (const [counter, value] of active) counter.textContent = value.original;
    cards.forEach((card) => card.classList.add("metric-in"));
    teardown = undefined;
  };
}

export function setupHomeMotion() {
  document.addEventListener("astro:after-swap", () => teardown?.());
  document.addEventListener("astro:page-load", observeMetrics);
  reducedMotion.addEventListener("change", observeMetrics);
  observeMetrics();
}
