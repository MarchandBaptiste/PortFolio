import { lockScroll, unlockScroll, setPageInert } from "./utils.js";

/**
 * Détecte la séquence "cmd" et gère la modale terminal
 */
export function Terminal() {
  const TERMINAL_URL = "./assets/json/terminal.json";
  const modal = document.getElementById("terminal-modal");
  if (!modal) return;
  const closeBtn = modal.querySelector("#close-terminal");
  const body = modal.querySelector(".terminal__body");
  const output = modal.querySelector("#terminal-ligne");
  const input = modal.querySelector(".terminal__input");
  const target = ["c", "m", "d"];
  let buffer = [];
  let terminalData = null;
  let loadPromise = null;
  let loadError = null;
  let timer = null;
  let lastFocused = null;

  /** Vide le buffer et coupe le timer */
  const reset = () => {
    buffer = [];
    clearTimeout(timer);
    timer = null;
  };

  /** Vrai si le focus dans un champ éditable */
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

  /** Vérifie si une modale est visible */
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

  /** Vrai si la modale terminal est ouverte */
  const isTerminalOpen = () =>
    modal.getAttribute("aria-hidden") !== "true" &&
    getComputedStyle(modal).display !== "none";

  /** Empêche l'ouverture du terminal */
  const isBlocked = () => {
    const active = document.activeElement;
    if (isFieldFocused(active)) return true;
    if (isModalOpen("#project-modal")) return true;
    if (isTerminalOpen()) return true;
    return false;
  };

  const scrollToBottom = () => {
    if (!body) return;
    body.scrollTop = body.scrollHeight;
  };

  /** Reset le terminal */
  const clearOutput = () => {
    if (!output) return;
    output.textContent = "";
  };

  /** Ajoute une ligne de texte et descend le scroll */
  const appendLine = (text) => {
    if (!output || text == null) return;
    const line = document.createElement("p");
    line.classList.add("terminal__input");
    line.textContent = String(text);
    output.appendChild(line);
    scrollToBottom();
  };

  /** Ouvre la modale fige l'arrière-plan et focus l'input */
  const openModal = (errorMessage = null) => {
    if (isTerminalOpen()) return;
    lastFocused = document.activeElement;
    setPageInert(true);
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
    lockScroll();
    if (input) {
      input.value = "";
      if (errorMessage) {
        input.disabled = true;
      } else {
        input.disabled = false;
        requestAnimationFrame(() => input.focus());
      }
    }
  };

  /** Ferme la modale libère la page et rend le focus à l'élément d'origine */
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

  /** Charge et met en cache le JSON */
  async function loadTerminal() {
    if (terminalData) return terminalData;
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const response = await fetch(TERMINAL_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      terminalData = data;
      loadError = null;
      return terminalData;
    })();
    try {
      return await loadPromise;
    } catch (error) {
      loadPromise = null;
      loadError = error;
      throw error;
    }
  }

  /** Affiche une réponse de commande */
  const appendOutput = (entry, className = "") => {
    const lines = Array.isArray(entry?.output)
      ? entry.output
      : typeof entry === "string"
        ? [entry]
        : entry != null
          ? [String(entry)]
          : [];
    lines.forEach((line) => appendLine(line, className));
  };

  /** Formate la liste des commandes disponibles*/
  const getHelpText = (data) => {
    const commands = data?.commands ?? {};
    const names = Object.keys(commands);
    if (names.length === 0) return "Aucune commande disponible.";
    return `Commandes disponibles : ${names.join(", ")}`;
  };

  /** Parse et exécute une commande saisie*/
  const executeCommand = (rawValue) => {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      appendLine(">_ ");
      return;
    }
    appendLine(`>_ ${trimmed}`, "terminal__echo");
    const name = trimmed.toLowerCase();
    const commands = terminalData?.commands ?? {};
    const aliases = terminalData?.aliases ?? {};
    if (name === "clear" || name === "cls") {
      clearOutput();
      return;
    }
    if (name === "help") {
      appendLine(getHelpText(terminalData));
      return;
    }
    if (Object.hasOwn(commands, name)) {
      appendOutput(commands[name]);
      return;
    }
    const aliased = Object.hasOwn(aliases, name) ? aliases[name] : null;
    if (aliased && Object.hasOwn(commands, aliased)) {
      appendOutput(commands[aliased]);
      return;
    }
    appendLine("Commande inconnue");
  };

  input?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    if (!terminalData || input.disabled) return;
    const value = input.value;
    input.value = "";
    executeCommand(value);
  });

  const isSameSequence = (a, b) =>
    a.length === b.length && a.every((item, i) => item === b[i]);

  // Vérificateur de séquence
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
      try {
        const data = await loadTerminal();
        openModal(null);
        clearOutput();
      } catch (err) {
        const message = "Commandes indisponibles";
        openModal(message);
        clearOutput();
        appendLine(message, "terminal__error");
        console.error("Erreur chargement terminal :", err || loadError);
      }
    }
  });
}
