/**
 * Premium Shisha-Karte - Admin Dashboard Logic
 */

class AdminDashboard {
  constructor() {
    this.isAuthenticated = false;
    this.currentEditId = null;
  }

  /**
   * Initializes the admin workspace
   */
  init() {
    this.setupEventListeners();
    this.checkSessionAuth();
  }

  /**
   * Checks if user already authenticated in this session
   */
  checkSessionAuth() {
    if (sessionStorage.getItem("admin_authenticated") === "true") {
      this.isAuthenticated = true;
      this.showWorkspace();
    }
  }

  /**
   * Configures click handlers and form submit handlers
   */
  setupEventListeners() {
    // Show/Hide Admin View triggers
    document.getElementById("btn-admin-panel-toggle").addEventListener("click", () => {
      this.toggleView("admin");
    });

    document.getElementById("btn-back-to-client").addEventListener("click", () => {
      this.toggleView("client");
    });

    // Login Pin submit
    document.getElementById("btn-submit-pin").addEventListener("click", () => {
      this.handleLogin();
    });

    document.getElementById("admin-pin").addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        this.handleLogin();
      }
    });

    // Cancel edit mode
    document.getElementById("btn-cancel-edit").addEventListener("click", () => {
      this.exitEditMode();
    });

    // Form submission
    document.getElementById("sorte-form").addEventListener("submit", (e) => {
      e.preventDefault();
      this.saveSorte();
    });

    // Admin Table search
    document.getElementById("admin-table-search").addEventListener("input", (e) => {
      this.renderTable(e.target.value.trim().toLowerCase());
    });

    // Download Config
    document.getElementById("btn-download-config").addEventListener("click", () => {
      this.exportConfig();
    });

    // Reset database
    document.getElementById("btn-reset-db").addEventListener("click", () => {
      this.resetDatabase();
    });
  }

  /**
   * Switches viewports between Customer Menu and Admin Dashboard
   */
  toggleView(view) {
    const clientView = document.getElementById("client-view");
    const adminView = document.getElementById("admin-view");

    if (view === "admin") {
      clientView.classList.remove("active");
      adminView.classList.add("active");
      
      // Focus pin if not authenticated
      if (!this.isAuthenticated) {
        document.getElementById("admin-pin").value = "";
        document.getElementById("login-error-msg").classList.add("hidden");
        document.getElementById("admin-pin").focus();
      } else {
        this.refreshDashboard();
      }
    } else {
      adminView.classList.remove("active");
      clientView.classList.add("active");
      
      // Trigger client app sync and render menu
      app.loadState();
      app.renderCategories();
      app.renderMenu();
    }
    
    // Scroll window back to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /**
   * Validates PIN code (Default PIN: 1234)
   */
  handleLogin() {
    const pinVal = document.getElementById("admin-pin").value;
    const errorMsg = document.getElementById("login-error-msg");

    // Standard PIN is 1234
    if (pinVal === "1234") {
      this.isAuthenticated = true;
      sessionStorage.setItem("admin_authenticated", "true");
      errorMsg.classList.add("hidden");
      this.showWorkspace();
    } else {
      errorMsg.classList.remove("hidden");
      document.getElementById("admin-pin").value = "";
      document.getElementById("admin-pin").focus();
    }
  }

  /**
   * Displays the workspace dashboard and populates current items
   */
  showWorkspace() {
    document.getElementById("admin-login-card").classList.add("hidden");
    document.getElementById("admin-workspace").classList.remove("hidden");
    this.refreshDashboard();
  }

  /**
   * Reloads categories, items, recalculates statistics and updates table
   */
  refreshDashboard() {
    app.loadState(); // Sync database
    this.populateCategorySelect();
    this.updateStats();
    this.renderTable();
  }

  /**
   * Populates Category drop-down selection in creation form
   */
  populateCategorySelect() {
    const select = document.getElementById("form-category");
    select.innerHTML = "";
    
    app.categories.forEach(cat => {
      const option = document.createElement("option");
      option.value = cat.id;
      option.innerText = cat.name;
      select.appendChild(option);
    });
  }

  /**
   * Recalculates header dashboard statistics cards
   */
  updateStats() {
    const total = app.shishas.length;
    const outOfStock = app.shishas.filter(s => !s.isAvailable).length;

    document.getElementById("stat-total-sorts").innerText = total;
    document.getElementById("stat-out-of-stock").innerText = outOfStock;
  }

  /**
   * Renders rows in the admin management table
   */
  renderTable(filterText = "") {
    const tbody = document.getElementById("admin-table-body");
    tbody.innerHTML = "";

    const items = app.shishas.filter(item => {
      return !filterText || 
        item.name.toLowerCase().includes(filterText) ||
        item.brand.toLowerCase().includes(filterText) ||
        item.category.toLowerCase().includes(filterText);
    });

    items.forEach(item => {
      const tr = document.createElement("tr");
      
      const categoryObj = app.categories.find(c => c.id === item.category);
      const categoryName = categoryObj ? categoryObj.name : item.category;

      const statusHtml = item.isAvailable 
        ? `<span><span class="status-indicator available"></span>Verfügbar</span>` 
        : `<span><span class="status-indicator unavailable"></span>Ausverkauft</span>`;

      tr.innerHTML = `
        <td>
          <div style="font-weight: 600;">${item.name}</div>
          <div style="font-size: 0.65rem; color: var(--text-muted);">${item.brand}</div>
        </td>
        <td>${item.price.toFixed(2)} €</td>
        <td>${categoryName}</td>
        <td>${statusHtml}</td>
        <td>
          <div class="col-actions">
            <button class="btn-table-icon btn-table-edit" title="Sorte bearbeiten" onclick="admin.enterEditMode('${item.id}')">
              ✏️
            </button>
            <button class="btn-table-icon btn-table-delete" title="Sorte löschen" onclick="admin.deleteSorte('${item.id}')">
              🗑️
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  /**
   * Enters Edit Sorte form mode
   */
  enterEditMode(id) {
    const item = app.shishas.find(s => s.id === id);
    if (!item) return;

    this.currentEditId = id;

    // Populate Fields
    document.getElementById("edit-id").value = item.id;
    document.getElementById("form-name").value = item.name;
    document.getElementById("form-brand").value = item.brand;
    document.getElementById("form-price").value = item.price;
    document.getElementById("form-category").value = item.category;
    document.getElementById("form-description").value = item.description;

    // Check tags
    const checkboxes = document.getElementsByName("form-tags");
    checkboxes.forEach(cb => {
      cb.checked = item.tags.includes(cb.value);
    });

    // Check status toggles
    document.getElementById("form-available").checked = item.isAvailable;
    document.getElementById("form-recommended").checked = item.isRecommended;
    document.getElementById("form-bestseller").checked = item.isBestseller;
    document.getElementById("form-beginner").checked = item.isBeginner;
    document.getElementById("form-extreme-ice").checked = item.isExtremeIce;
    document.getElementById("form-randomizer").checked = item.inRandomizer;

    // Adjust Headers & cancel button
    document.getElementById("form-title").innerText = `Sorte bearbeiten: ${item.name}`;
    document.getElementById("btn-cancel-edit").classList.remove("hidden");
    
    // Scroll form into view on mobile
    document.querySelector(".admin-form-panel").scrollIntoView({ behavior: "smooth" });
  }

  /**
   * Clear editing mode and resets form states
   */
  exitEditMode() {
    this.currentEditId = null;
    document.getElementById("edit-id").value = "";
    document.getElementById("sorte-form").reset();
    
    // Header & buttons
    document.getElementById("form-title").innerText = "Neue Sorte hinzufügen";
    document.getElementById("btn-cancel-edit").classList.add("hidden");
  }

  /**
   * Saves Sorte additions or edits back into database
   */
  saveSorte() {
    const idVal = document.getElementById("edit-id").value;
    const nameVal = document.getElementById("form-name").value.trim();
    const brandVal = document.getElementById("form-brand").value.trim();
    const priceVal = parseFloat(document.getElementById("form-price").value);
    const categoryVal = document.getElementById("form-category").value;
    const descVal = document.getElementById("form-description").value.trim();

    // Checked tags
    const checkedTags = [];
    const checkboxes = document.getElementsByName("form-tags");
    checkboxes.forEach(cb => {
      if (cb.checked) checkedTags.push(cb.value);
    });

    // Toggle items
    const availableVal = document.getElementById("form-available").checked;
    const recommendedVal = document.getElementById("form-recommended").checked;
    const bestsellerVal = document.getElementById("form-bestseller").checked;
    const beginnerVal = document.getElementById("form-beginner").checked;
    const extremeIceVal = document.getElementById("form-extreme-ice").checked;
    const randomizerVal = document.getElementById("form-randomizer").checked;

    const dataObj = {
      name: nameVal,
      brand: brandVal,
      price: priceVal,
      category: categoryVal,
      description: descVal,
      tags: checkedTags,
      isAvailable: availableVal,
      isRecommended: recommendedVal,
      isBestseller: bestsellerVal,
      isBeginner: beginnerVal,
      isExtremeIce: extremeIceVal,
      inRandomizer: randomizerVal
    };

    if (this.currentEditId) {
      // Edit mode: find and update
      const index = app.shishas.findIndex(s => s.id === this.currentEditId);
      if (index !== -1) {
        app.shishas[index] = { ...app.shishas[index], ...dataObj };
      }
    } else {
      // Create mode
      dataObj.id = "shisha-" + Date.now();
      app.shishas.push(dataObj);
    }

    // Save and render updates
    app.saveState();
    this.exitEditMode();
    this.refreshDashboard();
    
    // Visual indicator
    alert("Speichern erfolgreich!");
  }

  /**
   * Deletes a shisha item from the database
   */
  deleteSorte(id) {
    const item = app.shishas.find(s => s.id === id);
    if (!item) return;

    if (confirm(`Möchtest du die Sorte "${item.name}" wirklich unwiderruflich löschen?`)) {
      app.shishas = app.shishas.filter(s => s.id !== id);
      app.saveState();
      
      // If currently editing this item, cancel edit
      if (this.currentEditId === id) {
        this.exitEditMode();
      }
      
      this.refreshDashboard();
    }
  }

  /**
   * Resets database back to standard template
   */
  resetDatabase() {
    if (confirm("Möchtest du wirklich alle Änderungen verwerfen und die Shisha-Karte auf den ursprünglichen Zustand zurücksetzen?")) {
      localStorage.removeItem("shisha_data");
      localStorage.removeItem("shisha_categories");
      
      this.exitEditMode();
      this.refreshDashboard();
    }
  }

  /**
   * EXPORTS DATA.JS FILE
   * Formats the local database array into a downloadable JavaScript file.
   * Admin can drag/drop this directly into GitHub to sync all QR Code scans.
   */
  exportConfig() {
    const currentData = JSON.stringify(app.shishas, null, 2);
    const currentCategories = JSON.stringify(app.categories, null, 2);

    const fileContent = `/**
 * Premium Shisha-Karte - Standarddaten
 * Dieses File wurde automatisch durch das Admin Panel generiert.
 * Ersetze die data.js in deinem GitHub-Repository mit dieser Datei.
 */

const INITIAL_SHISHA_DATA = ${currentData};

const INITIAL_CATEGORIES = ${currentCategories};
`;

    const blob = new Blob([fileContent], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    a.click();
    
    // Clean memory
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 100);

    alert("Die Datei 'data.js' wurde heruntergeladen! Lade sie jetzt in dein GitHub-Repository hoch, um die Karte für alle Shishabar-Gäste zu aktualisieren.");
  }
}

// Instantiate globally
const admin = new AdminDashboard();
window.addEventListener("DOMContentLoaded", () => {
  admin.init();
});
window.admin = admin;
