(function () {
  const root = document.documentElement;
  root.classList.add("js");

  // OS par défaut
  const prefersLight = window.matchMedia(
    "(prefers-color-scheme: light)",
  ).matches;
  let mode = prefersLight ? "light" : "dark";

  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") mode = saved;
  } catch (e) {}

  root.setAttribute("data-theme", mode);

  /**
   * Permet d'appliquer le theme de couleur avec les changements nécessaires
   * @param {*} next 
   */
  function applyTheme(next) {
    root.setAttribute("data-theme", next);

    document.querySelectorAll(".header__toggle [data-theme]").forEach((btn) => {
      const active = btn.dataset.theme === next;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".header__toggle [data-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.theme;
        applyTheme(next);

        try {
          localStorage.setItem("theme", next);
        } catch (e) {}
      });
    });

    applyTheme(root.getAttribute("data-theme") || "dark");
  });
})();
