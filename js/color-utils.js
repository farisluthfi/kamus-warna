/* ----------------------
   Color Conversion & Distance Utilities
   ---------------------- */

const SPECTRUM_ORDER = [
  "Merah",
  "Jingga",
  "Kuning",
  "Hijau",
  "Biru",
  "Nila",
  "Ungu",
  "Merah muda",
  "Oranye kecokelatan",
  "Cokelat",
  "Putih",
  "Abu-abu",
  "Hitam",
  "Lainnya"
];

const CATEGORY_SWATCHES = {
  "Merah": "#C41E3A",
  "Jingga": "#FF7F00",
  "Kuning": "#F4C430",
  "Hijau": "#2E8B57",
  "Biru": "#0047AB",
  "Nila": "#3F00FF",
  "Ungu": "#800080",
  "Merah muda": "#FF85A2",
  "Oranye kecokelatan": "#C87D32",
  "Cokelat": "#7B3F00",
  "Putih": "#F5F5F0",
  "Abu-abu": "#808080",
  "Hitam": "#1A1A1A",
  "Lainnya": "#9A9A9A"
};

function normalizeHex(hex) {
  if (!hex || typeof hex !== "string") return null;
  let cleaned = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    cleaned = cleaned.split("").map((c) => c + c).join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return "#" + cleaned.toUpperCase();
}

function hexToRgb(hex) {
  const valid = normalizeHex(hex);
  if (!valid) return null;
  const num = parseInt(valid.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(Number(v) || 0)));
  const toHex = (v) => clamp(v).toString(16).padStart(2, "0").toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rn:
        h = ((gn - bn) / delta) % 6;
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  return {
    h: h % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

function hslToRgb(h, s, l) {
  const hn = ((Number(h) % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, Number(s))) / 100;
  const ln = Math.max(0, Math.min(100, Number(l))) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hn < 60) {
    r1 = c; g1 = x; b1 = 0;
  } else if (hn < 120) {
    r1 = x; g1 = c; b1 = 0;
  } else if (hn < 180) {
    r1 = 0; g1 = c; b1 = x;
  } else if (hn < 240) {
    r1 = 0; g1 = x; b1 = c;
  } else if (hn < 300) {
    r1 = x; g1 = 0; b1 = c;
  } else {
    r1 = c; g1 = 0; b1 = x;
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255)
  };
}

function formatRgb(rgb) {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

function formatHsl(hsl) {
  return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
}

function classifyCategoryFromHsl(h, s, l) {
  if (l <= 13) return "Hitam";
  if (l >= 90 && s <= 35) return "Putih";
  if (l >= 95) return "Putih";
  if (s <= 12) {
    if (l >= 85) return "Putih";
    if (l <= 20) return "Hitam";
    return "Abu-abu";
  }
  if (h >= 340 || h < 12) {
    if (l >= 65 && s >= 25) return "Merah muda";
    if (l < 32 && s < 60) return "Cokelat";
    return "Merah";
  }
  if (h >= 12 && h < 42) {
    if (l < 42) return "Cokelat";
    if (s < 55 && l < 68) return "Cokelat";
    if (l >= 42 && l <= 62 && s >= 55 && s <= 80 && h >= 18) return "Oranye kecokelatan";
    if (l >= 75 && h < 30) return "Merah muda";
    return "Jingga";
  }
  if (h >= 42 && h < 70) {
    if (l < 38) return "Cokelat";
    return "Kuning";
  }
  if (h >= 70 && h < 168) return "Hijau";
  if (h >= 168 && h < 238) return "Biru";
  if (h >= 238 && h < 268) return "Nila";
  if (h >= 268 && h < 318) return "Ungu";
  if (h >= 318 && h < 340) {
    if (l >= 55) return "Merah muda";
    return "Ungu";
  }
  return "Lainnya";
}

function rgbToLab(r, g, b) {
  const srgbToLinear = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const rl = srgbToLinear(r);
  const gl = srgbToLinear(g);
  const bl = srgbToLinear(b);

  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750) / 1.00000;
  const z = (rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041) / 1.08883;

  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz)
  };
}

