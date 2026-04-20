# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server (http://localhost:5173)
npm run build     # production build → dist/
npm run lint      # ESLint
npm run preview   # serve the dist/ build locally

docker compose up --build   # build image and serve on http://localhost:3000
```

No test suite exists yet.

## Architecture

**Purpose:** Kiosk web app for the band BARAKOD. A shared screen shows a grid of retro game songs; the audience picks one, watches a countdown, then plays the game in an emulator while the band plays that song live.

**Stack:** React 19 + Vite SPA (no router, no backend). Served in production via nginx inside Docker.

### Data

All songs are defined in `src/songs.json`. Each entry has:
- `system` — EmulatorJS core key: `nes`, `snes`, `segaMD`, `gba`, `gb`
- `rom` / `saveState` — paths resolved from `public/` (mounted as Docker volumes at runtime, so files can be swapped without rebuilding the image)
- `youtubeUrl` and/or `videoFile` — optional; if neither is present the Demo button is hidden

### View state machine

`App.jsx` holds two pieces of state: `activeSong` (triggers the emulator flow) and `demoSong` (triggers the demo modal). There is no router — views are toggled conditionally.

```
null activeSong  →  SongGrid (+ DemoModal overlay if demoSong set)
activeSong set   →  EmulatorView
```

**EmulatorView** has its own internal phase: `controls` → `playing`. The controls screen shows keyboard mappings and a 5-second countdown before the emulator iframe loads.

**DemoModal** similarly phases `countdown` → `playing` before the video appears. Both countdowns are for the band to set up, not the player.

### EmulatorJS isolation

EmulatorJS (`cdn.emulatorjs.org/stable/data/loader.js`) runs inside `public/emulator.html` via an `<iframe>`. This is intentional — it gives each game launch a fresh JS context, preventing the `EJS_STORAGE` redeclaration crash that occurs when EmulatorJS is loaded more than once in the same window.

`EmulatorView` builds the iframe `src` as `/emulator.html?core=…&gameUrl=…&loadStateURL=…`. `public/emulator.html` reads those params and initialises `window.EJS_*` globals before loading the loader script. Audio is always muted (`EJS_volume = 0`).

### TV frame

`TvFrame.jsx` is a pure presentational component wrapping any content in a CSS retro CRT bezel (4:3 screen, scanline overlay, knobs, speaker grille). It accepts `onBack` (renders a back button in the top bar) and `badge` (small label next to the indicator). Used by both `EmulatorView` and `DemoModal`.

The bezel is sized with a `min()` formula to fill whichever viewport dimension runs out first:
```css
width: min(calc(100vw - 1rem), calc((100vh - 130px) * 4/3 + 60px));
```
The 130px accounts for TV chrome (top bar, bottom bar, padding, screen-wrap padding). The 60px is horizontal chrome.

### Styling

All styles are in `src/index.css` (no CSS modules). Console-specific accent colours are CSS custom properties set per card via `.system-nes`, `.system-snes`, etc. Font is `Press Start 2P` loaded from Google Fonts.

### Adding songs

Edit `src/songs.json`, drop the ROM into `public/roms/` and the save state into `public/saves/`. Rebuild the Docker image (only needed because `songs.json` is bundled at build time). ROMs/saves/videos are Docker-volume-mounted so they can be replaced without a rebuild once the image is current.
