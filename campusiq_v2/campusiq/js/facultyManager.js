/* ══════════════════════════════════════════════
   CampusIQ — Faculty Manager
   File: js/facultyManager.js

   Handles live Add / Edit / Delete of faculty
   directly from the Admin panel web UI.
   Data is saved to localStorage so it survives
   page refresh — no code editing needed.
   ══════════════════════════════════════════════ */

const STORAGE_KEY = 'campusiq_faculty';

/* ── DEPARTMENTS list (editable here) ─────────── */
const DEPARTMENTS = [
  "Computer Science",
  "Electronics",
  "Mathematics",
  "Physics",
  "Civil Engineering",
  "Mechanical Engineering",
  "Chemical Engineering",
  "Electrical Engineering",
  "Information Technology",
  "MBA / Management"
];

/* ── BUILDINGS list ────────────────────────────── */
const BUILDINGS = [
  { id:"blockA",    label:"Block A" },
  { id:"blockB",    label:"Block B" },
  { id:"blockC",    label:"Block C" },
  { id:"blockD",    label:"Block D" },
  { id:"blockE",    label:"Block E" },
  { id:"mainBlock", label:"Main Block" }
];

/* ════════════════════════════════════════════════
   PERSISTENCE  — load / save to localStorage
   ════════════════════════════════════════════════ */

/** Load faculty list from localStorage, fall back to FACULTY_DB seed */
function fm_load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch(e) { /* ignore */ }
  // First run — seed from data.js constant and save
  fm_save(FACULTY_DB);
  return FACULTY_DB.map(f => ({ ...f })); // return a copy
}

/** Save array to localStorage and update live FACULTY_DB reference */
function fm_save(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  // Keep FACULTY_DB in sync so chatbot / faculty page also reflect changes
  FACULTY_DB.length = 0;
  list.forEach(f => FACULTY_DB.push(f));
}

/** Generate next faculty ID  e.g. F007 */
function fm_nextId() {
  const list = fm_load();
  if (!list.length) return 'F001';
  const nums = list.map(f => parseInt((f.id || 'F000').replace(/\D/g, '')) || 0);
  return 'F' + String(Math.max(...nums) + 1).padStart(3, '0');
}

/* ════════════════════════════════════════════════
   CRUD OPERATIONS
   ════════════════════════════════════════════════ */

/** Add a new faculty from form values */
function fm_add(formData) {
  const list = fm_load();
  const newFaculty = {
    id:        fm_nextId(),
    name:      formData.name.trim(),
    dept:      formData.dept,
    cabin:     formData.cabin.trim(),
    floor:     parseInt(formData.floor) || 0,
    building:  formData.building,
    subjects:  formData.subjects.split(',').map(s => s.trim()).filter(Boolean),
    available: formData.available === 'true' || formData.available === true,
    phone:     formData.phone.trim(),
    email:     formData.email.trim(),
    schedule:  formData.schedule.split(',').map(s => s.trim()).filter(Boolean),
    bio:       formData.bio.trim()
  };
  list.push(newFaculty);
  fm_save(list);
  return newFaculty;
}

/** Update existing faculty by id */
function fm_update(id, formData) {
  const list = fm_load();
  const idx  = list.findIndex(f => f.id === id);
  if (idx === -1) return null;
  list[idx] = {
    ...list[idx],
    name:      formData.name.trim(),
    dept:      formData.dept,
    cabin:     formData.cabin.trim(),
    floor:     parseInt(formData.floor) || 0,
    building:  formData.building,
    subjects:  formData.subjects.split(',').map(s => s.trim()).filter(Boolean),
    available: formData.available === 'true' || formData.available === true,
    phone:     formData.phone.trim(),
    email:     formData.email.trim(),
    schedule:  formData.schedule.split(',').map(s => s.trim()).filter(Boolean),
    bio:       formData.bio.trim()
  };
  fm_save(list);
  return list[idx];
}

/** Delete faculty by id */
function fm_delete(id) {
  const list    = fm_load();
  const updated = list.filter(f => f.id !== id);
  fm_save(updated);
}

/** Toggle availability for a faculty */
function fm_toggleAvail(id) {
  const list = fm_load();
  const f    = list.find(x => x.id === id);
  if (f) { f.available = !f.available; fm_save(list); }
}

/* ════════════════════════════════════════════════
   MODAL FORM — Add / Edit faculty
   ════════════════════════════════════════════════ */

