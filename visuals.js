// Clean Local Multi-Format Deity Image Renderer (image-0 .. image-10)
const VisualRenderer = (() => {
  const SUPPORTED_EXTENSIONS = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".gif",
    ".JPG",
    ".JPEG",
    ".PNG",
    ".WEBP",
    ".GIF"
  ];

  function buildCandidatesFromBase(basePath) {
    const base = basePath || "images/image-0";
    return SUPPORTED_EXTENSIONS.map((ext) => `${base}${ext}`);
  }

  function buildCandidates(stanza) {
    return buildCandidatesFromBase(stanza && stanza.templeImageBase);
  }

  function buildImgTag(basePath, altLabel, extraClass = "") {
    const candidates = buildCandidatesFromBase(basePath);
    const firstSrc = candidates[0];
    const encodedCandidates = encodeURIComponent(JSON.stringify(candidates));
    const cls = ["deity-img", extraClass].filter(Boolean).join(" ");
    return `
      <img
        class="${cls}"
        src="${firstSrc}"
        data-candidates="${encodedCandidates}"
        data-cand-index="0"
        alt="${altLabel || "Deity Image"}"
        decoding="async"
        onerror="
          try {
            const list = JSON.parse(decodeURIComponent(this.dataset.candidates || '[]'));
            const nextIdx = (Number(this.dataset.candIndex || 0) + 1);
            if (nextIdx < list.length) {
              this.dataset.candIndex = String(nextIdx);
              this.src = list[nextIdx];
            }
          } catch (_) {}
        "
      />
    `;
  }

  function render(container, stanza) {
    if (!container || !stanza) return;
    const altLabel = stanza.templeName || "Deity Image";
    container.innerHTML = `
      <figure class="deity-figure">
        <div class="deity-frame">
          ${buildImgTag(stanza.templeImageBase, altLabel)}
        </div>
      </figure>
    `;
  }

  function renderIntroGallery(container, bases = ["images/image-1", "images/image-2"]) {
    if (!container) return;
    container.innerHTML = bases
      .map(
        (base, i) => `
        <div class="intro-img-card">
          ${buildImgTag(base, `Abirami Ambal ${i + 1}`, "intro-deity-img")}
        </div>
      `
      )
      .join("");
  }

  return { render, renderIntroGallery, buildImgTag };
})();
