/* ══════════════════════════════════════════════
   CampusIQ — Main Application Controller
   File: js/app.js
   ══════════════════════════════════════════════ */

/* ─── STATE ─────────────────────────────────────── */
let currentRole    = 'student';
window.currentUser = null;

/* ─── LOGIN ─────────────────────────────────────── */
function selectRole(role, btn) {
  currentRole = role;
  document.querySelectorAll('.role-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  if (!email) { showToast('Please enter your email address.', 'error'); return; }

  const names = { student:'Rahul Verma', faculty:'Dr. Anil Sharma', admin:'Admin User' };
  window.currentUser = { role: currentRole, name: names[currentRole], email };

  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');

  buildSidebar();
  navigate('dashboard');
  showToast(`Welcome, ${window.currentUser.name}! 👋`, 'success');
}

function doLogout() {
  window.currentUser = null;
  document.getElementById('appShell').classList.add('hidden');
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPassword').value = '';
  showToast('Logged out successfully.', 'info');
}

/* ─── SIDEBAR BUILD ─────────────────────────────── */
const NAV_ITEMS = [
  { id:'dashboard',      icon:'⊞',  label:'Dashboard',        roles:['student','faculty','admin'] },
  { id:'faculty',        icon:'👨‍🏫', label:'Faculty',          roles:['student','admin'] },
  { id:'resources',      icon:'🏫', label:'Resources',         roles:['student','admin'] },
  { id:'navigation',     icon:'🗺', label:'Navigation',        roles:['student','faculty','admin'] },
  { id:'chatbot',        icon:'🤖', label:'AI Chatbot',        roles:['student','faculty','admin'] },
  { id:'emergency',      icon:'🚨', label:'Emergency',         roles:['student','faculty','admin'] },
  { id:'faculty-dash',   icon:'📊', label:'My Dashboard',      roles:['faculty'] },
  { id:'manage-faculty', icon:'➕', label:'Manage Faculty',    roles:['admin'] },
  { id:'admin',          icon:'⚙️', label:'Admin Panel',       roles:['admin'] }
];

function buildSidebar() {
  const role    = window.currentUser?.role;
  const navEl   = document.getElementById('navItems');
  const chipEl  = document.getElementById('userChip');
  if (!navEl || !chipEl) return;

  const items = NAV_ITEMS.filter(n => n.roles.includes(role));
  navEl.innerHTML = items.map(n =>
    `<button class="nav-btn" id="nav_${n.id}" onclick="navigate('${n.id}')">
       <span class="nav-icon">${n.icon}</span>
       <span class="nav-label">${n.label}</span>
     </button>`
  ).join('');

  const u = window.currentUser;
  chipEl.innerHTML = `
    <div class="user-avatar">${u.name.split(' ').map(w=>w[0]).slice(0,2).join('')}</div>
    <div class="user-info">
      <div class="user-name">${u.name}</div>
      <div class="user-role">${u.role}</div>
    </div>`;
}

/* ─── ROUTER ────────────────────────────────────── */
const PAGE_MAP = {
  dashboard:         pageDashboard,
  faculty:           pageFaculty,
  resources:         pageResources,
  navigation:        pageNavigation,
  chatbot:           pageChatbot,
  emergency:         pageEmergency,
  'faculty-dash':    pageFacultyDash,
  'manage-faculty':  pageManageFaculty,
  admin:             pageAdmin
};

function navigate(pageId) {
  // Guard: only accessible pages
  const item = NAV_ITEMS.find(n => n.id === pageId);
  if (item && !item.roles.includes(window.currentUser?.role)) {
    showToast('Access denied for your role.', 'error');
    return;
  }

  // Update active nav
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const btn = document.getElementById(`nav_${pageId}`);
  if (btn) btn.classList.add('active');

  // Render page
  const renderer = PAGE_MAP[pageId];
  const content  = document.getElementById('mainContent');
  if (renderer && content) {
    content.innerHTML = renderer();
  }
}

/* ─── MODAL ─────────────────────────────────────── */
function openModal() {
  document.getElementById('modalOverlay').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modalOverlay').classList.add('hidden');
}
// Close on Escape key
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ─── TOAST ─────────────────────────────────────── */
function showToast(msg, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `${type==='success'?'✅':type==='error'?'❌':'ℹ️'} ${msg}`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

/* ─── KEYBOARD SHORTCUTS ────────────────────────── */
document.addEventListener('keydown', e => {
  if (!window.currentUser) return;
  if (e.ctrlKey || e.metaKey) {
    const map = { '1':'dashboard','2':'faculty','3':'resources','4':'navigation','5':'chatbot','6':'emergency' };
    if (map[e.key]) { e.preventDefault(); navigate(map[e.key]); }
  }
});

/* ─── INIT ──────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Show login by default — app shell hidden
  // Nothing extra needed; HTML already sets up #loginPage visible
  console.log('%c CampusIQ v1.0 loaded ⬡', 'color:#00d4ff;font-weight:bold;font-size:14px');
  console.log('Keyboard shortcuts: Ctrl+1..6 to switch pages');
});
