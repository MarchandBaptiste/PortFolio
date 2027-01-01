const lenis = new Lenis({
  autoRaf: true,
  lerp: 0.1,
  smoothWheel: true,
  wheelMultiplier: 0.9,
  touchMultiplier: 1.2,
});
const INERT_TARGETS = [".l-page-wrapper", ".footer"];
let scrollLocks = 0;
document.getElementById("current-year").textContent = new Date().getFullYear();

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

/**
 * Bloque le défilement de la page (pour les modals ouvertes)
 * @return {void}
 */
export function lockScroll() {
  scrollLocks += 1;
  if (scrollLocks === 1) {
    lenis.stop();
    document.body.style.overflow = "hidden";
  }
}

/**
 * Réactive le défilement de la page
 * @returns {void}
 */
export function unlockScroll() {
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) {
    lenis.start();
    document.body.style.overflow = "";
  }
}

/**
 * Active ou désactive l'attribut `inert` sur le reste de la page pour empêcher
 * le clic ou le focus clavier hors de la modale ouverte
 * @param {boolean} isInert - `true` pour figer `false` pour le libérer
 * @returns {void}
 */
export function setPageInert(isInert) {
  INERT_TARGETS.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el) => {
      el.inert = isInert;
    });
  });
}
