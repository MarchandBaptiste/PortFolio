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

// Pour le scrollSmouth
const lenis = new Lenis({
  autoRaf: true,
  lerp: 0.065,
  smoothWheel: true,
  wheelMultiplier: 0.9,
  touchMultiplier: 1.2,
});
