import { lockScroll, unlockScroll, setPageInert } from "./utils.js";
/**
 * Détecte la séquence "cmd" et gère la modale terminal
 */
export function Terminal() {
  const PROJECTS_URL = "./assets/json/terminal.json";
  const modal = document.getElementById("terminal-modal");
  if (!modal) return;
  const closeBtn = modal.querySelector("#close-terminal");
  const target = ["c", "m", "d"];
  let buffer = [];
  let terminalData = null;
  let loadPromise = null;
  let timer = null;
  let lastFocused = null;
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
    const targetModal = document.querySelector(selector);
    if (!targetModal) return false;
    if (
      targetModal.hasAttribute("hidden") ||
      targetModal.getAttribute("aria-hidden") === "true"
    ) {
      return false;
    }
    if (targetModal instanceof HTMLDialogElement) {
      return targetModal.open;
    }
    return getComputedStyle(targetModal).display !== "none";
  };

  const isTerminalOpen = () =>
    modal.getAttribute("aria-hidden") !== "true" &&
    getComputedStyle(modal).display !== "none";

  const isBlocked = () => {
    const active = document.activeElement;
    if (isFieldFocused(active)) return true;
    if (isModalOpen("#project-modal")) return true;
    if (isTerminalOpen()) return true;
    return false;
  };

  const openModal = () => {
    if (isTerminalOpen()) return;
    lastFocused = document.activeElement;
    setPageInert(true);
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
    lockScroll();
    const input = modal.querySelector(".terminal__input");
    if (input) {
      input.value = "";
      requestAnimationFrame(() => input.focus());
    }
  };

  const closeModal = () => {
    if (!isTerminalOpen()) return;
    if (
      modal.contains(document.activeElement) &&
      document.activeElement instanceof HTMLElement
    ) {
      document.activeElement.blur();
    }
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
    unlockScroll();
    setPageInert(false);
    if (lastFocused instanceof HTMLElement && lastFocused.isConnected) {
      lastFocused.focus();
    }
    lastFocused = null;
  };
  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isTerminalOpen()) {
      closeModal();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) reset();
  });

  async function loadTerminal() {
    if (terminalData) return terminalData;
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const response = await fetch(PROJECTS_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      terminalData = await response.json();
      return terminalData;
    })();
    try {
      return await loadPromise;
    } catch (error) {
      loadPromise = null;
      throw error;
    }
  }

  const isSameSequence = (a, b) =>
    a.length === b.length && a.every((item, i) => item === b[i]);
  // Vérificateur de sequence
  window.addEventListener("keydown", async (event) => {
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
    if (isSameSequence(buffer, target)) {
      event.preventDefault();
      reset();
      await loadTerminal();
      openModal();
    }
  });
}
