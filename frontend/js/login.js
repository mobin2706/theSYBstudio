/* ============================================================
   theSYBstudio — login.js
   Login page logic + 3D background scene
   ============================================================ */

const API_BASE = '/api/v1';

// ── LOADER ──────────────────────────────────────────────────
setTimeout(() => {
  const loader = document.getElementById('loginLoader');
  const container = document.getElementById('loginContainer');
  if (loader) loader.classList.add('hidden');
  if (container) container.classList.add('visible');
  init3DScene();
}, 2400);

// ── PASSWORD TOGGLE ─────────────────────────────────────────
const passwordToggle = document.getElementById('passwordToggle');
const passwordInput = document.getElementById('loginPassword');

if (passwordToggle && passwordInput) {
  passwordToggle.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    passwordToggle.innerHTML = isPassword
      ? '<i class="fas fa-eye-slash"></i>'
      : '<i class="fas fa-eye"></i>';
  });
}

// ── LOGIN FORM ──────────────────────────────────────────────
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const loginErrorText = document.getElementById('loginErrorText');
const signinBtn = document.getElementById('signinBtn');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    // Clear previous errors
    loginError.classList.remove('show');
    document.querySelectorAll('.input-group input').forEach(i => i.classList.remove('error'));

    // Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showError('Please enter a valid email address');
      document.getElementById('loginEmail').classList.add('error');
      return;
    }
    if (password.length < 6) {
      showError('Password must be at least 6 characters');
      document.getElementById('loginPassword').classList.add('error');
      return;
    }

    // Set loading state
    signinBtn.classList.add('loading');
    signinBtn.disabled = true;

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (data.success && data.data && data.data.token) {
        // Store token
        localStorage.setItem('syb_token', data.data.token);
        localStorage.setItem('syb_user', JSON.stringify({
          name: data.data.name,
          email: data.data.email,
          role: data.data.role,
        }));
        localStorage.removeItem('syb_guest');

        // Success animation then redirect
        signinBtn.innerHTML = '<span class="btn-text"><i class="fas fa-check"></i> Success!</span>';
        signinBtn.style.background = '#10b981';
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 800);
      } else {
        showError(data.message || 'Invalid email or password');
        signinBtn.classList.remove('loading');
        signinBtn.disabled = false;
      }
    } catch (err) {
      showError('Connection error. Please try again.');
      signinBtn.classList.remove('loading');
      signinBtn.disabled = false;
    }
  });
}

function showError(msg) {
  if (loginErrorText) loginErrorText.textContent = msg;
  if (loginError) {
    loginError.classList.remove('show');
    // Force reflow for re-triggering animation
    void loginError.offsetWidth;
    loginError.classList.add('show');
  }
}

// ── GUEST BUTTON ────────────────────────────────────────────
const guestBtn = document.getElementById('guestBtn');
if (guestBtn) {
  guestBtn.addEventListener('click', () => {
    localStorage.setItem('syb_guest', 'true');
    window.location.href = '/dashboard';
  });
}

// ── INPUT FOCUS CLEAR ERRORS ────────────────────────────────
document.querySelectorAll('.input-group input').forEach(input => {
  input.addEventListener('focus', () => {
    input.classList.remove('error');
    if (loginError) loginError.classList.remove('show');
  });
});

