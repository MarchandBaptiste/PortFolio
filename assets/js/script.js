import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

document.addEventListener("DOMContentLoaded", () => {
  const projectsUrl = "./assets/json/projects.json";
  const container = document.getElementById("projects-container");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const modal = document.getElementById("project-modal");
  const closeBtn = document.getElementById("close-modal");
  const desktopQuery = window.matchMedia("(min-width: 768px)");
  const container3D = document.getElementById("logo-3d");
  const width = container3D.clientWidth;
  const height = container3D.clientHeight;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.max(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  container3D.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.z = 3;
  const ambientLight = new THREE.AmbientLight(0xffffff, 0, 8);
  scene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 20);
  directionalLight.position.set(10, 10, 20);
  scene.add(directionalLight);
  let projectsData = [];
  let lastFocused = null;
  const TWO_PI = 2 * Math.PI;

  container3D.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") {
      isSpinning = true;
    }
  });

  container3D.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") {
      isSpinning = false;
      if (model) {
        targetRotation = Math.ceil(model.rotation.y / TWO_PI) * TWO_PI;
      }
    }
  });

  container3D.addEventListener("click", () => {
    if (model) {
      const base = Math.max(model.rotation.y, targetRotation);
      targetRotation = Math.ceil(base / TWO_PI) * TWO_PI + TWO_PI;
    }
  });

  // Chargement du modèle GLB
  let model = null;
  let isSpinning = false;
  let targetRotation = 0;
  const loader = new GLTFLoader();

  loader.load(
    "./assets/logo/Logo.glb",
    (gltf) => {
      // ajout du modèle à la scène
      model = gltf.scene;
      scene.add(model);
    },
    (xhr) => {
      console.log("chargé");
    },
    (error) => {
      console.error("Erreur lors du chargement du GLB :", error);
    },
  );

  // boucle d'animation
  function animate() {
    requestAnimationFrame(animate);
    if (model) {
      if (isSpinning) {
        model.rotation.y += 0.07;
        targetRotation = model.rotation.y;
      } else if (model.rotation.y < targetRotation) {
        model.rotation.y = Math.min(model.rotation.y + 0.1, targetRotation);
        if (model.rotation.y === targetRotation) {
          model.rotation.y = 0;
          targetRotation = 0;
        }
      }
    }

    renderer.render(scene, camera);
  }
  animate();

  // Scroll reveal
  function checkVisibility() {
    document.querySelectorAll(".projects").forEach((el) => {
      const top = el.getBoundingClientRect().top;
      if (top < window.innerHeight * 0.85) {
        el.classList.add("visible");
      }
    });
  }
  window.addEventListener("scroll", checkVisibility, { passive: true });
  window.addEventListener("load", checkVisibility);
  checkVisibility();

  // Rendu des tags de technos (cartes et modal)
  function renderTechBadges(techBadges) {
    return techBadges
      ? techBadges.map((t) => `<span class="tech-badge">${t}</span>`).join("")
      : "";
  }

  // Render cards
  function renderProjects(list) {
    container.innerHTML = "";

    if (!list || list.length === 0) {
      container.innerHTML = `<p class="empty-message">Aucun projet à afficher.</p>`;
      return;
    }

    list.forEach((project) => {
      const card = document.createElement("div");
      card.classList.add("project-card");
      card.setAttribute("role", "button");
      card.tabIndex = 0;

      const techBadgesHTML = renderTechBadges(project.techBadges);

      card.innerHTML = `
      <div class="card-img-wrapper">
        <img src="${project.image}" alt="${project.title}" loading="lazy">
      </div>
      <div class="project-description">
        ${techBadgesHTML ? `<div class="project-techs">${techBadgesHTML}</div>` : ""}
        <h3>${project.title}</h3>
        ${project.description ? `<p>${project.description.slice(0, 100)}${project.description.length > 100 ? "..." : ""}</p>` : ""}
        <span class="project-cta">Voir le projet →</span>
      </div>
    `;

      card.addEventListener("click", () => openModal(project));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(project);
        }
      });
      container.appendChild(card);
    });
  }

  // Modal
  function openModal(project) {
    const isTeam = (project.role || "").toLowerCase() === "equipe";

    document.getElementById("modal-tag").textContent = isTeam
      ? `Projet d'équipe`
      : "Projet solo";
    document.getElementById("modal-title").textContent = project.title;
    document.getElementById("modal-img").src = project.image;
    document.getElementById("modal-img").alt = project.title;
    document.getElementById("modal-desc").textContent =
      project.description || "";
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
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (modal.style.display === "none") return;
    modal.style.display = "none";
    document.body.style.overflow = "";
    if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // Filtres
  function setActive(type) {
    filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.type === type);
    });
  }

  function applyFilter(type) {
    const list =
      type === "all"
        ? projectsData
        : projectsData.filter((p) => p.type === type);
    renderProjects(list);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActive(btn.dataset.type);
      applyFilter(btn.dataset.type);
    });
  });

  // Swipe pour fermer (mobile)
  function initSheetDrag() {
    const sheet = document.querySelector(".modal-content");
    if (!sheet) return;
    let startY = 0;
    let currentY = 0;
    let dragging = false;

    sheet.addEventListener("touchstart", (e) => {
      if (desktopQuery.matches || sheet.scrollTop > 0) return;
      startY = e.touches[0].clientY;
      currentY = startY;
      dragging = true;
    });

    sheet.addEventListener("touchmove", (e) => {
      if (!dragging) return;
      currentY = e.touches[0].clientY;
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

  initSheetDrag();

  // Chargement JSON
  fetch(projectsUrl)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      projectsData = data;
      renderProjects(projectsData);
    })
    .catch((err) => {
      console.error("Erreur chargement projets:", err);
      container.innerHTML = `<p class="empty-message">Impossible de charger les projets.</p>`;
    });
});


const root = document.documentElement;
const themeButtons = document.querySelectorAll(".toggle [data-theme]");

function applyTheme(mode) {
  root.setAttribute("data-theme", mode);

  themeButtons.forEach((btn) => {
    const isActive = btn.dataset.theme === mode;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

themeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mode = btn.dataset.theme;
    applyTheme(mode);

    try {
      localStorage.setItem("theme", mode);
    } catch (e) {
    }
  });
});

applyTheme(root.getAttribute("data-theme") || "dark");
