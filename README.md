# Abirami Anthathi Visual Explorer

Live Website: [https://kamakshiamman.github.io/abiramianthathi/](https://kamakshiamman.github.io/abiramianthathi/)

Standalone, mobile-friendly static web application for exploring **Abirami Anthathi** (currently covering the **Introduction** view, **Kaappu**, and **Verses 1–10**, designed to scale toward all 100 verses).

## Features & Structure

- **Introduction Page First (`index.html`, `app.js`, `styles.css`):** Opens on a dedicated overview covering **Abirami Pattar** (Subramania Iyer of Thirukkadaiyur), the **Anthathi** literary structure (*antham* to *aathi* continuity), and the contemplative themes of start, finish, rebirth (*samsara*), and liberation (*mukti*), with quick navigation into *Kaappu* and *Verses 1–10*.
- **Local-Only Images (`visuals.js`, `data.js`):** Renders local deity images from `images/` (`image-0` for *Kaappu* on the verse stage, and `image-1` / `image-2` in the intro gallery, plus `image-3` through `image-10` for verses) across common image extensions without external metadata or credit overlays.
- **Mobile Responsiveness (`styles.css`):** Uses responsive image framing (`width: 100%; height: auto; object-fit: contain;`), a horizontal touch-scrollable verse strip on smaller screens, and readable typography across mobile and desktop viewports.
- **MP3 Audio & Line Sync (`audio.js`, `vocal.js`):** Plays local audio files (`audio/kaappu.mp3`, `audio/verse-01.mp3` through `audio/verse-10.mp3`) via `<audio id="verse-audio">`, supports click-to-seek line highlighting, per-verse pause, step-by-line playback, and a **2-second pause** (`INTER_VERSE_PAUSE_MS = 2000`) between verses with `window.speechSynthesis` disabled.

## Run Locally

1. Extract the archive and make sure you `cd` into the folder containing `index.html` (not your home directory `~`):
   ```bash
   cd path/to/abirami-anthathi-explorer
   ```
2. Place your local images in `images/` and your `.mp3` files in `audio/` (`kaappu.mp3`, `verse-01.mp3`–`verse-10.mp3`).
3. Start a local static server on port `4173`:
   ```bash
   python3 -m http.server 4173
   ```
4. Open **http://localhost:4173** in your browser (and use a hard refresh `Ctrl+Shift+R` / `Cmd+Shift+R` after updates).

## GitHub Pages Hosting

Push the project files to your GitHub Pages repository (such as `https://thunderbirdgit.github.io/abiramianthathi.github.io/`) with `index.html` at the root of the published branch/folder, and enable GitHub Pages under **Settings → Pages**.
