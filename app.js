// Main Application Controller for Abirami Anthathi Visual Explorer
(() => {
  let showingIntro = true;
  let currentIndex = 0;
  const pausedVerses = new Set();

  const explorerLayoutEl = document.querySelector(".explorer-layout");
  const stanzaListEl = document.getElementById("stanza-list");
  const btnNavIntro = document.getElementById("btn-nav-intro");
  const btnStartVerses = document.getElementById("btn-start-verses");
  const btnStartVersesBottom = document.getElementById("btn-start-verses-bottom");
  const introGalleryEl = document.getElementById("intro-gallery");

  const introViewEl = document.getElementById("intro-view");
  const verseStageEl = document.getElementById("verse-stage");
  const insightsPanelEl = document.getElementById("insights-panel");

  const stanzaBadgeEl = document.getElementById("stanza-badge");
  const stanzaTitleEl = document.getElementById("stanza-title");
  const visualContainerEl = document.getElementById("visual-container");
  const tamilVerseEl = document.getElementById("tamil-verse");
  const transliterationEl = document.getElementById("transliteration");
  const chainIndicatorEl = document.getElementById("chain-indicator");
  const englishMeaningEl = document.getElementById("english-meaning");
  const tamilPorulEl = document.getElementById("tamil-porul");
  const glossaryListEl = document.getElementById("glossary-list");
  const esotericPanelEl = document.getElementById("esoteric-panel");
  const esotericTextEl = document.getElementById("esoteric-text");

  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnThemeToggle = document.getElementById("btn-theme-toggle");
  const toggleChain = document.getElementById("toggle-chain");
  const toggleEsoteric = document.getElementById("toggle-esoteric");

  function applyTheme(theme) {
    const normalized = theme === "dark" ? "dark" : "bright";
    document.documentElement.setAttribute("data-theme", normalized);
    if (btnThemeToggle) {
      btnThemeToggle.textContent = normalized === "bright" ? "🌙 Dark Mode" : "☀️ Bright Mode";
    }
    try {
      localStorage.setItem("abirami-theme", normalized);
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function initTheme() {
    let saved = "bright";
    try {
      saved = localStorage.getItem("abirami-theme") || "bright";
    } catch (_) {
      saved = "bright";
    }
    applyTheme(saved);
  }

  if (btnThemeToggle) {
    btnThemeToggle.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "bright";
      applyTheme(current === "bright" ? "dark" : "bright");
    });
  }

  function refreshSidebarBadges() {
    if (btnNavIntro) {
      btnNavIntro.classList.toggle("active", showingIntro);
    }
    document.querySelectorAll("#stanza-list .stanza-item").forEach((el, idx) => {
      const stanza = ABIRAMI_DATA[idx];
      el.classList.toggle("active", !showingIntro && idx === currentIndex);
      el.classList.toggle("paused-verse", pausedVerses.has(stanza.id));
    });
  }

  function buildSidebar() {
    stanzaListEl.innerHTML = "";
    ABIRAMI_DATA.forEach((stanza, idx) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "stanza-item";
      btn.type = "button";
      btn.dataset.index = String(idx);
      btn.innerHTML = `
        <div class="stanza-item-top">
          <span>${stanza.number}</span>
        </div>
        <div class="stanza-item-preview">${stanza.shortTitle}</div>
      `;
      btn.addEventListener("click", () => selectStanza(idx));
      li.appendChild(btn);
      stanzaListEl.appendChild(li);
    });
  }

  function showIntroPage() {
    showingIntro = true;
    AudioController.stopPlayback();
    refreshSidebarBadges();

    if (explorerLayoutEl) explorerLayoutEl.classList.add("is-intro");
    if (introViewEl) introViewEl.classList.remove("hidden");
    if (verseStageEl) verseStageEl.classList.add("hidden");
    if (insightsPanelEl) insightsPanelEl.classList.add("hidden");

    if (introGalleryEl && typeof VisualRenderer !== "undefined" && VisualRenderer.renderIntroGallery) {
      VisualRenderer.renderIntroGallery(introGalleryEl, [
        "images/image-1",
        "images/image-2"
      ]);
    }
  }

  function selectStanza(index) {
    showingIntro = false;
    currentIndex = Math.max(0, Math.min(ABIRAMI_DATA.length - 1, index));
    const stanza = ABIRAMI_DATA[currentIndex];

    if (explorerLayoutEl) explorerLayoutEl.classList.remove("is-intro");
    if (introViewEl) introViewEl.classList.add("hidden");
    if (verseStageEl) verseStageEl.classList.remove("hidden");
    if (insightsPanelEl) insightsPanelEl.classList.remove("hidden");

    refreshSidebarBadges();

    // Update Header & Nav Buttons
    stanzaBadgeEl.textContent = stanza.number;
    stanzaTitleEl.textContent = stanza.shortTitle;
    btnPrev.disabled = false;
    btnNext.disabled = currentIndex === ABIRAMI_DATA.length - 1;

    // Render Visual Iconography
    VisualRenderer.render(visualContainerEl, stanza);

    // Render Tamil Verse with Line Click Sync & Transliteration
    VocalSync.renderInteractiveVerse(
      tamilVerseEl,
      stanza,
      toggleChain.checked,
      (lineIdx) => AudioController.seekToLine(lineIdx)
    );
    transliterationEl.textContent = stanza.transliteration;
    chainIndicatorEl.textContent = stanza.chainNote;
    chainIndicatorEl.classList.toggle("hidden", !toggleChain.checked);

    // Render Meaning, Glossary & Symbolic Insights
    englishMeaningEl.textContent = stanza.meaning;
    if (tamilPorulEl) tamilPorulEl.textContent = stanza.tamilPorul || "";
    glossaryListEl.innerHTML = stanza.glossary
      .map(
        (item) => `
        <div class="glossary-item">
          <dt>${item.term}</dt>
          <dd>${item.def}</dd>
        </div>`
      )
      .join("");

    esotericTextEl.textContent = stanza.esoteric;
    esotericPanelEl.classList.toggle("hidden", !toggleEsoteric.checked);

    // Load Audio with Per-Verse Pause & Auto-Navigation
    AudioController.loadStanza(
      stanza,
      (ratio, syncMeta) => {
        VocalSync.highlightProgress(tamilVerseEl, ratio, stanza.lines.length, syncMeta);
      },
      () => {
        if (currentIndex < ABIRAMI_DATA.length - 1 && !pausedVerses.has(stanza.id)) {
          selectStanza(currentIndex + 1);
        }
      },
      {
        index: currentIndex,
        isVersePaused: pausedVerses.has(stanza.id),
        onPauseChange: (stanzaId, isPaused) => {
          if (isPaused) pausedVerses.add(stanzaId);
          else pausedVerses.delete(stanzaId);
          refreshSidebarBadges();
        }
      }
    );
  }

  if (btnNavIntro) btnNavIntro.addEventListener("click", showIntroPage);
  if (btnStartVerses) btnStartVerses.addEventListener("click", () => selectStanza(0));
  if (btnStartVersesBottom) btnStartVersesBottom.addEventListener("click", () => selectStanza(0));

  btnPrev.addEventListener("click", () => {
    if (showingIntro) return;
    if (currentIndex === 0) showIntroPage();
    else selectStanza(currentIndex - 1);
  });
  btnNext.addEventListener("click", () => {
    if (showingIntro) selectStanza(0);
    else selectStanza(currentIndex + 1);
  });

  toggleChain.addEventListener("change", () => {
    if (showingIntro) return;
    const stanza = ABIRAMI_DATA[currentIndex];
    VocalSync.renderInteractiveVerse(
      tamilVerseEl,
      stanza,
      toggleChain.checked,
      (lineIdx) => AudioController.seekToLine(lineIdx)
    );
    chainIndicatorEl.classList.toggle("hidden", !toggleChain.checked);
  });

  toggleEsoteric.addEventListener("change", () => {
    esotericPanelEl.classList.toggle("hidden", !toggleEsoteric.checked);
  });

  // Keyboard Navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      if (!showingIntro) {
        if (currentIndex === 0) showIntroPage();
        else selectStanza(currentIndex - 1);
      }
    }
    if (e.key === "ArrowRight") {
      if (showingIntro) selectStanza(0);
      else selectStanza(currentIndex + 1);
    }
  });


  const btnTogglePattarStory = document.getElementById("btn-toggle-pattar-story");
  const pattarStoryExpanded = document.getElementById("pattar-story-expanded");

  function setPattarStoryExpanded(expanded) {
    if (!pattarStoryExpanded || !btnTogglePattarStory) return;
    pattarStoryExpanded.classList.toggle("hidden", !expanded);
    pattarStoryExpanded.style.display = expanded ? "block" : "none";
    btnTogglePattarStory.setAttribute("aria-expanded", String(expanded));
    btnTogglePattarStory.textContent = expanded ? "Show Less −" : "Read Full Story +";
  }

  if (btnTogglePattarStory && pattarStoryExpanded) {
    setPattarStoryExpanded(false);
    btnTogglePattarStory.addEventListener("click", (e) => {
      e.preventDefault();
      const currentlyExpanded = btnTogglePattarStory.getAttribute("aria-expanded") === "true";
      setPattarStoryExpanded(!currentlyExpanded);
    });
  }

  initTheme();
  buildSidebar();
  showIntroPage();
})();
