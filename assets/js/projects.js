import { renderTechBadges } from "./utils.js";

const PROJECTS_URL = "./assets/json/projects.json";
const desktopQuery = window.matchMedia("(min-width: 768px)");
const show_IDS = [2, 10, 11];
let activeFilter = "all";
let showAllProjects = false;
let projectsData = [];
let container = null;
let filterButtons = [];
let showAllBtn = null;
let modal = null;
let closeBtn = null;
let sheet = null;
let lastFocused = null;

function openModal(project) {
  const isTeam = (project.role || "").toLowerCase() === "equipe";

  document.getElementById("modal-tag").textContent = isTeam
    ? "Projet d'équipe"
    : "Projet solo";
  document.getElementById("modal-title").textContent = project.title;

  const img = document.getElementById("modal-img");
  img.src = project.image;
  img.alt = project.title;

  document.getElementById("modal-desc").textContent = project.description || "";
  document.getElementById("modal-techs").innerHTML = renderTechBadges(
    project.techBadges,
  );

  const codeBtn = document.getElementById("modal-code");
  const demoBtn = document.getElementById("modal-demo");

  if (project.codeLink) {
    codeBtn.href = project.codeLink;
    codeBtn.style.display = "inline-flex";
  } else {
    codeBtn.style.display = "none";
  }

  if (project.demoLink) {
    demoBtn.href = project.demoLink;
    demoBtn.textContent =
      project.type === "design" ? "Voir sur Figma" : "Voir en ligne";
    demoBtn.style.display = "inline-flex";
  } else {
    demoBtn.style.display = "none";
  }

  lastFocused = document.activeElement;
  modal.style.display = "flex";
  document.body.style.overflow = "hidden";
  closeBtn?.focus();
}

function closeModal() {
  if (!modal || modal.style.display === "none") return;

  modal.style.display = "none";
  document.body.style.overflow = "";

  if (lastFocused) {
    lastFocused.focus();
    lastFocused = null;
  }
}

function SheetDrag() {
  if (!sheet) return;

  let startY = 0;
  let currentY = 0;
  let dragging = false;

  sheet.addEventListener("touchstart", (event) => {
    if (desktopQuery.matches || sheet.scrollTop > 0) return;
    startY = event.touches[0].clientY;
    currentY = startY;
    dragging = true;
  });

  sheet.addEventListener("touchmove", (event) => {
    if (!dragging) return;
    currentY = event.touches[0].clientY;
    const delta = currentY - startY;
    if (delta > 0) sheet.style.transform = `translateY(${delta}px)`;
  });

  sheet.addEventListener("touchend", () => {
    if (!dragging) return;
    dragging = false;

    const delta = currentY - startY;
    sheet.style.transition = "transform 0.25s ease";

    if (delta > 100) {
      sheet.style.transform = "translateY(100%)";
      setTimeout(() => {
        closeModal();
        sheet.style.transition = "";
        sheet.style.transform = "";
      }, 200);
    } else {
      sheet.style.transform = "";
      setTimeout(() => {
        sheet.style.transition = "";
      }, 250);
    }

    startY = 0;
    currentY = 0;
  });
}

function getVisibleProjects() {
  if (activeFilter !== "all") {
    return projectsData.filter((project) => project.type === activeFilter);
  }

  return showAllProjects
    ? projectsData
    : projectsData.filter((project) => show_IDS.includes(project.id));
}

function renderProjects(list) {
  container.innerHTML = "";

  if (!list || list.length === 0) {
    container.innerHTML = `<p class="projects__empty-message">Aucun projet à afficher.</p>`;
    return;
  }

  list.forEach((project) => {
    const card = document.createElement("div");
    card.classList.add("project-card");
    card.setAttribute("role", "button");
    card.tabIndex = 0;

    const techBadgesHTML = renderTechBadges(project.techBadges);
    const shortDescription = project.description
      ? `${project.description.slice(0, 100)}${project.description.length > 100 ? "..." : ""}`
      : "";

    card.innerHTML = `
      <div class="project-card__img-wrapper">
        <img src="${project.image}" alt="${project.title}" decoding="async" loading="lazy" width="1200" height="900">
      </div>
      <div class="project-card__description">
        ${techBadgesHTML ? `<div class="project-card__techs">${techBadgesHTML}</div>` : ""}
        <h3>${project.title}</h3>
        ${shortDescription ? `<p>${shortDescription}</p>` : ""}
        <span class="project-card__cta">Découvrir le projet →</span>
      </div>
    `;

    card.addEventListener("click", () => openModal(project));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal(project);
      }
    });

    container.appendChild(card);
  });
}

function setActiveFilter(type) {
  filterButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.type === type);
  });
}

function updateShowAllButton() {
  if (!showAllBtn) return;

  showAllBtn.hidden = activeFilter !== "all";
  showAllBtn.textContent = showAllProjects ? "Voir moins" : "Tout afficher";
  showAllBtn.setAttribute("aria-expanded", String(showAllProjects));
}

function applyFilter(type) {
  activeFilter = type;
  setActiveFilter(type);
  renderProjects(getVisibleProjects());
  updateShowAllButton();
}

function toggleShowAll() {
  showAllProjects = !showAllProjects;
  activeFilter = "all";
  setActiveFilter("all");
  renderProjects(getVisibleProjects());
  updateShowAllButton();
}

async function loadProjects() {
  try {
    const response = await fetch(PROJECTS_URL);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    projectsData = await response.json();
    renderProjects(getVisibleProjects());
    updateShowAllButton();
  } catch (error) {
    console.error("Erreur chargement projets :", error);
    container.innerHTML = `<p class="projects__empty-message">Impossible de charger les projets.</p>`;
    if (showAllBtn) showAllBtn.hidden = true;
  }
}

export function Projects() {
  container = document.getElementById("projects-container");
  if (!container) return;

  modal = document.getElementById("project-modal");
  closeBtn = document.getElementById("close-modal");
  sheet = document.querySelector(".modal__content");
  filterButtons = document.querySelectorAll(".projects__filter-btn");
  showAllBtn = document.getElementById("projects-show-all");

  closeBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  SheetDrag();

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.type);
    });
  });

  showAllBtn?.addEventListener("click", toggleShowAll);

  loadProjects();
}
