/**
 * AURA Shisha-Karte — App Logic (v2 Clean)
 */
class ShishaApp {
  constructor() {
    this.shishas = [];
    this.categories = [];
    this.activeCategory = 'standard';
    this.activeTag = 'all';
    this.searchQuery = '';
    this.audioCtx = null;
    this.isSpinning = false;
  }

  init() {
    this.loadState();
    this.setupEventListeners();
    this.renderCategories();
    if (this.categories.length > 0) {
      this.setCategory(this.categories[0].id);
    }
  }

  /* ── State ── */
  loadState() {
    const sd = localStorage.getItem('shisha_data');
    const sc = localStorage.getItem('shisha_categories');
    this.shishas    = sd ? JSON.parse(sd) : [...INITIAL_SHISHA_DATA];
    this.categories = sc ? JSON.parse(sc) : [...INITIAL_CATEGORIES];
    if (!sd) localStorage.setItem('shisha_data',       JSON.stringify(this.shishas));
    if (!sc) localStorage.setItem('shisha_categories', JSON.stringify(this.categories));
  }

  saveState() {
    localStorage.setItem('shisha_data', JSON.stringify(this.shishas));
  }

  /* ── Event Listeners ── */
  setupEventListeners() {
    const searchInput = document.getElementById('menu-search');
    const searchClear = document.getElementById('search-clear');

    searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.trim().toLowerCase();
      searchClear.classList.toggle('hidden', !this.searchQuery);
      this.renderMenu();
    });

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      this.searchQuery = '';
      searchClear.classList.add('hidden');
      this.renderMenu();
      searchInput.focus();
    });

    document.querySelectorAll('.tag-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.tag-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        this.activeTag = pill.dataset.tag;
        this.renderMenu();
      });
    });

    document.getElementById('btn-reset-filters').addEventListener('click', () => {
      searchInput.value = '';
      this.searchQuery = '';
      searchClear.classList.add('hidden');
      document.querySelectorAll('.tag-pill').forEach(p => p.classList.remove('active'));
      document.querySelector('.tag-pill[data-tag="all"]').classList.add('active');
      this.activeTag = 'all';
      this.renderMenu();
    });

    document.getElementById('btn-surprise-trigger').addEventListener('click', () => this.openSurpriseModal());
    document.getElementById('modal-close-btn').addEventListener('click',       () => this.closeSurpriseModal());
    document.getElementById('surprise-modal').addEventListener('click', (e) => {
      if (e.target.id === 'surprise-modal') this.closeSurpriseModal();
    });
    document.getElementById('btn-spin').addEventListener('click', () => this.runPicker());
  }

  /* ── Categories ── */
  renderCategories() {
    const nav = document.getElementById('category-tabs');
    nav.innerHTML = '';
    this.categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = `category-tab ${this.activeCategory === cat.id ? 'active' : ''}`;
      btn.textContent = cat.name;
      btn.dataset.id  = cat.id;
      btn.addEventListener('click', () => this.setCategory(cat.id));
      nav.appendChild(btn);
    });
  }

  setCategory(catId) {
    this.activeCategory = catId;

    document.querySelectorAll('.category-tab').forEach(t =>
      t.classList.toggle('active', t.dataset.id === catId)
    );

    const cat = this.categories.find(c => c.id === catId);
    document.getElementById('current-category-name').textContent = cat ? cat.name : 'Karte';

    const banner = document.getElementById('category-extras-banner');
    if (cat?.extras) {
      banner.innerHTML = `<span class="extras-label">Extras:</span> ${cat.extras}`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }

    this.renderMenu();
  }

  /* ── Menu Rendering ── */
  renderMenu() {
    const grid      = document.getElementById('shisha-grid');
    const noResults = document.getElementById('no-results');

    const filtered = this.shishas.filter(item => {
      if (item.category !== this.activeCategory) return false;
      if (this.activeTag !== 'all' && !item.tags.includes(this.activeTag)) return false;
      if (this.searchQuery) {
        const q = this.searchQuery;
        const hay = `${item.name} ${item.brand} ${item.description} ${item.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById('filtered-count').textContent =
      `${filtered.length} Sorte${filtered.length === 1 ? '' : 'n'}`;

    grid.innerHTML = '';

    if (filtered.length === 0) {
      grid.classList.add('hidden');
      noResults.classList.remove('hidden');
      return;
    }

    grid.classList.remove('hidden');
    noResults.classList.add('hidden');

    filtered.forEach(item => this.renderCard(item, grid));
  }

  renderCard(item, container) {
    const card = document.createElement('div');
    card.className = `shisha-card${item.isRecommended ? ' recommended' : ''}`;

    /* Tags */
    const tagsHtml = item.tags
      .map(t => `<span class="tag-badge ${t}">${t}</span>`)
      .join('');

    /* Status badges */
    let badges = '';
    if (!item.isAvailable) {
      badges = `<span class="status-badge badge-out-of-stock">Ausverkauft</span>`;
    } else {
      if (item.isBestseller) badges += `<span class="status-badge badge-bestseller">Top</span>`;
      if (item.isRecommended) badges += `<span class="status-badge badge-recommend">Tipp</span>`;
    }

    /* Price display */
    const priceDisplay = Number.isInteger(item.price)
      ? `${item.price} €`
      : `${item.price.toFixed(2).replace('.', ',')} €`;

    card.innerHTML = `
      <div class="card-left">
        <div class="card-title-row">
          <span class="card-title">${item.name}</span>
        </div>
        <div class="card-tags">${tagsHtml}</div>
        <div style="margin-top:3px;">${badges}</div>
      </div>
      <div class="card-right">
        <p class="card-description">${item.description}</p>
      </div>
      <div class="card-price-container">
        <span class="card-price">${priceDisplay}</span>
      </div>
    `;

    container.appendChild(card);
  }

  /* ── Quick jump helper ── */
  showQuickRecommendation(id) {
    const item = this.shishas.find(s => s.id === id);
    if (!item) return;

    this.setCategory(item.category);

    // Reset filters
    const input = document.getElementById('menu-search');
    input.value = '';
    this.searchQuery = '';
    document.getElementById('search-clear').classList.add('hidden');
    document.querySelectorAll('.tag-pill').forEach(p => p.classList.remove('active'));
    document.querySelector('.tag-pill[data-tag="all"]').classList.add('active');
    this.activeTag = 'all';
    this.renderMenu();

    // Highlight card
    setTimeout(() => {
      const cards = document.querySelectorAll('.shisha-card');
      cards.forEach(c => {
        if (c.querySelector('.card-title')?.textContent?.trim() === item.name) {
          c.scrollIntoView({ behavior: 'smooth', block: 'center' });
          c.style.transition = 'background 0.3s';
          c.style.background = 'rgba(230,184,74,0.06)';
          c.style.borderLeft = '2px solid var(--gold)';
          setTimeout(() => {
            c.style.background = '';
            c.style.borderLeft = '';
          }, 2000);
        }
      });
    }, 100);
  }

  /* ═══════════════════════════════════════════════════════
     SURPRISE MODAL — NEW PICKER DESIGN
     ═══════════════════════════════════════════════════════ */

  openSurpriseModal() {
    const candidates = this.shishas.filter(s => s.inRandomizer && s.isAvailable);
    if (candidates.length === 0) {
      alert('Keine verfügbaren Sorten für den Randomizer konfiguriert.');
      return;
    }

    const modal = document.getElementById('surprise-modal');
    modal.classList.remove('hidden');

    // Reset state
    document.getElementById('slot-result').classList.add('hidden');
    document.getElementById('btn-save-choice').classList.add('hidden');
    document.getElementById('btn-spin').classList.remove('hidden');
    document.getElementById('btn-spin').disabled = false;
    document.getElementById('btn-spin').textContent = '🎲 Starten';

    // Build initial track (just show first item centered)
    this._buildTrack(candidates, candidates[0]);
  }

  closeSurpriseModal() {
    if (this.isSpinning) return;
    document.getElementById('surprise-modal').classList.add('hidden');
  }

  _buildTrack(candidates, focusItem) {
    const track = document.getElementById('picker-track');
    track.style.transition = 'none';
    track.style.transform  = 'translateY(0)';
    track.innerHTML = '';

    // Build a list: pad top/bottom, focus in center
    const VISIBLE_COUNT = 5;
    const center = Math.floor(VISIBLE_COUNT / 2); // index 2

    // We show 5 items so center is at idx=2 (translateY = -2 * 90 = -180px from start)
    const displayItems = [];
    for (let i = 0; i < VISIBLE_COUNT; i++) {
      const offset = i - center;
      const idx = ((candidates.indexOf(focusItem) + offset) % candidates.length + candidates.length) % candidates.length;
      displayItems.push(candidates[idx]);
    }

    displayItems.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'picker-item';
      el.innerHTML = `
        <div class="picker-item-name">${item.name}</div>
        <div class="picker-item-desc">${item.description}</div>
      `;
      track.appendChild(el);
    });

    // Position track so center item is visible
    track.style.transform = `translateY(-${center * 90}px)`;
  }

  runPicker() {
    if (this.isSpinning) return;

    const candidates = this.shishas.filter(s => s.inRandomizer && s.isAvailable);
    if (candidates.length === 0) return;

    this.isSpinning = true;
    const spinBtn = document.getElementById('btn-spin');
    spinBtn.disabled = true;
    spinBtn.textContent = '⟳ Dreht…';
    document.getElementById('slot-result').classList.add('hidden');

    // Pick winner
    const winner = candidates[Math.floor(Math.random() * candidates.length)];

    // Build a long strip for animation (30+ items), ending with winner
    const track = document.getElementById('picker-track');
    track.style.transition = 'none';
    track.style.transform  = 'translateY(0)';
    track.innerHTML = '';

    const STRIP_COUNT = 30;
    const stripItems  = [];

    // Fill with shuffled/cycling candidates
    for (let i = 0; i < STRIP_COUNT; i++) {
      stripItems.push(candidates[i % candidates.length]);
    }

    // Make winner land at index STRIP_COUNT - 3 (we'll show 5 items, center = index-2 visible)
    const WINNER_IDX = STRIP_COUNT - 3;
    stripItems[WINNER_IDX] = winner;

    // Render strip items
    stripItems.forEach(item => {
      const el = document.createElement('div');
      el.className = 'picker-item';
      el.innerHTML = `
        <div class="picker-item-name">${item.name}</div>
        <div class="picker-item-desc">${item.description}</div>
      `;
      track.appendChild(el);
    });

    // Force reflow
    track.offsetHeight;

    // Start animation:
    // We want winner item centered → translateY = -(WINNER_IDX * 90) + (2 * 90) to offset center
    // The display window is 90px. Center offset = 2 items from top = +180px from normal
    const targetY = -(WINNER_IDX * 90) + (2 * 90);

    // Animate with fast then slow ease
    const DURATION = 3200;
    track.style.transition = `transform ${DURATION}ms cubic-bezier(0.05, 0.9, 0.1, 1)`;
    track.style.transform  = `translateY(${targetY}px)`;

    // Tick sounds
    this._initAudio();
    let tickCount = 0;
    const maxTicks = 20;
    const tickInterval = setInterval(() => {
      if (tickCount >= maxTicks) { clearInterval(tickInterval); return; }
      this._playTick();
      tickCount++;
    }, DURATION / maxTicks);

    // Done
    setTimeout(() => {
      clearInterval(tickInterval);
      this.isSpinning = false;
      this._showResult(winner);
    }, DURATION + 100);
  }

  _showResult(winner) {
    const spinBtn = document.getElementById('btn-spin');
    spinBtn.textContent = '🔄 Nochmal';
    spinBtn.disabled    = false;

    // Fill result card
    document.getElementById('result-name').textContent  = winner.name;
    document.getElementById('result-brand').textContent = winner.brand;
    document.getElementById('result-desc').textContent  = winner.description;

    const priceDisplay = Number.isInteger(winner.price)
      ? `${winner.price} €`
      : `${winner.price.toFixed(2).replace('.', ',')} €`;
    document.getElementById('result-price').textContent = priceDisplay;

    const tagsDiv = document.getElementById('result-tags');
    tagsDiv.innerHTML = winner.tags.map(t => `<span class="tag-badge ${t}">${t}</span>`).join('');

    document.getElementById('slot-result').classList.remove('hidden');

    // "Zur Karte" button
    const btnSave = document.getElementById('btn-save-choice');
    btnSave.classList.remove('hidden');
    btnSave.onclick = () => {
      this.closeSurpriseModal();
      this.showQuickRecommendation(winner.id);
    };

    this._playWin();
  }

  /* ── Audio ── */
  _initAudio() {
    if (!this.audioCtx) {
      try { this.audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
    }
    if (this.audioCtx?.state === 'suspended') this.audioCtx.resume();
  }

  _playTick() {
    if (!this.audioCtx) return;
    try {
      const osc  = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, this.audioCtx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.05);
      osc.connect(gain); gain.connect(this.audioCtx.destination);
      osc.start(); osc.stop(this.audioCtx.currentTime + 0.06);
    } catch {}
  }

  _playWin() {
    if (!this.audioCtx) return;
    try {
      const now = this.audioCtx.currentTime;
      [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.3]].forEach(([freq, delay]) => {
        const osc  = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0, now + delay);
        gain.gain.linearRampToValueAtTime(0.12, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.4);
        osc.connect(gain); gain.connect(this.audioCtx.destination);
        osc.start(now + delay); osc.stop(now + delay + 0.5);
      });
    } catch {}
  }
}

const app = new ShishaApp();
window.addEventListener('DOMContentLoaded', () => app.init());
window.app = app;
