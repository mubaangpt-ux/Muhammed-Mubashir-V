const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
let revealObserver: IntersectionObserver | undefined;

function disconnectReveals() {
  revealObserver?.disconnect();
  revealObserver = undefined;
  document.querySelectorAll(".reveal-pending").forEach((element) => {
    element.classList.remove("reveal-pending");
  });
}

function observeReveals() {
  disconnectReveals();
  if (motion.matches || !pointer.matches || !("IntersectionObserver" in window)) return;

  revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      const element = entry.target;
      if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
        if (element.classList.contains("reveal-pending")) element.classList.add("reveal-enter");
        element.classList.remove("reveal-pending");
        observer.unobserve(element);
      } else {
        element.classList.add("reveal-pending");
      }
    }
  });

  document.querySelectorAll<HTMLElement>(".reveal").forEach((element) => {
    if (element.closest(".hero-section") || element.classList.contains("reveal-enter")) return;
    element.style.setProperty("--reveal-delay", `${Math.min(Number(element.dataset.delay) || 0, 0.15)}s`);
    revealObserver?.observe(element);
  });
}

function registerOfflinePages() {
  if (!("serviceWorker" in navigator) || import.meta.env.DEV) return;
  if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return;
  const register = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
  const schedule = () => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(register, { timeout: 3000 });
    else setTimeout(register, 1000);
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
}

export function setupSiteEffects() {
  document.addEventListener("astro:after-swap", disconnectReveals);
  document.addEventListener("astro:page-load", observeReveals);
  motion.addEventListener("change", observeReveals);
  pointer.addEventListener("change", observeReveals);
  observeReveals();
  registerOfflinePages();
}
