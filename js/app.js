/* ----------------------
   Main Application Controller
   ---------------------- */

const STORAGE_THEME_KEY = "kamus_warna_theme";
const STORAGE_CUSTOM_DB_KEY = "kamus_warna_custom_db";

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  let activeDatabase = loadInitialDatabase();
  const state = {
    query: "",
    language: "all",
    category: "Semua",
    sortBy: "az",
    activeTab: "katalog"
  };

  const catalogGrid = document.getElementById("catalogGrid");
  const resultCount = document.getElementById("resultCount");
  const searchInput = document.getElementById("searchInput");
  const languageFilter = document.getElementById("languageFilter");
  const sortSelect = document.getElementById("sortSelect");
  const categoryPills = document.getElementById("categoryPills");
  const themeToggle = document.getElementById("themeToggle");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const exportJsonBtn = document.getElementById("exportJsonBtn");
  const exportCsvBtn = document.getElementById("exportCsvBtn");
  const importJsonInput = document.getElementById("importJsonInput");
  const resetDbBtn = document.getElementById("resetDbBtn");
  const modalBackdrop = document.getElementById("colorModal");
  const modalDialog = document.getElementById("colorModalDialog");
  const toastContainer = document.getElementById("toastContainer");

  function loadInitialDatabase() {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_DB_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const check = validateImportedDatabase(parsed);
        if (check.valid) return check.data;
      }
    } catch (err) {
      localStorage.removeItem(STORAGE_CUSTOM_DB_KEY);
    }
    return [...COLOR_DATABASE_SOURCE];
  }

  function showToast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 2400);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.textContent = theme === "dark" ? "Mode Terang" : "Mode Gelap";
    themeToggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    localStorage.setItem(STORAGE_THEME_KEY, theme);
  }

  const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || "light";
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  menuToggle.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `tab-${tabName}`);
    });
    document.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabName);
    });
    mobileNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
  });

  function renderStatistics() {
    const total = activeDatabase.length;
    const idCount = activeDatabase.filter((x) => Boolean(x.indonesia)).length;
    const enCount = activeDatabase.filter((x) => Boolean(x.english)).length;
    const myCount = activeDatabase.filter((x) => Boolean(x.malaysia)).length;
    const categories = new Set(activeDatabase.map((x) => x.category)).size;

    document.getElementById("statTotal").textContent = total;
    document.getElementById("statId").textContent = idCount;
    document.getElementById("statEn").textContent = enCount;
    document.getElementById("statMy").textContent = myCount;
    document.getElementById("statCategories").textContent = categories;

    const isCustom = Boolean(localStorage.getItem(STORAGE_CUSTOM_DB_KEY));
    resetDbBtn.style.display = isCustom ? "inline-flex" : "none";
  }

  function renderCategoryPills() {
    const counts = { Semua: activeDatabase.length };
    SPECTRUM_ORDER.forEach((cat) => {
      counts[cat] = activeDatabase.filter((x) => x.category === cat).length;
    });

    const categoriesToRender = ["Semua", ...SPECTRUM_ORDER];
    categoryPills.innerHTML = "";

    categoriesToRender.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `category-pill${state.category === cat ? " active" : ""}`;
      const dot =
        cat !== "Semua"
          ? `<span class="pill-dot" style="background-color: ${CATEGORY_SWATCHES[cat] || "#999"};"></span>`
          : "";
      btn.innerHTML = `${dot}<span>${cat} (${counts[cat] || 0})</span>`;
      btn.addEventListener("click", () => {
        state.category = cat;
        renderCategoryPills();
        renderCatalog();
      });
      categoryPills.appendChild(btn);
    });
  }

  function renderCatalog() {
    const list = filterAndSortColors(activeDatabase, state);
    resultCount.textContent = `Menampilkan ${list.length} dari ${activeDatabase.length} istilah warna`;

    if (list.length === 0) {
      catalogGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>Tidak ada istilah warna yang cocok dengan pencarian Anda.</h3>
          <p>Coba ubah kata kunci, filter bahasa, atau kategori warna yang dipilih.</p>
        </div>
      `;
      return;
    }

    const fragment = document.createDocumentFragment();
    list.forEach((item) => {
      const card = document.createElement("article");
      card.className = "color-card";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Detail warna ${item.indonesia}`);

      const contrastColor = getContrastTextColor(item.hex);
      const badgeBg =
        contrastColor === "#1C1B19"
          ? "rgba(255, 255, 255, 0.72)"
          : "rgba(20, 20, 20, 0.56)";
      const rgbShort = item.rgb.replace(/^rgb\(/, "RGB: ").replace(/\)$/, "");

      card.innerHTML = `
        <div class="card-swatch" style="background-color: ${item.hex};">
          <span class="card-badge" style="color: ${contrastColor}; background-color: ${badgeBg};">${escapeHtml(item.category)}</span>
        </div>
        <div class="card-body">
          <h3 class="card-lang-id">${escapeHtml(item.indonesia)}</h3>
          <p class="card-lang-en">${escapeHtml(item.english || "—")}</p>
          <p class="card-lang-my">${escapeHtml(item.malaysia || "—")}</p>
          <div class="card-codes">
            <span class="card-hex">${item.hex}</span>
            <span>${rgbShort}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-sm" data-copy="hex">Copy HEX</button>
            <button type="button" class="btn btn-sm" data-copy="rgb">Copy RGB</button>
          </div>
        </div>
      `;

      card.querySelector('[data-copy="hex"]').addEventListener("click", (e) => {
        e.stopPropagation();
        copyTextToClipboard(item.hex).then(() => showToast(`HEX ${item.hex} berhasil disalin`));
      });

      card.querySelector('[data-copy="rgb"]').addEventListener("click", (e) => {
        e.stopPropagation();
        copyTextToClipboard(item.rgb).then(() => showToast("RGB berhasil disalin"));
      });

      card.addEventListener("click", () => openColorModal(item));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openColorModal(item);
        }
      });

      fragment.appendChild(card);
    });

    catalogGrid.innerHTML = "";
    catalogGrid.appendChild(fragment);
  }

  function openColorModal(item) {
    const statusLabel = item.verificationStatus || (item.verified ? "Terverifikasi" : "Perlu verifikasi");
    const pageInfo = item.sourcePage
      ? `Halaman ${item.sourcePage} (PDF hal. ${item.pdfPage || "-"})`
      : "Tidak diketahui";
    const notesBlock = item.notes
      ? `<div class="modal-notes"><strong>Catatan Sumber & Pemetaan:</strong> ${escapeHtml(item.notes)}</div>`
      : `<div class="modal-notes"><strong>Catatan Digitalisasi:</strong> Istilah dan padanan bahasa berasal dari dokumen asli Daftar Istilah Warna (1984). Nilai HEX, RGB, dan HSL merupakan hasil pemetaan digital untuk representasi visual.</div>`;

    modalDialog.innerHTML = `
      <div class="modal-swatch" style="background-color: ${item.hex};">
        <button type="button" class="modal-close" id="modalCloseBtn" aria-label="Tutup">&times;</button>
      </div>
      <div class="modal-content">
        <h2 class="modal-title">${escapeHtml(item.indonesia)}</h2>
        <p class="modal-lang-en">Inggris: ${escapeHtml(item.english || "Tidak tercantum dalam sumber")}</p>
        <p class="modal-lang-my">Malaysia: ${escapeHtml(item.malaysia || "Tidak tercantum dalam sumber")}</p>

        <div class="code-rows">
          <div class="code-row">
            <span class="code-row-label">HEX</span>
            <span class="code-row-val">${item.hex}</span>
            <button type="button" class="btn btn-sm" id="modalCopyHex">Salin</button>
          </div>
          <div class="code-row">
            <span class="code-row-label">RGB</span>
            <span class="code-row-val">${item.rgb}</span>
            <button type="button" class="btn btn-sm" id="modalCopyRgb">Salin</button>
          </div>
          <div class="code-row">
            <span class="code-row-label">HSL</span>
            <span class="code-row-val">${item.hsl}</span>
            <button type="button" class="btn btn-sm" id="modalCopyHsl">Salin</button>
          </div>
        </div>

        <div class="detail-meta-grid">
          <div class="detail-meta-item">
            <span>Kategori Warna</span>
            <strong>${escapeHtml(item.category)}</strong>
          </div>
          <div class="detail-meta-item">
            <span>Halaman Sumber</span>
            <strong>${escapeHtml(pageInfo)}</strong>
          </div>
          <div class="detail-meta-item">
            <span>Status Verifikasi</span>
            <strong>${escapeHtml(statusLabel)}</strong>
          </div>
          <div class="detail-meta-item">
            <span>ID Entri</span>
            <strong>${escapeHtml(item.id)}</strong>
          </div>
        </div>

        ${notesBlock}

        <div class="modal-footer-actions">
          <button type="button" class="btn btn-primary" id="modalCopyAll">Salin Semua Informasi Warna</button>
          <button type="button" class="btn" id="modalDismissBtn">Tutup</button>
        </div>
      </div>
    `;

    modalBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";

    document.getElementById("modalCloseBtn").addEventListener("click", closeColorModal);
    document.getElementById("modalDismissBtn").addEventListener("click", closeColorModal);
    document.getElementById("modalCopyHex").addEventListener("click", () => {
      copyTextToClipboard(item.hex).then(() => showToast("HEX berhasil disalin"));
    });
    document.getElementById("modalCopyRgb").addEventListener("click", () => {
      copyTextToClipboard(item.rgb).then(() => showToast("RGB berhasil disalin"));
    });
    document.getElementById("modalCopyHsl").addEventListener("click", () => {
      copyTextToClipboard(item.hsl).then(() => showToast("HSL berhasil disalin"));
    });
    document.getElementById("modalCopyAll").addEventListener("click", () => {
      const fullText = [
        `Bahasa Indonesia: ${item.indonesia}`,
        `Bahasa Inggris: ${item.english || "-"}`,
        `Bahasa Malaysia: ${item.malaysia || "-"}`,
        `HEX: ${item.hex}`,
        `RGB: ${item.rgb}`,
        `HSL: ${item.hsl}`,
        `Kategori: ${item.category}`,
        `Sumber: Daftar Istilah Warna (1984), halaman ${item.sourcePage || "-"}`
      ].join("\n");
      copyTextToClipboard(fullText).then(() => showToast("Seluruh informasi warna berhasil disalin"));
    });
  }

  function closeColorModal() {
    modalBackdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeColorModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop.classList.contains("open")) {
      closeColorModal();
    }
  });

  searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    renderCatalog();
  });

  languageFilter.addEventListener("change", (e) => {
    state.language = e.target.value;
    renderCatalog();
  });

  sortSelect.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderCatalog();
  });

  const pickerController = initColorPicker(
    () => activeDatabase,
    openColorModal,
    showToast
  );

  exportJsonBtn.addEventListener("click", () => {
    exportDatabaseToJson(activeDatabase);
    showToast("Basis data JSON berhasil diunduh");
  });

  exportCsvBtn.addEventListener("click", () => {
    exportDatabaseToCsv(activeDatabase);
    showToast("Basis data CSV berhasil diunduh");
  });

  importJsonInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const validation = validateImportedDatabase(parsed);
        if (!validation.valid) {
          showToast(`Import gagal: ${validation.error}`);
          return;
        }
        const confirmed = window.confirm(
          `File valid berisi ${validation.data.length} entri warna. Ganti basis data yang sedang aktif?`
        );
        if (!confirmed) return;
        activeDatabase = validation.data;
        localStorage.setItem(STORAGE_CUSTOM_DB_KEY, JSON.stringify(activeDatabase));
        state.category = "Semua";
        renderStatistics();
        renderCategoryPills();
        renderCatalog();
        pickerController.refresh();
        showToast(`${activeDatabase.length} entri warna berhasil dimuat`);
      } catch (err) {
        showToast("File JSON tidak valid atau rusak");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  resetDbBtn.addEventListener("click", () => {
    const confirmed = window.confirm("Kembalikan katalog ke basis data asli Daftar Istilah Warna (1984)?");
    if (!confirmed) return;
    localStorage.removeItem(STORAGE_CUSTOM_DB_KEY);
    activeDatabase = [...COLOR_DATABASE_SOURCE];
    state.category = "Semua";
    renderStatistics();
    renderCategoryPills();
    renderCatalog();
    pickerController.refresh();
    showToast("Basis data asli 1984 berhasil dipulihkan");
  });

  renderStatistics();
  renderCategoryPills();
  renderCatalog();
});
