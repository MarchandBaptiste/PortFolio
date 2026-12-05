import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
const MODEL_URL = "./assets/logo/Logo.glb";
const TWO_PI = Math.PI * 2;

export function Logo3D() {
  const container = document.getElementById("logo-3d");
  if (!container) return;
  let width = container.clientWidth;
  let height = container.clientHeight;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  const canvas = renderer.domElement;
  canvas.classList.add("header__logo-canvas");
  container.appendChild(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.z = 3;
  const ambient = new THREE.AmbientLight(0xffffff, 0, 8);
  const directional = new THREE.DirectionalLight(0xffffff, 20);
  directional.position.set(10, 10, 20);
  scene.add(ambient, directional);
  let model = null;
  let isSpinning = false;
  let targetRotation = 0;
  let needsRender = true;
  const loader = new GLTFLoader();
  loader.load(
    MODEL_URL,
    (gltf) => {
      model = gltf.scene;
      scene.add(model);
      // GLB est prêt
      needsRender = true;
      container.classList.add("is-loaded");
    },
    undefined,
    (error) => {
      console.error("Erreur lors du chargement du GLB :", error);
    },
  );

  container.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") isSpinning = true;
  });

  container.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") {
      isSpinning = false;
      if (model) {
        targetRotation = Math.ceil(model.rotation.y / TWO_PI) * TWO_PI;
      }
    }
  });

  container.addEventListener("click", () => {
    if (model) {
      const base = Math.max(model.rotation.y, targetRotation);
      targetRotation = Math.ceil(base / TWO_PI) * TWO_PI + TWO_PI;
      needsRender = true;
    }
  });

  window.addEventListener("resize", () => {
    width = container.clientWidth;
    height = container.clientHeight;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    needsRender = true;
  });

  function animate() {
    requestAnimationFrame(animate);
    let moving = false;

    if (model) {
      if (isSpinning) {
        model.rotation.y += 0.07;
        targetRotation = model.rotation.y;
        moving = true;
      } else if (model.rotation.y < targetRotation) {
        model.rotation.y = Math.min(model.rotation.y + 0.1, targetRotation);
        moving = true;
        if (model.rotation.y === targetRotation) {
          model.rotation.y = 0;
          targetRotation = 0;
        }
      }
    }
    if (moving || needsRender) {
      renderer.render(scene, camera);
      needsRender = false;
    }
  }

  animate();
}
