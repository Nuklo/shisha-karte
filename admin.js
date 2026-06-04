/**
 * AURA Shisha-Karte — Admin Logic (v2 Clean)
 */
class AdminDashboard {
  constructor() {
    this.isAuthenticated = false;
    this.currentEditId = null;
  }

  init() {
    this.setupEventListeners();
    if (sessionStorage.getItem('admin_authenticated') === 'true') {
      this.isAuthenticated = true;
      this.showWorkspace();
    }
  }

  setupEventListeners() {
    document.getElementById('btn-admin-panel-toggle').addEventListener('click', () => this.toggleView('admin'));
    document.getElementById('btn-back-to-client').addEventListener('click',     () => this.toggleView('client'));

    const pinInput = document.getElementById('admin-pin');
    document.getElementById('btn-submit-pin').addEventListener('click', () => this.handleLogin());
    pinInput.addEventListener('keypress', e => { if (e.key === 'Enter') this.handleLogin(); });

    document.getElementById('btn-cancel-edit').addEventListener('click', () => this.exitEditMode());
    document.getElementById('sorte-form').addEventListener('submit', e => { e.preventDefault(); this.saveSorte(); });
    document.getElementById('admin-table-search').addEventListener('input', e => this.renderTable(e.target.value.trim().toLowerCase()));
    document.getElementById('btn-download-config').addEventListener('click', () => this.exportConfig());
    document.getElementById('btn-reset-db').addEventListener('click', () => this.resetDatabase());
  }

