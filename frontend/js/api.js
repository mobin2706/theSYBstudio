/* ============================================================
   theSYBstudio — api.js
   Centralized API integration with fallback data
   ============================================================ */

const API_BASE = '/api/v1';

// ── Fallback Data ──────────────────────────────────────────
const fallbackProjects = [
  { title: 'NovaBrew Coffee', category: 'Brand Identity', description: 'Full brand identity for a specialty coffee chain — logo, packaging, and in-store experience.', image: '#7c3aed,#ec4899', projectUrl: '#' },
  { title: 'Luminary SaaS', category: 'Web Development', description: 'Complete product design and development for a project management SaaS platform.', image: '#0ea5e9,#22d3ee', projectUrl: '#' },
  { title: 'Pulse Sports Reel', category: 'Video Production', description: 'High-energy brand film and social reels for a sports lifestyle brand launch.', image: '#f59e0b,#ef4444', projectUrl: '#' },
  { title: 'Verdant Skincare', category: 'Photography', description: 'Clean, editorial product photography for a premium organic skincare line.', image: '#10b981,#06b6d4', projectUrl: '#' },
  { title: 'Vertex Architecture', category: 'Brand + Web', description: 'Identity system and website design for a modern architecture studio in Dubai.', image: '#8b5cf6,#06b6d4', projectUrl: '#' },
  { title: 'Velour Fashion', category: 'E-Commerce', description: 'Luxury fashion e-commerce with custom Shopify theme and editorial UX.', image: '#e11d48,#7c3aed', projectUrl: '#' },
];

const fallbackTestimonials = [
  { clientName: 'Rania Malik', clientRole: 'CEO, NovaBrew Coffee', content: '"theSYBstudio didn\'t just redesign our website — they transformed our entire brand perception. We saw a 3x increase in conversions within the first month."', rating: 5, avatarColorHue: 260 },
  { clientName: 'Kamran Sheikh', clientRole: 'Product Lead, Luminary SaaS', content: '"Their attention to detail is unreal. Every interaction, every animation, every pixel — thoughtfully considered. Our users constantly compliment the experience."', rating: 5, avatarColorHue: 190 },
  { clientName: 'Daniyal Osei', clientRole: 'Founder, Pulse Sports', content: '"The brand film they produced for us went viral on Instagram — 2M views in a week. They captured our brand\'s soul in 60 seconds."', rating: 5, avatarColorHue: 40 },
  { clientName: 'Sara Hussain', clientRole: 'Director, Verdant Skincare', content: '"Working with theSYBstudio felt like having an in-house creative team who genuinely cared about our success. Professional, fast, and incredibly talented."', rating: 5, avatarColorHue: 320 },
];

// ── API Functions ──────────────────────────────────────────
export async function fetchProjects() {
  try {
    const res = await fetch(`${API_BASE}/projects`);
    const data = await res.json();
    if (data.success && data.data.projects) {
      return data.data.projects;
    }
  } catch (err) {
    console.warn('API unreachable, using fallback projects:', err.message);
  }
  return fallbackProjects;
}

export async function fetchTestimonials() {
  try {
    const res = await fetch(`${API_BASE}/testimonials`);
    const data = await res.json();
    if (data.success && data.data) {
      return data.data;
    }
  } catch (err) {
    console.warn('API unreachable, using fallback testimonials:', err.message);
  }
  return fallbackTestimonials;
}

export async function submitContact(formData) {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });
  return await res.json();
}

export async function checkAuth() {
  const token = localStorage.getItem('syb_token');
  const isGuest = localStorage.getItem('syb_guest');
  
  if (!token && !isGuest) {
    window.location.href = '/login';
    return null;
  }
  
  if (isGuest) return { isGuest: true };

  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await res.json();
    if (data.success) {
      return data.data;
    } else {
      localStorage.removeItem('syb_token');
      window.location.href = '/login';
      return null;
    }
  } catch (error) {
    console.error('Auth check failed:', error);
    return null;
  }
}

export async function uploadAvatar(file) {
  const token = localStorage.getItem('syb_token');
  if (!token) return { success: false, message: 'Not authenticated' };

  const formData = new FormData();
  formData.append('avatar', file);

  try {
    const res = await fetch(`${API_BASE}/auth/avatar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    return await res.json();
  } catch (error) {
    console.error('Avatar upload failed:', error);
    return { success: false, message: 'Upload failed' };
  }
}

export async function fetchGallery() {
  try {
    const res = await fetch(`${API_BASE}/gallery`);
    const data = await res.json();
    if (data.success) {
      return data.data;
    }
  } catch (err) {
    console.warn('API unreachable for gallery:', err.message);
  }
  return [];
}

export function logout() {
  localStorage.removeItem('syb_token');
  localStorage.removeItem('syb_user');
  localStorage.removeItem('syb_guest');
  window.location.href = '/login';
}
