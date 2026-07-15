/* ============================================================
   theSYBstudio — password.js
   Password update logic + Full-page 3D background
   ============================================================ */

const API_BASE = '/api/v1';

// Redirect if not logged in
if (!localStorage.getItem('syb_token')) {
  window.location.href = '/login';
}

// ── LOADER & INIT ──────────────────────────────────────────
setTimeout(() => {
  const loader = document.getElementById('loginLoader');
  const container = document.getElementById('loginContainer');
  if (loader) loader.classList.add('hidden');
  if (container) container.classList.add('visible');
  
  initFullPage3D();
  loadUserInfo();
}, 2400);

// ── LOAD USER INFO (For Avatar) ───────────────────────────
async function loadUserInfo() {
  const token = localStorage.getItem('syb_token');
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      const user = data.data;
      const avatarUrl = user.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name);
      document.getElementById('welcomeAvatar').src = avatarUrl;
    }
  } catch (err) {
    console.error('Error loading user info:', err);
  }
}

// ── UPDATE PASSWORD ───────────────────────────────────────
const passwordForm = document.getElementById('passwordForm');
const updateBtn = document.getElementById('updateBtn');
const passwordMsg = document.getElementById('passwordMsg');
const passwordMsgText = document.getElementById('passwordMsgText');

if (passwordForm) {
  passwordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('syb_token');
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (newPassword !== confirmPassword) {
      return showMessage('New passwords do not match', '#ef4444');
    }

    updateBtn.classList.add('loading');
    updateBtn.disabled = true;

    try {
      const res = await fetch(`${API_BASE}/auth/updatepassword`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (data.success) {
        showMessage('Password updated successfully!', '#10b981');
        passwordForm.reset();
      } else {
        showMessage(data.message || 'Update failed', '#ef4444');
      }
    } catch (err) {
      showMessage('Connection error', '#ef4444');
    } finally {
      updateBtn.classList.remove('loading');
      updateBtn.disabled = false;
    }
  });
}

function showMessage(msg, color) {
  passwordMsgText.textContent = msg;
  passwordMsg.style.display = 'flex';
  passwordMsg.style.borderColor = color;
  passwordMsg.style.color = color;
}

// ── FULL PAGE 3D BACKGROUND (REUSED FROM PROFILE) ───────
function initFullPage3D() {
  const container = document.getElementById('fullPageCanvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 15;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambient);
  const p1 = new THREE.PointLight(0x7c3aed, 10, 50); p1.position.set(10, 10, 10); scene.add(p1);
  const p2 = new THREE.PointLight(0x22d3ee, 8, 50); p2.position.set(-10, -5, 5); scene.add(p2);
  const p3 = new THREE.PointLight(0xec4899, 5, 40); p3.position.set(0, -10, -5); scene.add(p3);

  // Objects
  const objects = [];
  
  // 1. Grid
  const gridGeo = new THREE.PlaneGeometry(100, 100, 20, 20);
  const gridMat = new THREE.MeshBasicMaterial({ color: 0x7c3aed, wireframe: true, transparent: true, opacity: 0.05 });
  const grid = new THREE.Mesh(gridGeo, gridMat);
  grid.rotation.x = Math.PI / 2;
  grid.position.y = -15;
  scene.add(grid);

  // 2. Polyhedrons
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x7c3aed, wireframe: true, transparent: true, opacity: 0.12 });
  const accentMat = new THREE.MeshBasicMaterial({ color: 0xec4899, wireframe: true, transparent: true, opacity: 0.15 });

  for(let i=0; i<40; i++) {
    let geo;
    const rand = Math.random();
    if(rand < 0.3) geo = new THREE.IcosahedronGeometry(Math.random() * 2 + 1, 1);
    else if(rand < 0.6) geo = new THREE.DodecahedronGeometry(Math.random() * 1.5 + 0.5, 0);
    else if(rand < 0.8) geo = new THREE.TorusGeometry(2, 0.4, 8, 16);
    else geo = new THREE.TetrahedronGeometry(Math.random() * 3 + 1, 0);
      
    const mesh = new THREE.Mesh(geo, i % 3 === 0 ? accentMat : wireMat);
    mesh.position.set((Math.random()-0.5)*60, (Math.random()-0.5)*50, (Math.random()-0.5)*40);
    scene.add(mesh);
    objects.push({ mesh, rs: (Math.random()-0.5)*0.01, fs: Math.random()*0.005, fy: mesh.position.y, pulse: Math.random() * Math.PI });
  }

  // 3. Torus Knots
  for(let i=0; i<4; i++) {
    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(4, 0.8, 100, 16),
      new THREE.MeshBasicMaterial({ color: 0x7c3aed, wireframe: true, transparent: true, opacity: 0.08 })
    );
    knot.position.set((Math.random()-0.5)*40, (Math.random()-0.5)*30, -10);
    scene.add(knot);
    objects.push({ mesh: knot, rs: 0.005, fs: 0.002, fy: knot.position.y });
  }

  // 4. Particles
  const pCount = 1200;
  const pPos = new Float32Array(pCount * 3);
  for(let i=0; i<pCount; i++) {
    pPos[i*3]=(Math.random()-0.5)*80;
    pPos[i*3+1]=(Math.random()-0.5)*80;
    pPos[i*3+2]=(Math.random()-0.5)*80;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.03, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let mouse = { x: 0, y: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  function animate() {
    requestAnimationFrame(animate);
    const t = performance.now() * 0.001;
    
    objects.forEach(o => {
      o.mesh.rotation.x += o.rs;
      o.mesh.rotation.y += o.rs;
      o.mesh.position.y = o.fy + Math.sin(t + o.fs*100) * 3;
      if(o.pulse !== undefined) {
        const s = 1 + Math.sin(t * 0.3 + o.pulse) * 0.15;
        o.mesh.scale.set(s, s, s);
      }
    });

    particles.rotation.y = t * 0.003;
    grid.position.x = mouse.x * 2;
    
    camera.position.x += (mouse.x * 5 - camera.position.x) * 0.03;
    camera.position.y += (mouse.y * 5 - camera.position.y) * 0.03;
    camera.lookAt(0,0,0);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
