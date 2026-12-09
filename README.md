# New Tab — Minimal, Serene & Hyper-Productive Dashboard

A clean, modern, and human-crafted new tab extension built with authentic frosted glassmorphism, responsive design, native Web APIs (Manifest V3 compatible with Chrome, Brave, Edge, Arc, and Opera), and a built-in **Pulse** peer collaboration network.

---

## Architecture: Two-Sided Productivity Workspace

New Tab v2.1.0 introduces a clean **two-sided split layout** designed to give you serene clarity on the left while providing an integrated productivity deck on the right:

### 1. Left Side — Serene Normal Dashboard
- **Header**: Minimal weather pill on the left, and a unified floating control dock on the right featuring the **Notification Center** (with unread badge & Do Not Disturb toggle), **Command Palette** (`Cmd/Ctrl + K`), **Preferences**, and **Nexus Deck** toggle.
- **Center Hero**:
  - **Animated 5-Style Clock**: macOS Minimal, Glass Capsule, Monospace, Editorial Serif, or Bento Stack with smooth slide-up animations.
  - **Date & Warm Greeting**: Fully customizable with personalized display name.
  - **Omni Search Bar**: Search Google, DuckDuckGo, Bing, Brave, Perplexity, YouTube, GitHub, Reddit with MV3-safe real-time math evaluation (`12 * 8`) and unit conversions (`100 c to f`).
  - **Speed-dial Shortcuts Grid**: Fast, customizable launchpad for all your favorite sites.
- **Footer**: Daily inspirational quotes with one-click refresh.

### 2. Right Side — Structured Productivity Hub (Nexus)
A unified, structured widget deck with quick-switch tabs:
- **Pulse**: Local WiFi & same-network collaboration.
  - **Peers**: Live peer discovery across the same WiFi or different browser profiles, avatar colors, status indicators, and targeted **Ping** and **Direct Chat** actions.
  - **Local Chat**: Ephemeral group room chat + private 1-on-1 direct chat, with compressed photo/image attachments (picker, drag-and-drop, and clipboard paste) and click-to-enlarge lightbox.
- **Focus Timer**: Pomodoro and exact custom H:M:S timer, duration slider, quick adjusters (`-5m`, `+5m`), streak tracking, and circular visual progress.
- **Tasks & Habits**: Daily Primary Focus ("The Big One"), color-coded task priorities, today filter, task backlog, and habit streak counters.
- **Scratchpad Notes**: Multi-note horizontal tab system with auto-saving, word/char counts, and quick copy.
- **Ambient Soundscapes**: Web Audio procedural synthesizer for *Gentle Rain*, *Ocean Waves*, *Campfire*, and *Focus Noise* with volume slider.
- **Serenity / Collapse Toggle**: Click the collapse button on the deck header to tuck the right side away into a 100% serene full-screen view anytime.

---

## Technical Architecture
See [ARCHITECTURE.md](ARCHITECTURE.md) for the complete build structure, tech stack, storage schema, notification pipeline, and maintenance checklist.

---

## Core Features & Guidelines Compliance

- **Zero Emojis**: 100% SVG vector icons across all UI elements, controls, and dialogs.
- **Strict Custom Dropdowns**: Standardized custom dropdowns with equal left and right padding, keeping chevrons aligned and gap-consistent.
- **Subtle Modern Radii**: Consistent border radii (`--radius-sm: 6px`, `--radius-md: 8px`, `--radius-lg: 10px`, `--radius-xl: 12px`).
- **Custom Modals**: No native browser `alert()`, `confirm()`, or `prompt()`. All alerts and confirmations use frosted glass modal dialogs.
- **CSP Compliant**: Full Manifest V3 compliance with zero inline scripts or inline event handlers.

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>Cmd</kbd> + <kbd>K</kbd> / <kbd>Ctrl</kbd> + <kbd>K</kbd> | Open Spotlight Command Palette |
| <kbd>T</kbd> | Switch to Tasks & Habits in right deck |
| <kbd>N</kbd> | Switch to Notes in right deck |
| <kbd>/</kbd> | Focus Omni Search Bar |
| <kbd>Esc</kbd> | Close open modal or blur active input |

---

## How to Install in Your Browser

1. Open your browser and navigate to:
   - **Chrome / Brave**: `chrome://extensions/`
   - **Edge**: `edge://extensions/`
   - **Opera**: `opera://extensions/`
2. Enable **Developer mode** (toggle in top-right corner).
3. Click the **Load unpacked** button.
4. Select the project folder:
   ```text
   /Users/ranjitdey/Dev/newtab
   ```
5. Open a new tab (<kbd>Cmd</kbd> + <kbd>T</kbd> / <kbd>Ctrl</kbd> + <kbd>T</kbd>)!

---

## How to Permanently Remove the Chrome Footer
Right-click directly on the bottom bar containing `New Tab` & `Customise Chrome`, then click **"Hide footer on New Tab page"**.
