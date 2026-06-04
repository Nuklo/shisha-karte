/**
 * Premium Shisha-Karte - App Logic (Client View)
 */

class ShishaApp {
  constructor() {
    this.shishas = [];
    this.categories = [];
    this.activeCategory = "standard";
    this.activeTag = "all";
    this.searchQuery = "";
    this.audioCtx = null;

    // Slot machine state
    this.isSpinning = false;
    this.spinInterval = null;
  }

  /**
   * Initializes the application
   */
  init() {
    this.loadState();
    this.setupEventListeners();
    this.renderCategories();
    
    // Set first category active by default (or the first available category)
    if (this.categories.length > 0) {
      this.setCategory(this.categories[0].id);
    } else {
      this.renderMenu();
    }
  }

  /**
   * Loads state from localStorage or falls back to data.js constants
   */
  loadState() {
    const storedShishas = localStorage.getItem("shisha_data");
    const storedCategories = localStorage.getItem("shisha_categories");

    if (storedShishas) {
      this.shishas = JSON.parse(storedShishas);
    } else {
      this.shishas = [...INITIAL_SHISHA_DATA];
      localStorage.setItem("shisha_data", JSON.stringify(this.shishas));
    }

    if (storedCategories) {
      this.categories = JSON.parse(storedCategories);
    } else {
      this.categories = [...INITIAL_CATEGORIES];
      localStorage.setItem("shisha_categories", JSON.stringify(this.categories));
    }
  }

  /**
   * Saves current state to localStorage
   */
  saveState() {
    localStorage.setItem("shisha_data", JSON.stringify(this.shishas));
  }

  /**
   * Sets up event listeners for search, tags, reset, modal buttons
   */
  setupEventListeners() {
    // Search inputs
    const searchInput = document.getElementById("menu-search");
    const searchClear = document.getElementById("search-clear");
    
    searchInput.addEventListener("input", (e) => {
      this.searchQuery = e.target.value.trim().toLowerCase();
      if (this.searchQuery) {
        searchClear.classList.remove("hidden");
      } else {
        searchClear.classList.add("hidden");
      }
      this.renderMenu();
    });

    searchClear.addEventListener("click", () => {
      searchInput.value = "";
      this.searchQuery = "";
      searchClear.classList.add("hidden");
      this.renderMenu();
      searchInput.focus();
    });

    // Tag pills
    const tagPills = document.querySelectorAll(".tag-pill");
    tagPills.forEach(pill => {
      pill.addEventListener("click", () => {
        tagPills.forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
        this.activeTag = pill.getAttribute("data-tag");
        this.renderMenu();
      });
    });

    // Reset filters button
    document.getElementById("btn-reset-filters").addEventListener("click", () => {
      searchInput.value = "";
      this.searchQuery = "";
      searchClear.classList.add("hidden");

      tagPills.forEach(p => p.classList.remove("active"));
      document.querySelector('.tag-pill[data-tag="all"]').classList.add("active");
      this.activeTag = "all";

      this.renderMenu();
    });

    // Surprise trigger
    document.getElementById("btn-surprise-trigger").addEventListener("click", () => {
      this.openSurpriseModal();
    });

    // Modal Close
    document.querySelector(".modal-close").addEventListener("click", () => {
      this.closeSurpriseModal();
    });

    document.getElementById("surprise-modal").addEventListener("click", (e) => {
      if (e.target.id === "surprise-modal") {
        this.closeSurpriseModal();
      }
    });

    // Spin Button
    document.getElementById("btn-spin").addEventListener("click", () => {
      this.spinSlotMachine();
    });

    // Save choice button (just a feedback trigger)
    document.getElementById("btn-save-choice").addEventListener("click", () => {
      this.closeSurpriseModal();
    });
  }

  /**
   * Populates category tabs in the navigation bar
   */
  renderCategories() {
    const tabsContainer = document.getElementById("category-tabs");
    tabsContainer.innerHTML = "";

    this.categories.forEach(cat => {
      const button = document.createElement("button");
      button.className = `category-tab ${this.activeCategory === cat.id ? "active" : ""}`;
      button.innerText = cat.name;
      button.setAttribute("data-id", cat.id);
      button.addEventListener("click", () => this.setCategory(cat.id));
      tabsContainer.appendChild(button);
    });
  }

