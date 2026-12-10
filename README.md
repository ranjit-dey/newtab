# New Tab — Material You Productivity Workspace

A clean, Material Design 3 + Material UI New Tab extension built with **React 19, TypeScript, and Vite** (Manifest V3 compatible with Chrome, Brave, Edge, Arc, and Opera), combining a serene workspace with **LumiList-style Pages & Boards** and the built-in **Nexus** productivity suite — **100% local, zero login required**.

---

## Highlights & Features

### 1. Material UI & Material Design 3 End-to-End
- **5 Material You Color Palettes**: *Material Plum*, *Oceanic Blue*, *Botanical Sage*, *Warm Amber*, and *Neutral Slate*.
- **Dark / Light / System Modes** + **UI Backdrop Blur Switch** (toggle between frosted translucent cards or crisp solid Material surfaces).
- **Visual Settings Modal**: Zero text dropdowns — Theme Mode, Palette, Shortcut Icon Shapes (*Squircle, Circle, Square, Cookie, Clover, Sunny*), Clock Styles, Search/AI Engine logos, Wallpapers, and Audio Chimes all show live interactive previews.
- **Zero Monospace & Zero Emojis**: Geometric sans-serif typography (`Outfit`, `Plus Jakarta Sans`, `Playfair Display` for Editorial clock) with crisp MUI vector icons throughout.

### 2. Serene Dashboard, Search & Visual Boards
- **Header Controls**: Live Weather chip with custom city search, **Privacy Blur Mask**, **Compact Density**, **Trash Recovery**, **Notification Center** (unread badge + Do Not Disturb), **Command Palette** (`Cmd/Ctrl + K`), **Settings**, and **Nexus** toggle.
- **5-Style Hero Clock & Greeting**: *Minimal*, *Capsule*, *Modern Sans*, *Editorial*, and *Heavy Bento* styles with expressive minute accenting.
- **Omnibar Search**: Search Google, DuckDuckGo, Bing, Brave, Perplexity AI, ChatGPT, Claude, YouTube, GitHub, and Reddit — with offline MV3-safe math (`(12 * 8) / 4`), unit conversions (`100 c to f`), bookmark jumps, and voice input.
- **Workspace Pages & Drag-and-Drop Boards**: Organize links across tabs and boards with multi-source favicon fallback, drag reordering, compact density, privacy blur, and soft-delete trash recovery.

### 3. Nexus Productivity Deck
- **Pulse**: Local network & multi-profile discovery (`BroadcastChannel` + MQTT-over-WSS), targeted Ping, 1-on-1 Direct Chat, Local Group Chat, and compressed photo sharing.
- **Focus Timer**: Pomodoro (`Focus`, `Short Break`, `Long Break`) & custom `H:M:S` timer with working live `-5m / -1m / +1m / +5m` controls while running.
- **Tasks & Habits**: Daily Primary Focus ("The Big One"), priority filters, and daily habit streaks.
- **Notes**: Multi-tab autosaving scratchpad with one-click copy.
- **Sounds**: Procedural Web Audio mixer (*Gentle Rain*, *Ocean Waves*, *Campfire*, *Focus Noise*).

---

## Technical Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md) for the complete module map, TypeScript/MUI architecture, MV3 CSP guarantees, and build instructions.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>Cmd</kbd> + <kbd>K</kbd> / <kbd>Ctrl</kbd> + <kbd>K</kbd> | Open Spotlight Command Palette |
| <kbd>T</kbd> | Open Focus Timer in Nexus deck |
| <kbd>N</kbd> | Open Notes in Nexus deck |
| <kbd>Esc</kbd> | Close open modal / dialog |

---

## Build & Install in Your Browser

1. Install dependencies & build the production extension bundle:
   ```bash
   npm install
   npm run build
   ```
2. Open `chrome://extensions/` (or `brave://extensions/`, `edge://extensions/`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select either:
   - `/Users/ranjitdey/Dev/newtab` (loads `dist/index.html` via root `manifest.json`), **or**
   - `/Users/ranjitdey/Dev/newtab/dist` (self-contained release folder).
5. Open a new tab (<kbd>Cmd</kbd> + <kbd>T</kbd> / <kbd>Ctrl</kbd> + <kbd>T</kbd>)!
