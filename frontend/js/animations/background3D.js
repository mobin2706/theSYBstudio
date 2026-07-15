/* ============================================================
   theSYBstudio — background3D.js
   Ambient floating particles, grid floor, constellation lines
   ============================================================ */

import { registerAnimation } from './init.js';

let scene, camera, renderer, orbs = [], lines, frameCount = 0;
let scrollProgress = 0;

// Section color palette for temperature shifts
const sectionColors = [
  { r: 0.49, g: 0.23, b: 0.93 }, // purple — hero/about
  { r: 0.93, g: 0.29, b: 0.60 }, // pink — services
  { r: 0.13, g: 0.83, b: 0.93 }, // cyan — portfolio/testimonials
];

export function initBackground3D(caps) {
  const container = document.getElementById('bgCanvas');
  if (!container) return;

  const orbCount = caps.tier === 'medium' ? 25 : 40;

  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 8, 30);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // ── Grid Floor ────────────────────────────────────────────
  const gridGeo = new THREE.PlaneGeometry(120, 120, 40, 40);
  const gridMat = new THREE.MeshBasicMaterial({
    color: 0x7c3aed,
    wireframe: true,
    transparent: true,
    opacity: 0.04,
  });
  const grid = new THREE.Mesh(gridGeo, gridMat);
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = -10;
  scene.add(grid);

  // ── Floating Orbs ────────────────────────────────────────
  const orbGeo = new THREE.SphereGeometry(0.08, 8, 8);
  
  for (let i = 0; i < orbCount; i++) {
    const orbMat = new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.3 + Math.random() * 0.4,
    });

    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set(
      (Math.random() - 0.5) * 60,
      (Math.random() - 0.5) * 40,
      (Math.random() - 0.5) * 40 - 10,
    );

    orb.userData = {
      basePos: orb.position.clone(),
      driftSpeed: { x: (Math.random() - 0.5) * 0.003, y: (Math.random() - 0.5) * 0.002, z: (Math.random() - 0.5) * 0.002 },
      phase: Math.random() * Math.PI * 2,
    };

    scene.add(orb);
    orbs.push(orb);
  }

  // ── Constellation Lines ──────────────────────────────────
  const lineGeo = new THREE.BufferGeometry();
  const lineMat = new THREE.LineBasicMaterial({
    color: 0x7c3aed,
    transparent: true,
    opacity: 0.06,
  });
  lines = new THREE.LineSegments(lineGeo, lineMat);
  scene.add(lines);

  // Track scroll
  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = docHeight > 0 ? window.scrollY / docHeight : 0;
  });

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  registerAnimation(animateBackground);
}

function animateBackground(time) {
  if (!renderer || !scene || !camera) return;

  const t = time * 0.001;

  // Update orbs
  orbs.forEach((orb) => {
    const d = orb.userData;
    orb.position.x = d.basePos.x + Math.sin(t * 0.5 + d.phase) * 2;
    orb.position.y = d.basePos.y + Math.cos(t * 0.3 + d.phase) * 1.5;
    orb.position.z = d.basePos.z + Math.sin(t * 0.2 + d.phase * 2) * 1;
  });

  // Throttle constellation line updates to once every 3 frames (reduces computation by 67%)
  frameCount++;
  if (frameCount % 3 === 0) {
    updateConstellations();
  }

  // Color temperature shift based on scroll
  const colorIdx = Math.min(Math.floor(scrollProgress * sectionColors.length), sectionColors.length - 1);
  const nextIdx = Math.min(colorIdx + 1, sectionColors.length - 1);
  const localProgress = (scrollProgress * sectionColors.length) - colorIdx;
  
  const c = sectionColors[colorIdx];
  const n = sectionColors[nextIdx];
  const r = c.r + (n.r - c.r) * localProgress;
  const g = c.g + (n.g - c.g) * localProgress;
  const b = c.b + (n.b - c.b) * localProgress;

  orbs.forEach((orb) => {
    orb.material.color.setRGB(r, g, b);
  });

  // Subtle camera breathe
  camera.position.y = 8 + Math.sin(t * 0.3) * 0.5;

  renderer.render(scene, camera);
}

function updateConstellations() {
  const threshold = 12;
  const positions = [];

  for (let i = 0; i < orbs.length; i++) {
    for (let j = i + 1; j < orbs.length; j++) {
      const dist = orbs[i].position.distanceTo(orbs[j].position);
      if (dist < threshold) {
        positions.push(
          orbs[i].position.x, orbs[i].position.y, orbs[i].position.z,
          orbs[j].position.x, orbs[j].position.y, orbs[j].position.z,
        );
      }
    }
  }

  if (lines) {
    const posArray = new Float32Array(positions);
    lines.geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    lines.geometry.attributes.position.needsUpdate = true;
    lines.geometry.computeBoundingSphere(); // Fix: Ensure visibility is updated
  }
}
