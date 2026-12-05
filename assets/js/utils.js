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
 * Permet une appartition du contenue au scroll
 */
export function ScrollReveal() {
  const targets = document.querySelectorAll(".projects");
  if (!targets.length) return;

  function checkVisibility() {
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) {
        el.classList.add("visible");
      }
    });
  }

  window.addEventListener("scroll", checkVisibility, { passive: true });
  window.addEventListener("load", checkVisibility);
  checkVisibility();
}

// Pour le scrollSmouth
const lenis = new Lenis({
    autoRaf: true,
    lerp: 0.07,
    smoothWheel: true,
    wheelMultiplier: 0.9
});