  /**
   * Sets active category and updates UI tabs
   */
  setCategory(catId) {
    this.activeCategory = catId;
    
    // Update Tab UI active class
    const tabs = document.querySelectorAll(".category-tab");
    tabs.forEach(tab => {
      if (tab.getAttribute("data-id") === catId) {
        tab.classList.add("active");
      } else {
        tab.classList.remove("active");
      }
    });

    // Set heading name
    const categoryObj = this.categories.find(c => c.id === catId);
    document.getElementById("current-category-name").innerText = categoryObj ? categoryObj.name : "Karte";

    // Update Dynamic Extras Banner
    const extrasBanner = document.getElementById("category-extras-banner");
    if (categoryObj && categoryObj.extras) {
      extrasBanner.innerHTML = `<span class="extras-label">Extras:</span> ${categoryObj.extras}`;
      extrasBanner.classList.remove("hidden");
    } else {
      extrasBanner.innerHTML = "";
      extrasBanner.classList.add("hidden");
    }

    this.renderMenu();
  }

  /**
   * Filters and renders Shisha Cards based on search, category and tag selection
   */
  renderMenu() {
    const grid = document.getElementById("shisha-grid");
    const noResults = document.getElementById("no-results");
    grid.innerHTML = "";

    // Filter Logic
    const filtered = this.shishas.filter(item => {
      // 1. Category check
      const matchesCategory = item.category === this.activeCategory;

      // 2. Tag check
      const matchesTag = this.activeTag === "all" || item.tags.includes(this.activeTag);

      // 3. Search query check (Search name, brand, description, tags)
      const query = this.searchQuery;
      const matchesSearch = !query || 
        item.name.toLowerCase().includes(query) || 
        item.brand.toLowerCase().includes(query) || 
        item.description.toLowerCase().includes(query) ||
        item.tags.some(t => t.toLowerCase().includes(query));

      return matchesCategory && matchesTag && matchesSearch;
    });

    // Update counter
    document.getElementById("filtered-count").innerText = `${filtered.length} Sorte${filtered.length === 1 ? "" : "n"}`;

    if (filtered.length === 0) {
      grid.classList.add("hidden");
      noResults.classList.remove("hidden");
      return;
    }

    grid.classList.remove("hidden");
    noResults.classList.add("hidden");

    // Build Cards
    filtered.forEach(item => {
      const card = document.createElement("div");
      card.className = `glass-card shisha-card ${item.isRecommended ? "recommended" : ""} ${!item.isAvailable ? "out-of-stock" : ""}`;
      
      // Build tags HTML
      let tagsHtml = "";
      item.tags.forEach(t => {
        tagsHtml += `<span class="tag-badge ${t}">${t}</span>`;
      });

      // Status badges
      let statusBadgesHtml = "";
      if (!item.isAvailable) {
        statusBadgesHtml += `<span class="status-badge badge-out-of-stock">Ausverkauft</span>`;
      } else {
        if (item.isBestseller) {
          statusBadgesHtml += `<span class="status-badge badge-bestseller">Bestseller</span>`;
        }
        if (item.isRecommended) {
          statusBadgesHtml += `<span class="status-badge badge-recommend">Empfehlung</span>`;
        }
      }

      card.innerHTML = `
        <div class="card-left">
          <div class="card-title-row">
            <h3 class="card-title">${item.name}</h3>
            ${statusBadgesHtml}
          </div>
          <span class="card-brand">${item.brand}</span>
          <div class="card-tags">
            ${tagsHtml}
          </div>
        </div>
        <div class="card-right">
          <p class="card-description">${item.description}</p>
          <div class="card-price-container">
            <span class="card-price">${item.price.toFixed(2).replace(".", ",")} €</span>
          </div>
        </div>
      `;

      grid.appendChild(card);
    });
  }

  /**
   * Helper to jump to a specific signature recommendation
   */
  showQuickRecommendation(id) {
    const item = this.shishas.find(s => s.id === id);
    if (!item) return;

    // Switch to that item's category
    this.setCategory(item.category);
    
    // Clear search and filters
    const searchInput = document.getElementById("menu-search");
    const searchClear = document.getElementById("search-clear");
    searchInput.value = "";
    this.searchQuery = "";
    searchClear.classList.add("hidden");

    const tagPills = document.querySelectorAll(".tag-pill");
    tagPills.forEach(p => p.classList.remove("active"));
    document.querySelector('.tag-pill[data-tag="all"]').classList.add("active");
    this.activeTag = "all";

    this.renderMenu();

    // Scroll to section
    setTimeout(() => {
      // Find card element containing the name
      const cards = document.querySelectorAll(".shisha-card");
      let foundCard = null;
      cards.forEach(c => {
        const title = c.querySelector(".card-title").textContent;
        if (title.trim() === item.name.trim()) {
          foundCard = c;
        }
      });

      if (foundCard) {
        foundCard.scrollIntoView({ behavior: "smooth", block: "center" });
        foundCard.style.outline = "2px solid var(--accent-gold)";
        foundCard.style.boxShadow = "0 0 25px var(--accent-gold-glow)";
        
        setTimeout(() => {
          foundCard.style.outline = "none";
          foundCard.style.boxShadow = "";
        }, 2000);
      }
    }, 100);
  }

