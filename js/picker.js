/* ----------------------
   Interactive Color Picker Module
   ---------------------- */

function initColorPicker(getDatabase, onOpenDetail, showToast) {
  const nativeInput = document.getElementById("pickerNative");
  const hexInput = document.getElementById("pickerHex");
  const rInput = document.getElementById("pickerR");
  const gInput = document.getElementById("pickerG");
  const bInput = document.getElementById("pickerB");
  const hInput = document.getElementById("pickerH");
  const sInput = document.getElementById("pickerS");
  const lInput = document.getElementById("pickerL");
  const previewBox = document.getElementById("pickerPreviewBox");
  const previewText = document.getElementById("pickerPreviewText");
  const copyHexBtn = document.getElementById("pickerCopyHex");
  const copyRgbBtn = document.getElementById("pickerCopyRgb");
  const copyHslBtn = document.getElementById("pickerCopyHsl");
  const closestContainer = document.getElementById("closestColorResult");
  const nearbyContainer = document.getElementById("nearbyColorsList");

  let currentHex = "#7C3028";

  function renderClosest(hex) {
    const db = getDatabase();
    const matches = findClosestColors(hex, db, 5);
    if (!matches.length) {
      closestContainer.innerHTML = "<p>Basis data katalog kosong.</p>";
      nearbyContainer.innerHTML = "";
      return;
    }

    const best = matches[0];
    const item = best.item;
    const textPicked = getContrastTextColor(hex);
    const textBest = getContrastTextColor(item.hex);

    closestContainer.innerHTML = `
      <div class="closest-highlight">
        <div class="closest-swatch-compare">
          <div class="closest-swatch-pane" style="background-color: ${hex}; color: ${textPicked};">
            <span>Warna Pilihan (${hex})</span>
          </div>
          <div class="closest-swatch-pane" style="background-color: ${item.hex}; color: ${textBest};">
            <span>Katalog (${item.hex})</span>
          </div>
        </div>
        <div class="closest-details">
          <span class="delta-badge">CIELAB ΔE2000: ${best.distance.toFixed(2)}</span>
          <h3 class="card-lang-id">${escapeHtml(item.indonesia)}</h3>
          <p class="card-lang-en">${escapeHtml(item.english || "Tidak tercantum dalam sumber")}</p>
          <p class="card-lang-my">${escapeHtml(item.malaysia || "Tidak tercantum dalam sumber")}</p>
          <div class="card-codes">
            <span class="card-hex">HEX: ${item.hex}</span>
            <span>RGB: ${item.rgb}</span>
            <span>HSL: ${item.hsl}</span>
          </div>
          <div class="card-actions" style="margin-top: 0.9rem;">
            <button type="button" class="btn btn-primary btn-sm" id="closestOpenDetailBtn">Lihat Detail Lengkap</button>
            <button type="button" class="btn btn-sm" id="closestCopyHexBtn">Copy HEX</button>
          </div>
        </div>
      </div>
    `;

    const openBtn = document.getElementById("closestOpenDetailBtn");
    const copyBtn = document.getElementById("closestCopyHexBtn");
    if (openBtn) openBtn.addEventListener("click", () => onOpenDetail(item));
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        copyTextToClipboard(item.hex).then(() => showToast("HEX warna terdekat berhasil disalin"));
      });
    }

    nearbyContainer.innerHTML = "";
    matches.slice(1).forEach((m) => {
      const row = document.createElement("div");
      row.className = "nearby-item";
      row.innerHTML = `
        <span class="nearby-dot" style="background-color: ${m.item.hex};"></span>
        <div class="nearby-info">
          <div class="nearby-title">${escapeHtml(m.item.indonesia)}</div>
          <div class="nearby-sub">${m.item.hex} · ${escapeHtml(m.item.english || "-")} · ΔE ${m.distance.toFixed(2)}</div>
        </div>
      `;
      row.addEventListener("click", () => onOpenDetail(m.item));
      nearbyContainer.appendChild(row);
    });
  }

  function updateFromHex(hex, source) {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    currentHex = normalized;
    const rgb = hexToRgb(normalized);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

    if (source !== "native") nativeInput.value = normalized;
    if (source !== "hex") hexInput.value = normalized;
    if (source !== "rgb") {
      rInput.value = rgb.r;
      gInput.value = rgb.g;
      bInput.value = rgb.b;
    }
    if (source !== "hsl") {
      hInput.value = hsl.h;
      sInput.value = hsl.s;
      lInput.value = hsl.l;
    }

    const contrast = getContrastTextColor(normalized);
    previewBox.style.backgroundColor = normalized;
    previewBox.style.color = contrast;
    previewText.innerHTML = `<strong>${normalized}</strong> · ${formatRgb(rgb)} · ${formatHsl(hsl)}`;

    renderClosest(normalized);
  }

  nativeInput.addEventListener("input", (e) => updateFromHex(e.target.value, "native"));
  hexInput.addEventListener("input", (e) => {
    const val = normalizeHex(e.target.value);
    if (val) updateFromHex(val, "hex");
  });

  [rInput, gInput, bInput].forEach((input) => {
    input.addEventListener("input", () => {
      const hex = rgbToHex(rInput.value, gInput.value, bInput.value);
      updateFromHex(hex, "rgb");
    });
  });

  [hInput, sInput, lInput].forEach((input) => {
    input.addEventListener("input", () => {
      const rgb = hslToRgb(hInput.value, sInput.value, lInput.value);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      updateFromHex(hex, "hsl");
    });
  });

  copyHexBtn.addEventListener("click", () => {
    copyTextToClipboard(currentHex).then(() => showToast("HEX berhasil disalin"));
  });

  copyRgbBtn.addEventListener("click", () => {
    const rgb = hexToRgb(currentHex);
    copyTextToClipboard(formatRgb(rgb)).then(() => showToast("RGB berhasil disalin"));
  });

  copyHslBtn.addEventListener("click", () => {
    const rgb = hexToRgb(currentHex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    copyTextToClipboard(formatHsl(hsl)).then(() => showToast("HSL berhasil disalin"));
  });

  updateFromHex(currentHex, "init");

  return {
    refresh: () => renderClosest(currentHex)
  };
}