// ── 3D SCENE (Right Panel) ──────────────────────────────────
function init3DScene() {
  const container = document.getElementById('login3DCanvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.z = 12;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambientLight);

  const pointLight1 = new THREE.PointLight(0x7c3aed, 8, 40); // Purple
  pointLight1.position.set(5, 5, 5);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0x22d3ee, 6, 40); // Cyan
  pointLight2.position.set(-5, -3, 3);
  scene.add(pointLight2);

  const pointLight3 = new THREE.PointLight(0xec4899, 4, 30); // Pink
  pointLight3.position.set(0, 5, -5);
  scene.add(pointLight3);

  // Materials
  const wireframeMat = new THREE.MeshBasicMaterial({
    color: 0x7c3aed,
    wireframe: true,
    transparent: true,
    opacity: 0.35,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.1,
    roughness: 0.05,
    transmission: 0.9,
    ior: 1.5,
    thickness: 0.5,
    transparent: true,
    opacity: 0.6,
  });

  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.5,
  });

  // Floating objects
  const objects = [];

  // Large Icosahedron (wireframe)
  const icoGeo = new THREE.IcosahedronGeometry(2.5, 1);
  const ico = new THREE.Mesh(icoGeo, wireframeMat);
  ico.position.set(2, 1, -2);
  scene.add(ico);
  objects.push({ mesh: ico, speed: 0.3, axis: 'y', float: true, fy: 1 });

  // Glass Dodecahedron
  const dodGeo = new THREE.DodecahedronGeometry(1.2, 0);
  const dod = new THREE.Mesh(dodGeo, glassMat);
  dod.position.set(-3, -2, 0);
  scene.add(dod);
  objects.push({ mesh: dod, speed: 0.5, axis: 'xy', float: true, fy: -2 });

  // Small Octahedron (glowing)
  const octGeo = new THREE.OctahedronGeometry(0.8, 0);
  const oct = new THREE.Mesh(octGeo, glowMat);
  oct.position.set(4, -1, 1);
  scene.add(oct);
  objects.push({ mesh: oct, speed: 0.7, axis: 'z', float: true, fy: -1 });

  // Torus wireframe
  const torusGeo = new THREE.TorusGeometry(1.5, 0.4, 16, 32);
  const torusMat = new THREE.MeshBasicMaterial({
    color: 0xec4899,
    wireframe: true,
    transparent: true,
    opacity: 0.25,
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  torus.position.set(-1, 3, -3);
  scene.add(torus);
  objects.push({ mesh: torus, speed: 0.2, axis: 'xz', float: true, fy: 3 });

  // Small cubes scattered
  for (let i = 0; i < 8; i++) {
    const size = 0.2 + Math.random() * 0.3;
    const cubeGeo = new THREE.BoxGeometry(size, size, size);
    const cubeMat = new THREE.MeshBasicMaterial({
      color: [0x7c3aed, 0xec4899, 0x22d3ee, 0xf59e0b][i % 4],
      wireframe: Math.random() > 0.5,
      transparent: true,
      opacity: 0.4 + Math.random() * 0.3,
    });
    const cube = new THREE.Mesh(cubeGeo, cubeMat);
    cube.position.set(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 6
    );
    scene.add(cube);
    objects.push({
      mesh: cube,
      speed: 0.5 + Math.random() * 1,
      axis: 'xyz',
      float: true,
      fy: cube.position.y,
    });
  }

  // Particle field
  const particleCount = 200;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.03,
    transparent: true,
    opacity: 0.6,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Mouse interaction
  let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const rightPanel = document.querySelector('.login-right');
  if (rightPanel) {
    rightPanel.addEventListener('mousemove', (e) => {
      const rect = rightPanel.getBoundingClientRect();
      mouse.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.targetY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });
    rightPanel.addEventListener('mouseleave', () => {
      mouse.targetX = 0;
      mouse.targetY = 0;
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

  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);

    const t = performance.now() * 0.001;

    // Smooth mouse
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    // Animate objects
    objects.forEach((obj) => {
      const m = obj.mesh;
      const s = obj.speed;

      if (obj.axis.includes('x')) m.rotation.x += 0.003 * s;
      if (obj.axis.includes('y')) m.rotation.y += 0.005 * s;
      if (obj.axis.includes('z')) m.rotation.z += 0.004 * s;

      if (obj.float) {
        m.position.y = obj.fy + Math.sin(t * s) * 0.5;
      }
    });

    // Subtle camera sway from mouse
    camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.02;
    camera.position.y += (mouse.y * 1.0 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);

    // Rotate particles slowly
    particles.rotation.y = t * 0.02;
    particles.rotation.x = t * 0.01;

    renderer.render(scene, camera);
  }

  animate();
}
