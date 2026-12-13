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

  function buildCandidates(stanza) {
    const base = stanza.templeImageBase || "images/image-0";
    return SUPPORTED_EXTENSIONS.map((ext) => `${base}${ext}`);
  }

  function render(container, stanza) {
    if (!container || !stanza) return;

    const altLabel = stanza.templeName || "Deity Image";
    const candidates = buildCandidates(stanza);
    const firstSrc = candidates[0];
    const encodedCandidates = encodeURIComponent(JSON.stringify(candidates));

    container.innerHTML = `
      <figure class="deity-figure">
        <div class="deity-frame">
          <img
            class="deity-img"
            src="${firstSrc}"
            data-candidates="${encodedCandidates}"
            data-cand-index="0"
            alt="${altLabel}"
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
        </div>
      </figure>
    `;
  }

  return { render };
})();
