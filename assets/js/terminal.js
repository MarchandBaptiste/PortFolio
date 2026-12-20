/**
 * Détecte la séquence "cmd" hors champs & modales
 */
export function Terminal(
  onMatch = () => console.log("Cheat code activé"),
  { isTerminalOpen = () => false } = {},
) {
  const target = ["c", "m", "d"];
  let buffer = [];
  let timer = null;
  const reset = () => {
    buffer = [];
    clearTimeout(timer);
    timer = null;
  };

  const isFieldFocused = (el) => {
    if (!el || !(el instanceof Element)) return false;
    if (
      el.matches(
        'input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]',
      )
    ) {
      return true;
    }
    return Boolean(el.isContentEditable);
  };

  const isModalOpen = (selector) => {
    const modal = document.querySelector(selector);
    if (!modal) return false;
    if (
      modal.hasAttribute("hidden") ||
      modal.getAttribute("aria-hidden") === "true"
    ) {
      return false;
    }
    if (modal instanceof HTMLDialogElement) {
      return modal.open;
    }
    return getComputedStyle(modal).display !== "none";
  };

  const isBlocked = () => {
    const active = document.activeElement;
    if (isFieldFocused(active)) return true;
    if (isModalOpen("#project-modal")) return true;
    if (isTerminalOpen()) return true;
    return false;
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) reset();
  });

  window.addEventListener("keydown", (event) => {
    if (document.hidden || isBlocked()) {
      reset();
      return;
    }
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key.length !== 1) return;
    buffer = [...buffer, key].slice(-target.length);
    clearTimeout(timer);
    timer = setTimeout(reset, 2000);
    if (buffer.join("") === target.join("")) {
      event.preventDefault();
      reset();
      onMatch(event);
    }
  });
}

function initTerminalModal() {
  const modal = document.getElementById("terminal-modal");
  if (!modal) return;
  const closeBtn = modal.querySelector("#close-terminal");

  const openModal = () => {
    modal.style.display = "flex";
    modal.removeAttribute("hidden");
    modal.setAttribute("aria-hidden", "false");
    modal.querySelector(".terminal__input").focus();
  };

  const closeModal = () => {
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
  };

  const isTerminalOpen = () =>
    modal.getAttribute("aria-hidden") !== "true" &&
    getComputedStyle(modal).display !== "none";
  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isTerminalOpen()) {
      closeModal();
    }
  });
  Terminal(openModal, { isTerminalOpen });
}
initTerminalModal();
