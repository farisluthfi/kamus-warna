/* ----------------------
   Export & Import Data Module
   ---------------------- */

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportDatabaseToJson(database) {
  const payload = {
    source: {
      title: "Daftar Istilah Warna",
      year: 1984,
      publisher: "Pusat Pembinaan dan Pengembangan Bahasa, Jakarta",
      exportedAt: new Date().toISOString(),
      totalEntries: database.length
    },
    entries: database
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8"
  });
  triggerDownload(blob, "kamus-istilah-warna-1984.json");
}

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportDatabaseToCsv(database) {
  const headers = [
    "Indonesia",
    "English",
    "Malaysia",
    "HEX",
    "RGB",
    "HSL",
    "Category",
    "Source Page",
    "Verification Status"
  ];
  const rows = database.map((item) => [
    item.indonesia,
    item.english || "",
    item.malaysia || "",
    item.hex,
    item.rgb,
    item.hsl,
    item.category,
    item.sourcePage ?? "",
    item.verificationStatus || (item.verified ? "Terverifikasi" : "Perlu verifikasi")
  ]);

  const csvLines = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csvLines], {
    type: "text/csv;charset=utf-8"
  });
  triggerDownload(blob, "kamus-istilah-warna-1984.csv");
}

function validateImportedDatabase(parsed) {
  const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.entries) ? parsed.entries : null;
  if (!list || list.length === 0) {
    return { valid: false, error: "Format JSON harus berupa array entri atau objek dengan properti 'entries' yang tidak kosong." };
  }

  const normalized = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== "object" || typeof item.indonesia !== "string" || !item.indonesia.trim()) {
      return { valid: false, error: `Entri ke-${i + 1} tidak memiliki nama warna bahasa Indonesia yang valid.` };
    }
    const validHex = normalizeHex(item.hex);
    if (!validHex) {
      return { valid: false, error: `Entri '${item.indonesia}' memiliki kode HEX tidak valid.` };
    }
    const rgb = hexToRgb(validHex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const cat = SPECTRUM_ORDER.includes(item.category)
      ? item.category
      : classifyCategoryFromHsl(hsl.h, hsl.s, hsl.l);

    normalized.push({
      id: item.id || `warna-${String(i + 1).padStart(3, "0")}`,
      indonesia: item.indonesia.trim(),
      english: item.english ? String(item.english).trim() : null,
      malaysia: item.malaysia ? String(item.malaysia).trim() : null,
      hex: validHex,
      rgb: formatRgb(rgb),
      hsl: formatHsl(hsl),
      category: cat,
      sourcePage: item.sourcePage ?? null,
      pdfPage: item.pdfPage ?? null,
      verified: typeof item.verified === "boolean" ? item.verified : true,
      verificationStatus: item.verificationStatus || (item.verified === false ? "Perlu verifikasi" : "Terverifikasi"),
      notes: item.notes ? String(item.notes) : ""
    });
  }

  return { valid: true, data: normalized };
}
