/* ============================================================
   theSYBstudio — upload.js
   Gallery upload logic + Unique "Dynamic Cubes" 3D Background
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
  
  initUnique3D();
  loadUserInfo();
  loadUserGallery();
}, 2400);

// ── LOAD USER INFO ────────────────────────────────────────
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

// ── FILE HANDLING ─────────────────────────────────────────
const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const fileNamePreview = document.getElementById('fileNamePreview');

if (fileInput) {
  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      fileNamePreview.textContent = `Selected: ${e.target.files[0].name}`;
    }
  });
}

// ── UPLOAD LOGIC ──────────────────────────────────────────
const uploadForm = document.getElementById('uploadForm');
const uploadBtn = document.getElementById('uploadBtn');
const uploadMsg = document.getElementById('uploadMsg');
const uploadMsgText = document.getElementById('uploadMsgText');

if (uploadForm) {
  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('syb_token');
    const title = document.getElementById('title').value.trim();
    const type = document.getElementById('type').value;
    const description = document.getElementById('description').value.trim();
    const file = fileInput.files[0];

    if (!file) {
      return showMessage('Please select a file to upload', '#ef4444');
    }

    uploadBtn.classList.add('loading');
    uploadBtn.disabled = true;

    const formData = new FormData();
    formData.append('title', title);
    formData.append('type', type);
    formData.append('description', description);
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE}/gallery/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        showMessage('Successfully uploaded to gallery!', '#10b981');
        uploadForm.reset();
        fileNamePreview.textContent = '';
        loadUserGallery(); // Refresh the list
      } else {
        showMessage(data.message || 'Upload failed', '#ef4444');
      }
    } catch (err) {
      showMessage('Connection error during upload', '#ef4444');
    } finally {
      uploadBtn.classList.remove('loading');
      uploadBtn.disabled = false;
    }
  });
}

async function loadUserGallery() {
  const token = localStorage.getItem('syb_token');
  const listContainer = document.getElementById('userGalleryList');
  if (!listContainer) return;

  try {
    const res = await fetch(`${API_BASE}/gallery`);
    const data = await res.json();
    if (data.success) {
      // Filter items by current user (since getGalleryItems returns all for public)
      // Note: Ideally the backend should have a /gallery/me route, but for now we filter here
      // or we can just show all since it's a personal studio.
      // But let's fetch 'me' first to get the ID
      const meRes = await fetch(`${API_BASE}/auth/me`, { headers: { 'Authorization': `Bearer ${token}` } });
      const meData = await meRes.json();
      const userId = meData.data._id;

      const userItems = data.data.filter(item => item.user === userId);
      
      if (userItems.length === 0) {
        listContainer.innerHTML = '<p style="color: var(--white30); font-size: 0.85rem;">No uploads yet.</p>';
        return;
      }

      listContainer.innerHTML = userItems.map(item => `
        <div class="gallery-item-row" style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; background: rgba(255,255,255,0.02); padding: 0.8rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.03);">
          <div style="width: 50px; height: 50px; border-radius: 8px; overflow: hidden; background: #000; flex-shrink: 0;">
            ${item.type === 'video' 
              ? `<video src="${item.url}" muted style="width: 100%; height: 100%; object-fit: cover;"></video>` 
              : `<img src="${item.url}" style="width: 100%; height: 100%; object-fit: cover;" />`}
          </div>
          <div style="flex: 1; overflow: hidden;">
            <div style="font-weight: 600; color: #fff; font-size: 0.9rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.title}</div>
            <div style="font-size: 0.75rem; color: var(--white30);">${item.type.toUpperCase()}</div>
          </div>
          <button onclick="deleteItem('${item._id}')" style="background: rgba(239, 68, 68, 0.1); color: #ef4444; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer; transition: 0.3s; font-size: 0.8rem;" onmouseover="this.style.background='rgba(239, 68, 68, 0.2)'" onmouseout="this.style.background='rgba(239, 68, 68, 0.1)'">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Error loading gallery items:', err);
  }
}

window.deleteItem = async (id) => {
  if (!confirm('Are you sure you want to delete this item?')) return;
  
  const token = localStorage.getItem('syb_token');
  try {
    const res = await fetch(`${API_BASE}/gallery/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      loadUserGallery();
    }
  } catch (err) {
    console.error('Error deleting item:', err);
  }
};

function showMessage(msg, color) {
  uploadMsgText.textContent = msg;
  uploadMsg.style.display = 'flex';
  uploadMsg.style.borderColor = color;
  uploadMsg.style.color = color;
}

// ── UNIQUE "DYNAMIC CUBES" 3D BACKGROUND ─────────────────
function initUnique3D() {
  const container = document.getElementById('fullPageCanvas');
  if (!container || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 50;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambient);
  const p1 = new THREE.PointLight(0x7c3aed, 15, 100); p1.position.set(20, 20, 20); scene.add(p1);
  const p2 = new THREE.PointLight(0x22d3ee, 10, 80); p2.position.set(-20, -10, 10); scene.add(p2);

  // Cubes Array
  const cubes = [];
  const cubeCount = 50;
  const cubeGeo = new THREE.BoxGeometry(4, 4, 4);

  for (let i = 0; i < cubeCount; i++) {
    const mat = new THREE.MeshPhongMaterial({
      color: i % 2 === 0 ? 0x7c3aed : 0xec4899,
      wireframe: true,
      transparent: true,
      opacity: 0.15
    });
    const cube = new THREE.Mesh(cubeGeo, mat);
    
    cube.position.set(
      (Math.random() - 0.5) * 100,
      (Math.random() - 0.5) * 80,
      (Math.random() - 0.5) * 60
    );
    
    cube.rotation.set(Math.random(), Math.random(), Math.random());
    
    cube.userData = {
      rotS: (Math.random() - 0.5) * 0.02,
      moveS: Math.random() * 0.05,
      phase: Math.random() * Math.PI * 2
    };

    scene.add(cube);
    cubes.push(cube);
  }

  // Particle Stream
  const pCount = 800;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i*3] = (Math.random() - 0.5) * 150;
    pPos[i*3+1] = (Math.random() - 0.5) * 150;
    pPos[i*3+2] = (Math.random() - 0.5) * 100;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.1,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending
  });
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

    cubes.forEach((c, idx) => {
      const d = c.userData;
      c.rotation.x += d.rotS;
      c.rotation.y += d.rotS;
      c.position.y += Math.sin(t + d.phase) * 0.1;
      
      // Reaction to mouse
      c.position.x += (mouse.x * 10 - c.position.x) * 0.001;
    });

    particles.rotation.z = t * 0.02;
    camera.position.x += (mouse.x * 20 - camera.position.x) * 0.02;
    camera.position.y += (mouse.y * 15 - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
