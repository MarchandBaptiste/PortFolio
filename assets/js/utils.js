const lenis = new Lenis({
  autoRaf: true,
  lerp: 0.1,
  smoothWheel: true,
  wheelMultiplier: 0.9,
  touchMultiplier: 1.2,
});
const INERT_TARGETS = [".l-page-wrapper", ".footer"];
let scrollLocks = 0;

/**
 * Permet de construire le badge techBadges
 * @param {*} techBadges
 * @returns Un span techBadges dynamique
 */
export function renderTechBadges(techBadges) {
  if (!Array.isArray(techBadges) || techBadges.length === 0) return "";
  return techBadges
    .map((tech) => `<span class="tech-badge">${tech}</span>`)
    .join("");
}

export function lockScroll() {
  scrollLocks += 1;
  if (scrollLocks === 1) {
    lenis.stop();
    document.body.style.overflow = "hidden";
  }
}

export function unlockScroll() {
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) {
    lenis.start();
    document.body.style.overflow = "";
  }
}

export function setPageInert(isInert) {
  INERT_TARGETS.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.inert = isInert;
    });
  });
}