/** Open the Add Faculty modal */
function openAddFacultyModal() {
  document.getElementById('modalTitle').textContent = '➕ Add New Faculty';
  document.getElementById('modalBody').innerHTML    = facultyFormHTML(null);
  openModal();
}

/** Open the Edit Faculty modal pre-filled */
function openEditFacultyModal(id) {
  const list = fm_load();
  const f    = list.find(x => x.id === id);
  if (!f) return;
  document.getElementById('modalTitle').textContent = '✏️ Edit Faculty — ' + f.name;
  document.getElementById('modalBody').innerHTML    = facultyFormHTML(f);
  openModal();
}

/** Confirm delete with inline confirmation */
function confirmDeleteFaculty(id) {
  const list = fm_load();
  const f    = list.find(x => x.id === id);
  if (!f) return;
  document.getElementById('modalTitle').textContent = '🗑 Delete Faculty';
  document.getElementById('modalBody').innerHTML = `
    <div class="callout danger" style="margin-bottom:20px">
      Are you sure you want to remove <strong>${f.name}</strong> (${f.dept})?
      This cannot be undone.
    </div>
    <div style="display:flex;gap:12px">
      <button class="btn btn-danger" onclick="fm_deleteAndRefresh('${id}')">🗑 Yes, Delete</button>
      <button class="btn btn-ghost"  onclick="closeModal()">Cancel</button>
    </div>`;
  openModal();
}

function fm_deleteAndRefresh(id) {
  fm_delete(id);
  closeModal();
  showToast('Faculty removed successfully.', 'success');
  navigate('manage-faculty');
}

/* ── FORM HTML builder ─────────────────────────── */
function facultyFormHTML(f) {
  const deptOptions = DEPARTMENTS.map(d =>
    `<option value="${d}" ${f && f.dept === d ? 'selected' : ''}>${d}</option>`
  ).join('');

  const buildingOptions = BUILDINGS.map(b =>
    `<option value="${b.id}" ${f && f.building === b.id ? 'selected' : ''}>${b.label}</option>`
  ).join('');

  const editing = f !== null;

  return `
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px" id="facultyForm">

    <div class="form-group" style="grid-column:1/-1">
      <label class="form-label">Full Name *</label>
      <input class="form-input" id="ff_name" placeholder="e.g. Dr. Ramesh Gupta"
        value="${f ? esc(f.name) : ''}"/>
    </div>

    <div class="form-group">
      <label class="form-label">Department *</label>
      <select class="form-input" id="ff_dept">
        <option value="">— Select —</option>
        ${deptOptions}
      </select>
    </div>

    <div class="form-group">
      <label class="form-label">Availability</label>
      <select class="form-input" id="ff_available">
        <option value="true"  ${!f || f.available  ? 'selected' : ''}>✅ Available</option>
        <option value="false" ${f  && !f.available ? 'selected' : ''}>🔴 Busy / Away</option>
      </select>
    </div>

    <div class="form-group">
      <label class="form-label">Cabin / Room *</label>
      <input class="form-input" id="ff_cabin" placeholder="e.g. Block A, Room 204"
        value="${f ? esc(f.cabin) : ''}"/>
    </div>

    <div class="form-group">
      <label class="form-label">Building</label>
      <select class="form-input" id="ff_building">
        ${buildingOptions}
      </select>
    </div>

    <div class="form-group">
      <label class="form-label">Floor Number</label>
      <input class="form-input" id="ff_floor" type="number" min="0" max="10"
        placeholder="0 = Ground" value="${f ? f.floor : '1'}"/>
    </div>

    <div class="form-group">
      <label class="form-label">Phone</label>
      <input class="form-input" id="ff_phone" placeholder="10-digit mobile"
        value="${f ? esc(f.phone) : ''}"/>
    </div>

    <div class="form-group" style="grid-column:1/-1">
      <label class="form-label">Email *</label>
      <input class="form-input" id="ff_email" type="email" placeholder="name@college.edu"
        value="${f ? esc(f.email) : ''}"/>
    </div>

    <div class="form-group" style="grid-column:1/-1">
      <label class="form-label">Subjects <span class="text3">(comma-separated)</span></label>
      <input class="form-input" id="ff_subjects" placeholder="DBMS, OS, Cloud Computing"
        value="${f ? esc(f.subjects.join(', ')) : ''}"/>
    </div>

    <div class="form-group" style="grid-column:1/-1">
      <label class="form-label">Schedule <span class="text3">(comma-separated)</span></label>
      <input class="form-input" id="ff_schedule" placeholder="Mon 10–12, Wed 2–4"
        value="${f ? esc(f.schedule.join(', ')) : ''}"/>
    </div>

    <div class="form-group" style="grid-column:1/-1">
      <label class="form-label">Bio / Qualification</label>
      <textarea class="form-input" id="ff_bio" rows="2"
        placeholder="Short bio, qualifications, specialization…">${f ? esc(f.bio) : ''}</textarea>
    </div>

    <div style="grid-column:1/-1;display:flex;gap:12px;margin-top:4px">
      <button class="btn btn-primary" onclick="fm_submitForm(${editing ? `'${f.id}'` : 'null'})">
        ${editing ? '💾 Save Changes' : '➕ Add Faculty'}
      </button>
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      ${editing ? `<button class="btn btn-danger ms-auto" onclick="confirmDeleteFaculty('${f.id}')">🗑 Delete</button>` : ''}
    </div>
  </div>`;
}