function deltaE2000(lab1, lab2) {
  const degToRad = (deg) => (deg * Math.PI) / 180;
  const radToDeg = (rad) => (rad * 180) / Math.PI;

  const L1 = lab1.L;
  const a1 = lab1.a;
  const b1 = lab1.b;
  const L2 = lab2.L;
  const a2 = lab2.a;
  const b2 = lab2.b;

  const C1 = Math.sqrt(a1 * a1 + b1 * b1);
  const C2 = Math.sqrt(a2 * a2 + b2 * b2);
  const Cbar = (C1 + C2) / 2;
  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));

  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.sqrt(a1p * a1p + b1 * b1);
  const C2p = Math.sqrt(a2p * a2p + b2 * b2);

  const hp = (b, ap) => {
    if (b === 0 && ap === 0) return 0;
    const angle = radToDeg(Math.atan2(b, ap));
    return angle >= 0 ? angle : angle + 360;
  };
  const h1p = hp(b1, a1p);
  const h2p = hp(b2, a2p);

  const dLp = L2 - L1;
  const dCp = C2p - C1p;

  let dhp = 0;
  if (C1p * C2p !== 0) {
    if (Math.abs(h2p - h1p) <= 180) {
      dhp = h2p - h1p;
    } else if (h2p - h1p > 180) {
      dhp = h2p - h1p - 360;
    } else {
      dhp = h2p - h1p + 360;
    }
  }

  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(degToRad(dhp / 2));

  const Lbarp = (L1 + L2) / 2;
  const Cbarp = (C1p + C2p) / 2;

  let hbarp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) {
      hbarp = (h1p + h2p) / 2;
    } else if (h1p + h2p < 360) {
      hbarp = (h1p + h2p + 360) / 2;
    } else {
      hbarp = (h1p + h2p - 360) / 2;
    }
  }

  const T =
    1 -
    0.17 * Math.cos(degToRad(hbarp - 30)) +
    0.24 * Math.cos(degToRad(2 * hbarp)) +
    0.32 * Math.cos(degToRad(3 * hbarp + 6)) -
    0.20 * Math.cos(degToRad(4 * hbarp - 63));

  const dTheta = 30 * Math.exp(-Math.pow((hbarp - 275) / 25, 2));
  const Cbarp7 = Math.pow(Cbarp, 7);
  const RC = 2 * Math.sqrt(Cbarp7 / (Cbarp7 + Math.pow(25, 7)));
  const LbarpMinus50Sq = Math.pow(Lbarp - 50, 2);
  const SL = 1 + (0.015 * LbarpMinus50Sq) / Math.sqrt(20 + LbarpMinus50Sq);
  const SC = 1 + 0.045 * Cbarp;
  const SH = 1 + 0.015 * Cbarp * T;
  const RT = -Math.sin(degToRad(2 * dTheta)) * RC;

  const termL = dLp / SL;
  const termC = dCp / SC;
  const termH = dHp / SH;

  return Math.sqrt(
    termL * termL +
      termC * termC +
      termH * termH +
      RT * termC * termH
  );
}

function getContrastTextColor(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return "#1C1B19";
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance > 0.58 ? "#1C1B19" : "#FAF8F4";
}

function getColorMetrics(hex) {
  const rgb = hexToRgb(hex) || { r: 0, g: 0, b: 0 };
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const lab = rgbToLab(rgb.r, rgb.g, rgb.b);
  return { rgb, hsl, lab };
}

function findClosestColors(targetHex, catalog, limit = 5) {
  const targetRgb = hexToRgb(targetHex);
  if (!targetRgb || !Array.isArray(catalog)) return [];
  const targetLab = rgbToLab(targetRgb.r, targetRgb.g, targetRgb.b);

  return catalog
    .map((item) => {
      const itemRgb = hexToRgb(item.hex);
      if (!itemRgb) return { item, distance: Infinity };
      const itemLab = rgbToLab(itemRgb.r, itemRgb.g, itemRgb.b);
      return {
        item,
        distance: deltaE2000(targetLab, itemLab)
      };
    })
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (ok) resolve();
      else reject(new Error("Salin gagal"));
    } catch (err) {
      document.body.removeChild(textarea);
      reject(err);
    }
  });
}
