/* ============================================================
   theSYBstudio — signup.js
   Signup page logic + 3D background scene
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
const passwordInput = document.getElementById('signupPassword');

if (passwordToggle && passwordInput) {
  passwordToggle.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    passwordToggle.innerHTML = isPassword
      ? '<i class="fas fa-eye-slash"></i>'
      : '<i class="fas fa-eye"></i>';
  });
}

// ── SIGNUP FORM ─────────────────────────────────────────────
const signupForm = document.getElementById('signupForm');
const loginError = document.getElementById('loginError');
const loginErrorText = document.getElementById('loginErrorText');
const signupBtn = document.getElementById('signupBtn');

if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;

    // Clear previous errors
    loginError.classList.remove('show');
    document.querySelectorAll('.input-group input').forEach(i => i.classList.remove('error'));

    // Validation
    if (!name) {
      showError('Please enter your name');
      document.getElementById('signupName').classList.add('error');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showError('Please enter a valid email address');
      document.getElementById('signupEmail').classList.add('error');
      return;
    }
    if (password.length < 6) {
      showError('Password must be at least 6 characters');
      document.getElementById('signupPassword').classList.add('error');
      return;
    }

    // Set loading state
    signupBtn.classList.add('loading');
    signupBtn.disabled = true;

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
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
        signupBtn.innerHTML = '<span class="btn-text"><i class="fas fa-check"></i> Account Created!</span>';
        signupBtn.style.background = '#10b981';
        setTimeout(() => {
          window.location.href = '/dashboard';
        }, 800);
      } else {
        showError(data.message || 'Registration failed. Try another email.');
        signupBtn.classList.remove('loading');
        signupBtn.disabled = false;
      }
    } catch (err) {
      showError('Connection error. Please try again.');
      signupBtn.classList.remove('loading');
      signupBtn.disabled = false;
    }
  });
}

function showError(msg) {
  if (loginErrorText) loginErrorText.textContent = msg;
  if (loginError) {
    loginError.classList.remove('show');
    // Force reflow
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

// ── 3D SCENE (Reused from login.js) ─────────────────────────
function init3DScene() {
  const container = document.getElementById('login3DCanvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.z = 12;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambientLight);
  const p1 = new THREE.PointLight(0x7c3aed, 8, 40); p1.position.set(5, 5, 5); scene.add(p1);
  const p2 = new THREE.PointLight(0x22d3ee, 6, 40); p2.position.set(-5, -3, 3); scene.add(p2);
  const p3 = new THREE.PointLight(0xec4899, 4, 30); p3.position.set(0, 5, -5); scene.add(p3);

  // Materials & Objects
  const objects = [];
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x7c3aed, wireframe: true, transparent: true, opacity: 0.35 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.05, transmission: 0.9, ior: 1.5, thickness: 0.5, transparent: true, opacity: 0.6 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.5 });

  const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(2.5, 1), wireMat); ico.position.set(2, 1, -2); scene.add(ico);
  objects.push({ mesh: ico, speed: 0.3, axis: 'y', float: true, fy: 1 });

  const dod = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 0), glassMat); dod.position.set(-3, -2, 0); scene.add(dod);
  objects.push({ mesh: dod, speed: 0.5, axis: 'xy', float: true, fy: -2 });

  // Scattered cubes
  for (let i = 0; i < 8; i++) {
    const s = 0.2 + Math.random() * 0.3;
    const cube = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshBasicMaterial({ color: [0x7c3aed, 0xec4899, 0x22d3ee][i % 3], wireframe: true, transparent: true, opacity: 0.5 }));
    cube.position.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 6);
    scene.add(cube);
    objects.push({ mesh: cube, speed: 0.5 + Math.random(), axis: 'xyz', float: true, fy: cube.position.y });
  }

  // Particle field
  const pCount = 200;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) { pPos[i*3]=(Math.random()-0.5)*20; pPos[i*3+1]=(Math.random()-0.5)*16; pPos[i*3+2]=(Math.random()-0.5)*10; }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.03, transparent: true, opacity: 0.6 });
  const parts = new THREE.Points(pGeo, pMat); scene.add(parts);

  let mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const rPanel = document.querySelector('.login-right');
  if (rPanel) {
    rPanel.addEventListener('mousemove', (e) => {
      const rect = rPanel.getBoundingClientRect();
      mouse.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.targetY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });
  }

  function animate() {
    requestAnimationFrame(animate);
    const t = performance.now() * 0.001;
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;
    objects.forEach(o => {
      if (o.axis.includes('x')) o.mesh.rotation.x += 0.003 * o.speed;
      if (o.axis.includes('y')) o.mesh.rotation.y += 0.005 * o.speed;
      if (o.float) o.mesh.position.y = o.fy + Math.sin(t * o.speed) * 0.5;
    });
    camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.02;
    camera.position.y += (mouse.y * 1.0 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);
    parts.rotation.y = t * 0.02;
    renderer.render(scene, camera);
  }
  animate();
  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}
