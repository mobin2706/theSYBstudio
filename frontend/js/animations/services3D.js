/* ============================================================
   theSYBstudio — services3D.js
   Holographic wireframe spheres for each service card
   ============================================================ */

import { registerAnimation } from './init.js';

const sphereInstances = [];

// Hologram scan-line vertex shader
const vertexShader = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Hologram scan-line fragment shader
const fragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vPosition;

  void main() {
    // Fresnel edge glow
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);

    // Scan line effect
    float scanLine = sin(vPosition.y * 20.0 - uTime * 3.0) * 0.5 + 0.5;
    scanLine = smoothstep(0.3, 0.7, scanLine);

    // Combine
    float alpha = (fresnel * 0.6 + 0.2) * (0.6 + scanLine * 0.4) * uOpacity;
    vec3 color = uColor * (0.7 + fresnel * 0.5 + scanLine * 0.3);

    gl_FragColor = vec4(color, alpha);
  }
`;

let serviceColors = [];

export function initServices3D(caps) {
  if (typeof THREE === 'undefined') return;

  serviceColors = [
    new THREE.Color(0x7c3aed), // Brand Identity — purple
    new THREE.Color(0xec4899), // UI/UX — pink
    new THREE.Color(0x22d3ee), // Web Dev — cyan
    new THREE.Color(0xf59e0b), // Video — gold
    new THREE.Color(0x10b981), // Photography — emerald
    new THREE.Color(0x6366f1), // Marketing — indigo
  ];

  const cards = document.querySelectorAll('.service-card');
  if (!cards.length) return;

  cards.forEach((card, i) => {
    const container = card.querySelector('.service-sphere-container');
    if (!container) return;

    const size = 80;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 3;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Holographic sphere
    const geo = new THREE.SphereGeometry(1, 24, 24);
    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: serviceColors[i] || serviceColors[0] },
        uOpacity: { value: 0.7 },
      },
      transparent: true,
      side: THREE.DoubleSide,
      wireframe: false,
    });

    const sphere = new THREE.Mesh(geo, mat);
    scene.add(sphere);

    // Wireframe overlay
    const wireGeo = new THREE.SphereGeometry(1.02, 16, 16);
    const wireMat = new THREE.MeshBasicMaterial({
      color: serviceColors[i] || 0x7c3aed,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const wireSphere = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireSphere);

    // Particle ring
    const ringGeo = new THREE.TorusGeometry(1.4, 0.01, 8, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: serviceColors[i] || 0x7c3aed,
      transparent: true,
      opacity: 0.3,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);

    let scale = 1.0;
    let targetScale = 1.0;

    // Hover effect
    card.addEventListener('mouseenter', () => { targetScale = 1.3; });
    card.addEventListener('mouseleave', () => { targetScale = 1.0; });

    const instance = { scene, camera, renderer, sphere, wireSphere, ring, mat, scale, targetScale, card };
    sphereInstances.push(instance);
  });

  // Register animation
  registerAnimation(animateServices);
}

function animateServices(time) {
  const t = time * 0.001;

  sphereInstances.forEach((inst) => {
    // Update shader time
    inst.mat.uniforms.uTime.value = t;

    // Continuous rotation
    inst.sphere.rotation.y = t * 0.5;
    inst.wireSphere.rotation.y = -t * 0.3;
    inst.ring.rotation.z = t * 0.2;

    // Smooth scale interpolation
    inst.scale += (inst.targetScale - inst.scale) * 0.08;
    inst.sphere.scale.setScalar(inst.scale);
    inst.wireSphere.scale.setScalar(inst.scale);

    // Only render if card is visible
    const rect = inst.card.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      inst.renderer.render(inst.scene, inst.camera);
    }
  });
}