  /* ==========================================================================
     INTERACTIVE SURPRISE MODAL / SLOT MACHINE
     ========================================================================== */

  /**
   * Initializes Web Audio Context on demand
   */
  initAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  /**
   * Synthesizes a high-end ticking sound effect
   */
  playTickSound() {
    try {
      this.initAudio();
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, this.audioCtx.currentTime); // A5 note
      osc.frequency.exponentialRampToValueAtTime(110, this.audioCtx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      
      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.06);
    } catch (e) {
      console.warn("Audio Context failed:", e);
    }
  }

  /**
   * Synthesizes a win chime sound effect
   */
  playWinSound() {
    try {
      this.initAudio();
      const now = this.audioCtx.currentTime;
      
      const playTone = (freq, delay, duration) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.0, now + delay);
        gain.gain.linearRampToValueAtTime(0.15, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + duration + 0.05);
      };

      // Play C-major-like rising arpeggio
      playTone(523.25, 0.0, 0.3); // C5
      playTone(659.25, 0.1, 0.3); // E5
      playTone(783.99, 0.2, 0.3); // G5
      playTone(1046.50, 0.3, 0.6); // C6
    } catch (e) {
      console.warn("Win sound failed:", e);
    }
  }

  openSurpriseModal() {
    // Check if there are candidate items
    const candidates = this.shishas.filter(s => s.inRandomizer && s.isAvailable);
    if (candidates.length === 0) {
      alert("Es stehen keine verfügbaren Sorten für den Zufallsgenerator bereit.");
      return;
    }

    const modal = document.getElementById("surprise-modal");
    modal.classList.remove("hidden");

    // Reset components
    document.getElementById("slot-result").classList.add("hidden");
    document.getElementById("btn-save-choice").classList.add("hidden");
    document.getElementById("btn-spin").classList.remove("hidden");
    
    // Set up Reel
    const reel = document.getElementById("slot-reel");
    reel.style.transition = "none";
    reel.style.transform = "translateY(0)";
    reel.innerHTML = "";

    // Build initial list of items in the reel (e.g. 5 default items placeholder)
    for (let i = 0; i < 5; i++) {
      const item = candidates[i % candidates.length];
      const row = this.createSlotItemElement(item);
      if (i === 0) row.classList.add("active");
      reel.appendChild(row);
    }
  }

  closeSurpriseModal() {
    if (this.isSpinning) return; // Prevent closing mid-spin
    const modal = document.getElementById("surprise-modal");
    modal.classList.add("hidden");
  }

  createSlotItemElement(item) {
    const el = document.createElement("div");
    el.className = "slot-item";
    el.innerHTML = `
      <div class="slot-item-name">${item.name}</div>
      <div class="slot-item-brand">${item.brand}</div>
    `;
    return el;
  }

  spinSlotMachine() {
    if (this.isSpinning) return;
    this.isSpinning = true;

    // Trigger Audio authorization
    this.initAudio();

    // UI state updates
    document.getElementById("btn-spin").disabled = true;
    document.getElementById("slot-result").classList.add("hidden");
    document.getElementById("btn-save-choice").classList.add("hidden");

    const candidates = this.shishas.filter(s => s.inRandomizer && s.isAvailable);
    const reel = document.getElementById("slot-reel");
    
    // Prepare extended reel list (e.g., 40 items total to make a long scroll)
    reel.innerHTML = "";
    reel.style.transition = "none";
    reel.style.transform = "translateY(0)";

    const totalSpinItems = 35;
    const finalReelItems = [];

    for (let i = 0; i < totalSpinItems; i++) {
      const index = i % candidates.length;
      finalReelItems.push(candidates[index]);
    }

    // Determine winning item randomly
    const winnerIndex = Math.floor(Math.random() * candidates.length);
    // Put winner at position index = totalSpinItems - 3 (centered viewport)
    const winningPositionIndex = totalSpinItems - 3;
    finalReelItems[winningPositionIndex] = candidates[winnerIndex];

    // Populate reel strip elements
    finalReelItems.forEach((item, idx) => {
      const row = this.createSlotItemElement(item);
      reel.appendChild(row);
    });

    // Force DOM Layout reflow
    reel.offsetHeight;

    // Trigger tick sounds dynamically during scrolling.
    // Calculate scroll velocity ticking sound intervals. We simulate ticks based on cubic-bezier math.
    const duration = 4000; // 4 seconds total
    let currentOffset = 0;
    const tickPositions = [];
    
    // Fill tick times (decelerating)
    for (let i = 1; i <= winningPositionIndex; i++) {
      // Normalizing index 0 to 1
      const progress = i / winningPositionIndex;
      // Ease out cubic approximation
      const time = duration * (1 - Math.pow(1 - progress, 2.5));
      tickPositions.push(time);
    }

    // Schedule audio ticks
    tickPositions.forEach(delay => {
      setTimeout(() => {
        if (this.isSpinning) {
          this.playTickSound();
          
          // Dynamically adjust active scaling class for the item currently centered
          // Height is 120px, so current item is around floor(translateY / 120)
        }
      }, delay);
    });

    // Start CSS scrolling animation
    // Center alignment is when the winner item is exactly positioned.
    // translateY = -winningPositionIndex * 120 px
    const targetY = -winningPositionIndex * 120;
    
    reel.style.transition = `transform ${duration}ms cubic-bezier(0.15, 0.9, 0.25, 1)`;
    reel.style.transform = `translateY(${targetY}px)`;

    // Keep active styling updated
    let lastActiveIdx = -1;
    const checkActiveInterval = setInterval(() => {
      // Calculate current item based on matrix transform
      const style = window.getComputedStyle(reel);
      const matrix = new WebKitCSSMatrix(style.transform);
      const currentY = Math.abs(matrix.m42);
      const currentActiveIdx = Math.round(currentY / 120);
      
      if (currentActiveIdx !== lastActiveIdx && currentActiveIdx >= 0 && currentActiveIdx < totalSpinItems) {
        lastActiveIdx = currentActiveIdx;
        const items = reel.querySelectorAll(".slot-item");
        items.forEach((item, idx) => {
          if (idx === currentActiveIdx) {
            item.classList.add("active");
          } else {
            item.classList.remove("active");
          }
        });
      }
    }, 50);

    // Stop and display results
    setTimeout(() => {
      clearInterval(checkActiveInterval);
      this.isSpinning = false;
      document.getElementById("btn-spin").disabled = false;
      document.getElementById("btn-spin").classList.add("hidden");

      // Highlight winning item in reel exactly
      const items = reel.querySelectorAll(".slot-item");
      items.forEach((item, idx) => {
        if (idx === winningPositionIndex) {
          item.classList.add("active");
        } else {
          item.classList.remove("active");
        }
      });

      // Play chime audio
      this.playWinSound();

      // Show result card
      const winner = candidates[winnerIndex];
      this.displayWinnerResult(winner);
      
    }, duration);
  }

  displayWinnerResult(winner) {
    document.getElementById("result-name").innerText = winner.name;
    document.getElementById("result-brand").innerText = winner.brand;
    document.getElementById("result-desc").innerText = winner.description;
    document.getElementById("result-price").innerText = `${winner.price.toFixed(2).replace(".", ",")} €`;

    // Render tags
    const tagsDiv = document.getElementById("result-tags");
    tagsDiv.innerHTML = "";
    winner.tags.forEach(t => {
      tagsDiv.innerHTML += `<span class="tag-badge ${t}">${t}</span>`;
    });

    const resultPanel = document.getElementById("slot-result");
    resultPanel.classList.remove("hidden");

    // Display "Auswählen" action button
    const btnSave = document.getElementById("btn-save-choice");
    btnSave.classList.remove("hidden");
    
    // Add event so selecting a shisha updates client UI focus
    btnSave.onclick = () => {
      this.closeSurpriseModal();
      this.showQuickRecommendation(winner.id);
    };
  }
}

// Instantiate globally
const app = new ShishaApp();
window.addEventListener("DOMContentLoaded", () => {
  app.init();
});
window.app = app;
