/* ----------------------
   Search, Filter & Sorting Logic
   ---------------------- */

function filterAndSortColors(database, options) {
  const query = (options.query || "").trim().toLowerCase();
  const language = options.language || "all";
  const category = options.category || "Semua";
  const sortBy = options.sortBy || "az";

  let filtered = database.filter((entry) => {
    if (category !== "Semua" && entry.category !== category) {
      return false;
    }
    if (!query) return true;

    const idText = (entry.indonesia || "").toLowerCase();
    const enText = (entry.english || "").toLowerCase();
    const myText = (entry.malaysia || "").toLowerCase();
    const hexText = (entry.hex || "").toLowerCase();
    const catText = (entry.category || "").toLowerCase();

    if (language === "id") {
      return idText.includes(query) || hexText.includes(query) || catText.includes(query);
    }
    if (language === "en") {
      return enText.includes(query) || hexText.includes(query) || catText.includes(query);
    }
    if (language === "my") {
      return myText.includes(query) || hexText.includes(query) || catText.includes(query);
    }
    return (
      idText.includes(query) ||
      enText.includes(query) ||
      myText.includes(query) ||
      hexText.includes(query) ||
      catText.includes(query)
    );
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === "az") {
      return a.indonesia.localeCompare(b.indonesia, "id");
    }
    if (sortBy === "za") {
      return b.indonesia.localeCompare(a.indonesia, "id");
    }
    if (sortBy === "spectrum") {
      const idxA = SPECTRUM_ORDER.indexOf(a.category);
      const idxB = SPECTRUM_ORDER.indexOf(b.category);
      if (idxA !== idxB) return idxA - idxB;
      const mA = getColorMetrics(a.hex).hsl;
      const mB = getColorMetrics(b.hex).hsl;
      if (mA.h !== mB.h) return mA.h - mB.h;
      return mB.l - mA.l;
    }
    if (sortBy === "hue") {
      const mA = getColorMetrics(a.hex).hsl;
      const mB = getColorMetrics(b.hex).hsl;
      if (mA.h !== mB.h) return mA.h - mB.h;
      return mB.s - mA.s;
    }
    if (sortBy === "lightness") {
      const mA = getColorMetrics(a.hex).hsl;
      const mB = getColorMetrics(b.hex).hsl;
      return mB.l - mA.l;
    }
    return 0;
  });

  return sorted;
}
