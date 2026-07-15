/* ============================================================
   theSYBstudio — hero3D.js
   Floating Geometric Particle Field (Three.js)
   150 wireframe polyhedrons with mouse gravity
   ============================================================ */

import { registerAnimation } from './init.js';

let scene, camera, renderer, container, particles = [], mouse3D = { x: 0, y: 0 };

const COLORS = [
  0x7c3aed, // purple
  0x9333ea,
  0xec4899, // pink
  0xd946ef,
  0x22d3ee, // cyan
  0x06b6d4,
];

function randomGeometry() {
  const r = 0.3 + Math.random() * 1.2;
  const type = Math.floor(Math.random() * 3);
  switch (type) {
    case 0: return new THREE.IcosahedronGeometry(r, 0);
    case 1: return new THREE.OctahedronGeometry(r, 0);
    case 2: return new THREE.DodecahedronGeometry(r, 0);
  }
}

export function initHero3D(caps) {
  container = document.getElementById('heroCanvas');
  if (!container) return;

  const count = caps.tier === 'medium' ? 80 : 150;

  // Scene
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x080810, 0.025);

  // Camera
  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.z = 30;

  // Renderer
  renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // Create particles
  for (let i = 0; i < count; i++) {
    const geo = randomGeometry();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const mat = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.15 + Math.random() * 0.35,
    });

    const mesh = new THREE.Mesh(geo, mat);

    // Random position in 3D space
    mesh.position.set(
      (Math.random() - 0.5) * 50,
      (Math.random() - 0.5) * 30,
      (Math.random() - 0.5) * 30,
    );

    // Random rotation
    mesh.rotation.set(
      Math.random() * Math.PI,
      Math.random() * Math.PI,
      Math.random() * Math.PI,
    );

    // Store animation data
    mesh.userData = {
      baseY: mesh.position.y,
      floatSpeed: 0.3 + Math.random() * 0.7,
      floatAmp: 0.5 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2,
      rotSpeed: {
        x: (Math.random() - 0.5) * 0.005,
        y: (Math.random() - 0.5) * 0.005,
        z: (Math.random() - 0.5) * 0.003,
      },
    };

    scene.add(mesh);
    particles.push(mesh);
  }

  // Mouse tracking (mapped to 3D space)
  const heroSection = document.getElementById('home');
  if (heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        mouse3D.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse3D.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        
        // Final safety check
        if (isNaN(mouse3D.x) || !isFinite(mouse3D.x)) mouse3D.x = 0;
        if (isNaN(mouse3D.y) || !isFinite(mouse3D.y)) mouse3D.y = 0;
      }
    });
  }

  // Resize handler
  const onResize = () => {
    if (!container.clientWidth) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener('resize', onResize);

  // Register animation
  registerAnimation(animateHero);
}

function animateHero(time) {
  if (!renderer || !scene || !camera || !container) return;

  // Optimization: Skip updating positions and WebGL rendering when hero is off-screen
  const rect = container.getBoundingClientRect();
  if (rect.top >= window.innerHeight || rect.bottom <= 0) return;

  const t = time * 0.001;

  particles.forEach((p) => {
    const d = p.userData;

    // Sine wave float
    p.position.y = d.baseY + Math.sin(t * d.floatSpeed + d.phase) * d.floatAmp;

    // Slow rotation
    p.rotation.x += d.rotSpeed.x;
    p.rotation.y += d.rotSpeed.y;
    p.rotation.z += d.rotSpeed.z;

    // Mouse gravity — attract particles toward mouse position
    const mx = mouse3D.x * 20;
    const my = mouse3D.y * 12;
    const dx = mx - p.position.x;
    const dy = my - p.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 15) {
      const force = (15 - dist) / 15 * 0.015;
      p.position.x += dx * force;
      p.position.y += dy * force;
    }
  });

  // Subtle camera drift
  camera.position.x += (mouse3D.x * 1.5 - camera.position.x) * 0.01;
  camera.position.y += (mouse3D.y * 0.8 - camera.position.y) * 0.01;
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);
}