  toggleView(view) {
    const client = document.getElementById('client-view');
    const admin  = document.getElementById('admin-view');

    if (view === 'admin') {
      client.classList.remove('active');
      admin.classList.add('active');
      if (!this.isAuthenticated) {
        document.getElementById('admin-pin').value = '';
        document.getElementById('login-error-msg').classList.add('hidden');
        setTimeout(() => document.getElementById('admin-pin').focus(), 300);
      } else {
        this.refreshDashboard();
      }
    } else {
      admin.classList.remove('active');
      client.classList.add('active');
      app.loadState();
      app.renderCategories();
      app.renderMenu();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  handleLogin() {
    const pin = document.getElementById('admin-pin').value;
    const err = document.getElementById('login-error-msg');
    if (pin === '1234') {
      this.isAuthenticated = true;
      sessionStorage.setItem('admin_authenticated', 'true');
      err.classList.add('hidden');
      this.showWorkspace();
    } else {
      err.classList.remove('hidden');
      document.getElementById('admin-pin').value = '';
      document.getElementById('admin-pin').focus();
    }
  }

  showWorkspace() {
    document.getElementById('admin-login-card').classList.add('hidden');
    document.getElementById('admin-workspace').classList.remove('hidden');
    this.refreshDashboard();
  }

  refreshDashboard() {
    app.loadState();
    this.populateCategorySelect();
    this.updateStats();
    this.renderTable();
  }

  populateCategorySelect() {
    const sel = document.getElementById('form-category');
    sel.innerHTML = app.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  }

  updateStats() {
    document.getElementById('stat-total-sorts').textContent    = app.shishas.length;
    document.getElementById('stat-out-of-stock').textContent   = app.shishas.filter(s => !s.isAvailable).length;
  }

  renderTable(filterText = '') {
    const tbody = document.getElementById('admin-table-body');
    tbody.innerHTML = '';

    app.shishas
      .filter(item => !filterText ||
        item.name.toLowerCase().includes(filterText) ||
        item.brand.toLowerCase().includes(filterText))
      .forEach(item => {
        const cat  = app.categories.find(c => c.id === item.category);
        const catName = cat ? cat.name : item.category;
        const statusHtml = item.isAvailable
          ? `<span><span class="status-indicator available"></span>Verfügbar</span>`
          : `<span><span class="status-indicator unavailable"></span>Ausverkauft</span>`;

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>
            <div style="font-weight:600;font-size:13px;">${item.name}</div>
            <div style="font-size:11px;color:var(--text-muted);">${item.brand}</div>
          </td>
          <td style="font-weight:700;color:var(--gold);font-size:13px;">${item.price} €</td>
          <td style="font-size:12px;color:var(--text-secondary);">${catName}</td>
          <td style="font-size:12px;">${statusHtml}</td>
          <td>
            <div class="col-actions">
              <button class="btn-table-icon btn-table-edit"   title="Bearbeiten" onclick="admin.enterEditMode('${item.id}')">✏️</button>
              <button class="btn-table-icon btn-table-delete" title="Löschen"    onclick="admin.deleteSorte('${item.id}')">🗑️</button>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });
  }

  enterEditMode(id) {
    const item = app.shishas.find(s => s.id === id);
    if (!item) return;
    this.currentEditId = id;

    document.getElementById('edit-id').value           = item.id;
    document.getElementById('form-name').value         = item.name;
    document.getElementById('form-brand').value        = item.brand;
    document.getElementById('form-price').value        = item.price;
    document.getElementById('form-category').value     = item.category;
    document.getElementById('form-description').value  = item.description;

    document.getElementsByName('form-tags').forEach(cb => { cb.checked = item.tags.includes(cb.value); });

    document.getElementById('form-available').checked   = item.isAvailable;
    document.getElementById('form-recommended').checked = item.isRecommended;
    document.getElementById('form-bestseller').checked  = item.isBestseller;
    document.getElementById('form-beginner').checked    = item.isBeginner;
    document.getElementById('form-extreme-ice').checked = item.isExtremeIce;
    document.getElementById('form-randomizer').checked  = item.inRandomizer;

    document.getElementById('form-title').textContent = `Bearbeiten: ${item.name}`;
    document.getElementById('btn-cancel-edit').classList.remove('hidden');
    document.querySelector('.admin-form-panel').scrollIntoView({ behavior: 'smooth' });
  }

  exitEditMode() {
    this.currentEditId = null;
    document.getElementById('edit-id').value = '';
    document.getElementById('sorte-form').reset();
    document.getElementById('form-title').textContent = 'Neue Sorte hinzufügen';
    document.getElementById('btn-cancel-edit').classList.add('hidden');
  }

  saveSorte() {
    const checkedTags = [...document.getElementsByName('form-tags')]
      .filter(cb => cb.checked).map(cb => cb.value);

    const data = {
      name:         document.getElementById('form-name').value.trim(),
      brand:        document.getElementById('form-brand').value.trim(),
      price:        parseFloat(document.getElementById('form-price').value),
      category:     document.getElementById('form-category').value,
      description:  document.getElementById('form-description').value.trim(),
      tags:         checkedTags,
      isAvailable:  document.getElementById('form-available').checked,
      isRecommended:document.getElementById('form-recommended').checked,
      isBestseller: document.getElementById('form-bestseller').checked,
      isBeginner:   document.getElementById('form-beginner').checked,
      isExtremeIce: document.getElementById('form-extreme-ice').checked,
      inRandomizer: document.getElementById('form-randomizer').checked,
    };

    if (this.currentEditId) {
      const idx = app.shishas.findIndex(s => s.id === this.currentEditId);
      if (idx !== -1) app.shishas[idx] = { ...app.shishas[idx], ...data };
    } else {
      data.id = 'shisha-' + Date.now();
      app.shishas.push(data);
    }

    app.saveState();
    this.exitEditMode();
    this.refreshDashboard();
    alert('✓ Gespeichert!');
  }

  deleteSorte(id) {
    const item = app.shishas.find(s => s.id === id);
    if (!item) return;
    if (!confirm(`„${item.name}" wirklich löschen?`)) return;
    app.shishas = app.shishas.filter(s => s.id !== id);
    app.saveState();
    if (this.currentEditId === id) this.exitEditMode();
    this.refreshDashboard();
  }

  resetDatabase() {
    if (!confirm('Alle Änderungen verwerfen und auf Standard zurücksetzen?')) return;
    localStorage.removeItem('shisha_data');
    localStorage.removeItem('shisha_categories');
    this.exitEditMode();
    this.refreshDashboard();
  }

  exportConfig() {
    const content = `/**
 * AURA Shisha-Karte — Konfiguration
 * Exportiert am ${new Date().toLocaleString('de-DE')}
 * Diese Datei in dein GitHub-Repository hochladen, um die Live-Karte zu aktualisieren.
 */

const INITIAL_SHISHA_DATA = ${JSON.stringify(app.shishas, null, 2)};

const INITIAL_CATEGORIES = ${JSON.stringify(app.categories, null, 2)};
`;

    const blob = new Blob([content], { type: 'application/javascript' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'data.js';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 100);
    alert('✓ data.js heruntergeladen!\nLade die Datei jetzt in dein GitHub-Repository hoch.');
  }
}

const admin = new AdminDashboard();
window.addEventListener('DOMContentLoaded', () => admin.init());
window.admin = admin;
