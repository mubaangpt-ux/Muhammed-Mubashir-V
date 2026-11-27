const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
let dispose: (() => void) | undefined;
let currentSection: HTMLElement | null = null;

function initSkyline() {
  const section = document.querySelector<HTMLElement>("[data-work-skyline]");
  if (!section || section === currentSection) return;
  const video = section?.querySelector("video");
  const percentage = section?.querySelector<HTMLElement>("[data-skyline-percent]");
  const bar = section?.querySelector<HTMLElement>("[data-skyline-progress]");
  if (!video || !percentage || !bar || !video.dataset.src) return;
  currentSection = section;

  const usePoster = motionPreference.matches || connection?.saveData === true
    || !video.canPlayType("video/mp4") || !("IntersectionObserver" in window);
  section.toggleAttribute("data-static", usePoster);
  if (usePoster) return;

  const download = video.dataset.src;
  const events = new AbortController();
  const { signal } = events;
  let scheduledFrame = 0;
  let progress = 0;
  let previousPercent = 0;
  let wasVisible = false;

  function seek() {
    if (signal.aborted || video!.seeking || !Number.isFinite(video!.duration)) return;
    const target = progress * Math.max(0, video!.duration - 1 / 30);
    if (Math.abs(video!.currentTime - target) >= 1 / 60) video!.currentTime = target;
  }

  function update() {
    scheduledFrame = 0;
    const bounds = section!.getBoundingClientRect();
    const visible = bounds.bottom > 0 && bounds.top < innerHeight;
    if (!visible) return;

    const distance = Math.max(1, section!.offsetHeight - innerHeight);
    progress = Math.min(1, Math.max(0, -bounds.top / distance));
    const currentPercent = Math.round(progress * 100);
    if (currentPercent !== previousPercent) {
      previousPercent = currentPercent;
      percentage!.textContent = `${currentPercent}%`;
      bar!.style.transform = `scaleX(${Math.max(progress, 0.04)})`;
      section!.toggleAttribute("data-scrolled", progress > 0.16);
    }
    if (scrollY > 0 && !video!.hasAttribute("src")) {
      video!.preload = "auto";
      video!.src = download;
    }
    seek();
  }

  function schedule() {
    if (wasVisible && !scheduledFrame) scheduledFrame = requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(([entry]) => {
    wasVisible = entry.isIntersecting;
    schedule();
  });
  dispose = () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(scheduledFrame);
    if (video.hasAttribute("src")) {
      video.removeAttribute("src");
      video.load();
    }
    section.removeAttribute("data-playing");
  };

  video.addEventListener("loadedmetadata", seek, { signal });
  video.addEventListener("loadeddata", () => {
    seek();
    if (!video.seeking) section.setAttribute("data-playing", "");
  }, { signal });
  video.addEventListener("seeked", () => {
    section.setAttribute("data-playing", "");
    seek();
  }, { signal });
  video.addEventListener("error", () => {
    if (video.hasAttribute("src")) {
      dispose?.();
      section.setAttribute("data-static", "");
    }
  }, { signal });
  window.addEventListener("scroll", schedule, { passive: true, signal });
  window.addEventListener("resize", schedule, { passive: true, signal });
  observer.observe(section);
}

function stopSkyline() {
  dispose?.();
  dispose = undefined;
  currentSection = null;
}

export function setupWorkSkyline() {
  document.addEventListener("astro:after-swap", stopSkyline);
  document.addEventListener("astro:page-load", initSkyline);
  motionPreference.addEventListener("change", () => {
    stopSkyline();
    initSkyline();
  });
  initSkyline();
}