/** Read form values, validate, call add or update */
function fm_submitForm(editId) {
  const get   = id => document.getElementById(id)?.value || '';
  const name  = get('ff_name').trim();
  const dept  = get('ff_dept');
  const email = get('ff_email').trim();
  const cabin = get('ff_cabin').trim();

  if (!name)  { showToast('Name is required.', 'error');  return; }
  if (!dept)  { showToast('Please select a department.', 'error'); return; }
  if (!email) { showToast('Email is required.', 'error'); return; }
  if (!cabin) { showToast('Cabin / Room is required.', 'error'); return; }

  const formData = {
    name, dept, email, cabin,
    floor:     get('ff_floor'),
    building:  get('ff_building'),
    phone:     get('ff_phone'),
    subjects:  get('ff_subjects'),
    schedule:  get('ff_schedule'),
    bio:       get('ff_bio'),
    available: get('ff_available')
  };

  if (editId) {
    fm_update(editId, formData);
    showToast('Faculty updated successfully! ✅', 'success');
  } else {
    const added = fm_add(formData);
    showToast(`${added.name} added successfully! ✅`, 'success');
  }
  closeModal();
  navigate('manage-faculty');
}

/* ── Escape HTML helper ────────────────────────── */
function esc(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/"/g,'&quot;')
    .replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ════════════════════════════════════════════════
   MANAGE FACULTY PAGE  (Admin only)
   ════════════════════════════════════════════════ */

function pageManageFaculty() {
  const list = fm_load();

  const rows = list.length ? list.map(f => `
    <tr>
      <td><span class="badge badge-blue">${esc(f.id)}</span></td>
      <td>
        <div style="font-weight:700">${esc(f.name)}</div>
        <div class="text-xs text2">${esc(f.email)}</div>
      </td>
      <td>${esc(f.dept)}</td>
      <td><span class="text-xs text2">📍 ${esc(f.cabin)}</span></td>
      <td>
        <label class="toggle" title="Toggle availability">
          <input type="checkbox" ${f.available ? 'checked' : ''}
            onchange="fm_toggleAvail('${f.id}');showToast('Availability updated','success');renderManageTable()"/>
          <span class="toggle-slider"></span>
        </label>
      </td>
      <td>${f.available
        ? '<span class="badge badge-green"><span class="dot dot-green"></span>Available</span>'
        : '<span class="badge badge-red"><span class="dot dot-red"></span>Busy</span>'}</td>
      <td>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" onclick="openEditFacultyModal('${f.id}')">✏️ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="confirmDeleteFaculty('${f.id}')">🗑</button>
        </div>
      </td>
    </tr>`).join('')
  : `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--text2)">
       No faculty added yet. Click "+ Add Faculty" to get started.
     </td></tr>`;

  return `
  <div class="page fade-in">
    <div class="page-header">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <div>
          <div class="page-title">👨‍🏫 Manage Faculty</div>
          <div class="page-subtitle">Add, edit, or remove faculty members directly — saved automatically</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="openAddFacultyModal()">➕ Add Faculty</button>
          <button class="btn btn-ghost"   onclick="fm_exportCSV()">📥 Export CSV</button>
          <button class="btn btn-ghost"   onclick="fm_resetToDefaults()">↩ Reset to Default</button>
        </div>
      </div>
    </div>

    <!-- STATS ROW -->
    <div class="stats-row" style="margin-bottom:24px">
      <div class="stat-card">
        <div class="stat-num c-accent">${list.length}</div>
        <div class="stat-label">Total Faculty</div>
      </div>
      <div class="stat-card">
        <div class="stat-num c-green">${list.filter(f=>f.available).length}</div>
        <div class="stat-label">Available Now</div>
      </div>
      <div class="stat-card">
        <div class="stat-num c-red">${list.filter(f=>!f.available).length}</div>
        <div class="stat-label">Busy / Away</div>
      </div>
      <div class="stat-card">
        <div class="stat-num c-purple">${[...new Set(list.map(f=>f.dept))].length}</div>
        <div class="stat-label">Departments</div>
      </div>
    </div>

    <!-- SEARCH + FILTER -->
    <div class="header-actions" style="margin-bottom:16px">
      <div class="search-bar" style="flex:1">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Search by name, department, email…"
          oninput="fm_liveSearch(this.value)" id="fmSearch"/>
      </div>
      <select class="form-input" style="width:200px" onchange="fm_filterDept(this.value)">
        <option value="">All Departments</option>
        ${DEPARTMENTS.map(d=>`<option value="${d}">${d}</option>`).join('')}
      </select>
    </div>

    <!-- TABLE -->
    <div class="table-container">
      <table class="data-table" id="manageFacultyTable">
        <thead>
          <tr>
            <th>ID</th><th>Name / Email</th><th>Department</th>
            <th>Cabin</th><th>Toggle</th><th>Status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody id="fmTableBody">${rows}</tbody>
      </table>
    </div>

    <!-- IMPORT SECTION -->
    <div class="card" style="margin-top:24px">
      <div class="card-title">📂 Bulk Import Faculty (CSV)</div>
      <div class="callout" style="margin-bottom:14px">
        CSV format: <code style="color:var(--accent)">name, dept, cabin, floor, building, phone, email, subjects, schedule, bio, available</code>
      </div>
      <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap">
        <input type="file" id="csvFileInput" accept=".csv"
          style="display:none" onchange="fm_importCSV(this)"/>
        <button class="btn btn-ghost" onclick="document.getElementById('csvFileInput').click()">
          📂 Choose CSV File
        </button>
        <button class="btn btn-ghost" onclick="fm_downloadTemplate()">
          📋 Download Template CSV
        </button>
        <span class="text-xs text2" id="csvStatus">No file selected</span>
      </div>
    </div>
  </div>`;
}

/* ── Live search / filter helpers ─────────────── */
function fm_liveSearch(q) {
  const lower = q.toLowerCase();
  const list  = fm_load().filter(f =>
    f.name.toLowerCase().includes(lower) ||
    f.dept.toLowerCase().includes(lower) ||
    f.email.toLowerCase().includes(lower) ||
    f.subjects.some(s => s.toLowerCase().includes(lower))
  );
  renderManageTable(list);
}

function fm_filterDept(dept) {
  const list = dept ? fm_load().filter(f => f.dept === dept) : fm_load();
  renderManageTable(list);
}

function renderManageTable(list) {
  if (!list) list = fm_load();
  const tbody = document.getElementById('fmTableBody');
  if (!tbody) return;
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--text2)">No faculty match your search.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(f => `
    <tr>
      <td><span class="badge badge-blue">${esc(f.id)}</span></td>
      <td>
        <div style="font-weight:700">${esc(f.name)}</div>
        <div class="text-xs text2">${esc(f.email)}</div>
      </td>
      <td>${esc(f.dept)}</td>
      <td><span class="text-xs text2">📍 ${esc(f.cabin)}</span></td>
      <td>
        <label class="toggle">
          <input type="checkbox" ${f.available ? 'checked' : ''}
            onchange="fm_toggleAvail('${f.id}');showToast('Availability updated','success');renderManageTable()"/>
          <span class="toggle-slider"></span>
        </label>
      </td>
      <td>${f.available
        ? '<span class="badge badge-green"><span class="dot dot-green"></span>Available</span>'
        : '<span class="badge badge-red"><span class="dot dot-red"></span>Busy</span>'}</td>
      <td>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost btn-sm" onclick="openEditFacultyModal('${f.id}')">✏️ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="confirmDeleteFaculty('${f.id}')">🗑</button>
        </div>
      </td>
    </tr>`).join('');
}

/* ════════════════════════════════════════════════
   CSV EXPORT / IMPORT / TEMPLATE
   ════════════════════════════════════════════════ */

function fm_exportCSV() {
  const list = fm_load();
  const header = ['id','name','dept','cabin','floor','building','phone','email','subjects','schedule','bio','available'];
  const rows   = list.map(f => [
    f.id, f.name, f.dept, f.cabin, f.floor, f.building,
    f.phone, f.email,
    f.subjects.join('; '),
    f.schedule.join('; '),
    f.bio,
    f.available
  ].map(v => `"${String(v||'').replace(/"/g,'""')}"`).join(','));
  const csv  = [header.join(','), ...rows].join('\n');
  downloadFile('faculty_export.csv', csv, 'text/csv');
  showToast('Faculty data exported as CSV ✅', 'success');
}

