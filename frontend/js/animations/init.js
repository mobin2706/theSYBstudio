/* ============================================================
   theSYBstudio — init.js
   Master 3D scene initializer & performance monitor
   ============================================================ */

import { initHero3D } from './hero3D.js';
import { initServices3D } from './services3D.js';
import { initBackground3D } from './background3D.js';
import { initCursor3D } from './cursor3D.js';
import { initScrollAnimations } from './scrollAnimations.js';

// ── Performance Detection ──────────────────────────────────
function detectCapabilities() {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasWebGL = !!gl;

  let tier = 'high'; // high | medium | low
  if (isMobile) tier = 'medium';
  if (!hasWebGL || prefersReducedMotion) tier = 'low';

  return { isMobile, prefersReducedMotion, hasWebGL, tier };
}

// ── Tab Visibility Manager ─────────────────────────────────
const animationCallbacks = [];
let isTabVisible = true;

document.addEventListener('visibilitychange', () => {
  isTabVisible = !document.hidden;
});

export function registerAnimation(callback) {
  animationCallbacks.push(callback);
}

function masterLoop(time) {
  if (isTabVisible) {
    for (let i = 0; i < animationCallbacks.length; i++) {
      try {
        animationCallbacks[i](time);
      } catch (err) {
        console.error('✦ 3D Engine Error in callback:', err);
        // Optional: remove failing callback to prevent spam
        // animationCallbacks.splice(i, 1);
        // i--;
      }
    }
  }
  requestAnimationFrame(masterLoop);
}

// ── Update Helpers ─────────────────────────────────────────
export function updateConstellation(lines, positions) {
  if (lines) {
    const posArray = new Float32Array(positions);
    lines.geometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    lines.geometry.computeBoundingSphere(); 
    lines.geometry.attributes.position.needsUpdate = true;
  }
}

// ── Initialize Everything ──────────────────────────────────
export function initAll() {
  const caps = detectCapabilities();
  console.log(`✦ 3D Engine — Tier: ${caps.tier}, WebGL: ${caps.hasWebGL}, Mobile: ${caps.isMobile}`);

  // Always init scroll animations and cursor (CSS-based, lightweight)
  initScrollAnimations();

  if (!caps.isMobile) {
    initCursor3D();
  }

  if (caps.tier === 'low') {
    console.log('✦ Reduced motion — skipping 3D scenes');
    return;
  }

  // Initialize 3D scenes
  if (caps.hasWebGL) {
    initBackground3D(caps);
    initHero3D(caps);
    initServices3D(caps);
  }

  // Start master animation loop
  requestAnimationFrame(masterLoop);
}