function fm_downloadTemplate() {
  const template = `name,dept,cabin,floor,building,phone,email,subjects,schedule,bio,available
"Dr. Example Name","Computer Science","Block A Room 101","1","blockA","9876543000","example@college.edu","Subject1; Subject2","Mon 10-12; Wed 2-4","PhD from XYZ University","true"`;
  downloadFile('faculty_template.csv', template, 'text/csv');
  showToast('Template CSV downloaded!', 'info');
}

function fm_importCSV(input) {
  const file = input.files[0];
  if (!file) return;
  document.getElementById('csvStatus').textContent = `Reading: ${file.name}…`;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const lines = e.target.result.trim().split('\n');
      const headers = lines[0].split(',').map(h => h.replace(/"/g,'').trim().toLowerCase());
      const imported = [];
      for (let i = 1; i < lines.length; i++) {
        const vals = csvSplitLine(lines[i]);
        if (vals.length < 4) continue;
        const row = {};
        headers.forEach((h, idx) => row[h] = (vals[idx] || '').replace(/"/g,'').trim());
        imported.push({
          id:        fm_nextId() + '_' + i,
          name:      row.name      || 'Unknown',
          dept:      row.dept      || 'General',
          cabin:     row.cabin     || '',
          floor:     parseInt(row.floor) || 0,
          building:  row.building  || 'mainBlock',
          phone:     row.phone     || '',
          email:     row.email     || '',
          subjects:  (row.subjects || '').split(';').map(s=>s.trim()).filter(Boolean),
          schedule:  (row.schedule || '').split(';').map(s=>s.trim()).filter(Boolean),
          bio:       row.bio       || '',
          available: row.available !== 'false'
        });
      }
      if (!imported.length) { showToast('No valid rows found in CSV.', 'error'); return; }
      // Re-assign clean IDs
      const existing = fm_load();
      let nextNum = existing.length
        ? Math.max(...existing.map(f => parseInt((f.id||'F000').replace(/\D/g,''))||0)) + 1
        : 1;
      imported.forEach(f => { f.id = 'F' + String(nextNum++).padStart(3,'0'); });
      const merged = [...existing, ...imported];
      fm_save(merged);
      document.getElementById('csvStatus').textContent = `✅ Imported ${imported.length} faculty from ${file.name}`;
      showToast(`Imported ${imported.length} faculty members!`, 'success');
      navigate('manage-faculty');
    } catch(err) {
      showToast('CSV parse error: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}

/** Simple CSV line splitter (handles quoted commas) */
function csvSplitLine(line) {
  const result = []; let current = ''; let inQuote = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { inQuote = !inQuote; }
    else if (ch === ',' && !inQuote) { result.push(current); current = ''; }
    else { current += ch; }
  }
  result.push(current);
  return result;
}

/* ── Reset to seed data ────────────────────────── */
function fm_resetToDefaults() {
  document.getElementById('modalTitle').textContent = '↩ Reset Faculty Data';
  document.getElementById('modalBody').innerHTML = `
    <div class="callout danger" style="margin-bottom:20px">
      This will <strong>delete all changes</strong> and restore the original 6 sample faculty members.
      Are you sure?
    </div>
    <div style="display:flex;gap:12px">
      <button class="btn btn-danger" onclick="fm_doReset()">↩ Yes, Reset</button>
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    </div>`;
  openModal();
}

function fm_doReset() {
  localStorage.removeItem(STORAGE_KEY);
  fm_load(); // reseeds from FACULTY_DB constant
  closeModal();
  showToast('Faculty data reset to defaults.', 'info');
  navigate('manage-faculty');
}

/* ── File download helper ──────────────────────── */
function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ── Init: sync localStorage → FACULTY_DB on page load ── */
(function initFacultyManager() {
  const saved = fm_load();
  FACULTY_DB.length = 0;
  saved.forEach(f => FACULTY_DB.push(f));
})();
