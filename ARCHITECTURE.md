# New Tab — Build Structure, Tech Stack & Architecture Overview

## 1. Overview & Product Philosophy
**New Tab** is a Manifest V3 browser extension (`chrome_url_overrides.newtab`) designed as a zero-build, high-performance productivity workspace. It uses a **two-sided split layout**:
- **Left Canvas (Serene Dashboard)**: Weather pill, unified header control dock (Notification Center, Command Palette, Preferences, Nexus Deck toggle), 5-style animated clock, greeting, Omni Search Bar (with MV3-safe live math & unit converter), speed-dial shortcuts, and curated daily quotes.
- **Right Productivity Deck ("Nexus")**: Collapsible frosted-glass sidebar hosting five focused modules: **Pulse** (local peer discovery, direct pings, group/1-on-1 chat, compressed photo sharing), **Focus** (Pomodoro & custom H:M:S timer), **Tasks** (priorities, Today filter, daily focus, habit streaks), **Notes** (multi-tab autosaving scratchpad), and **Sounds** (procedural Web Audio soundscapes).

---

## 2. Build Structure & Directory Layout

Because this extension runs directly as an unpacked/packed **Manifest V3** package without a bundler (no Webpack/Vite/Node runtime required in production), the repository maps 1:1 to what the browser loads:

```text
/Users/ranjitdey/Dev/newtab/
├── manifest.json              # MV3 extension manifest (storage permission, <all_urls> host_permissions, newtab override)
├── newtab.html                # Single-page entry point & semantic DOM layout
├── Rules.md                   # Strict UI/UX & engineering invariants
├── README.md                  # User-facing feature guide & installation instructions
├── ARCHITECTURE.md            # Technical architecture, tech stack & maintenance guide
├── css/
│   └── style.css              # Unified frosted-glass design system, tokens, layout & components
├── js/
│   ├── storage.js             # StorageService: chrome.storage.local <-> localStorage bridge with runtime.lastError safety
│   ├── notifications.js       # NotificationManager (window.Notify): toast queue, Notification Center popover & DND
│   ├── dropdown.js            # CustomDropdown: accessible left-aligned frosted select replacement
│   ├── clock.js               # ClockWidget: 5-style animated clock with visibility-change sync
│   ├── soundscapes.js         # SoundscapeEngine: procedural Web Audio noise/chime synthesizer
│   ├── weather.js             # WeatherWidget: Open-Meteo API + multi-provider IP/geo fallback + cache
│   ├── quotes.js              # QuoteManager: curated daily quotes with persistent rotation
│   ├── shortcuts.js           # ShortcutManager: speed-dial launchpad with favicon fallback & URL validation
│   ├── todos.js               # TodoManager: prioritized tasks, Today filter, and daily habit streaks
│   ├── timer.js               # FocusTimer: Pomodoro + custom H:M:S countdown with milestone dots
│   ├── notes.js               # QuickNotes: multi-tab autosaving notes with clipboard export
│   ├── settings.js            # SettingsManager: preferences, 22 wallpapers, custom image compression, JSON backup
│   ├── dailyfocus.js          # DailyFocusManager: "The Big One" daily priority & streak tracker
│   ├── omnictrl.js            # OmniController: MV3-safe recursive-descent math parser & unit converter
│   ├── zen.js                 # ZenManager: 20-20-20 eye-care interval reminder
│   ├── localfriend.js         # LocalFriendEngine ("Pulse"): BroadcastChannel + MQTT-over-WSS peer mesh
│   ├── palette.js             # CommandPalette: Cmd/Ctrl+K fuzzy action & shortcut launcher
│   └── app.js                 # MainApp: global error guards, safeInit orchestrator, modals & hotkeys
└── assets/
    ├── icons/                 # Extension icons (16, 48, 128 PNG + SVG)
    └── wallpapers/            # Bundled local 4K wallpapers (aurora.jpg, sunset.jpg, glass.jpg)
```

---

## 3. Tech Stack & Browser APIs

| Layer | Technology / API | Purpose |
| :--- | :--- | :--- |
| **Extension Platform** | Chrome Manifest V3 | `chrome_url_overrides.newtab`, strict CSP (`script-src 'self'`, zero `eval`/`new Function`, zero inline handlers) |
| **Markup & Styling** | Semantic HTML5 + Vanilla CSS3 | CSS Custom Properties (`--glass-bg`, `--radius-*`, `--space-*`), Flexbox/Grid, `backdrop-filter: blur()` |
| **Language & Runtime** | Vanilla ES2022+ JavaScript | Modular IIFE/class pattern exposing singleton controllers on `window.*` |
| **Persistence** | `chrome.storage.local` + `localStorage` | Unified async `StorageService` with `chrome.runtime.lastError` and quota-overflow protection |
| **Same-Profile Sync** | `BroadcastChannel` (`auratab_local_mesh_v1`) | Instant zero-latency tab-to-tab peer sync within the same browser profile |
| **Cross-Profile / LAN Sync** | Pure-JS MQTT 3.1.1 over `WebSocket` (`wss://`) | Connects across Chrome profiles and LAN devices via `broker.emqx.io`, `broker.hivemq.com`, `test.mosquitto.org` |
| **Audio Synthesis** | Web Audio API (`AudioContext`, `BiquadFilterNode`) | Zero-asset procedural Rain, Waves, Campfire, Brown Noise, and discreet notification chimes |
| **Media Compression** | Off-screen HTML5 `<canvas>` | Downscales chat photo attachments (`<= 800px`, JPEG 0.80) and custom wallpapers (`<= 1920x1080`) |
| **Weather & Geocoding** | Open-Meteo + BigDataCloud + IP fallbacks | Keyless weather forecast, city search, and reverse geocoding with 30-minute local cache |
| **Icons** | Inline Vector SVGs | 100% crisp SVG icons (zero emoji characters anywhere in UI) |

---

## 4. Initialization & Error-Resilience Architecture

### Boot Sequence (`js/app.js` -> `MainApp.init()`)
1. **Global Error Guards**: `window.addEventListener('error')` and `window.addEventListener('unhandledrejection')` prevent transient failures from crashing the dashboard.
2. **Core Infrastructure**:
   - `SettingsManager.init()` loads theme, wallpaper, typography, and timer defaults.
   - `Notify.init()` initializes the Notification Center, unread badge, Do Not Disturb state, and toast queue.
3. **Isolated Module Loading (`safeInit`)**:
   - Every feature module (`ClockWidget`, `WeatherWidget`, `QuoteManager`, `ShortcutManager`, `TodoManager`, `FocusTimer`, `QuickNotes`, `DailyFocusManager`, `OmniController`, `ZenManager`, `LocalFriendEngine`, `CommandPalette`) is initialized inside `safeInit(name, fn)` so an error in one widget never blocks the rest of the page.
4. **UI Bindings**: Greeting editor, search engine dropdown, voice search, soundscapes, city picker, shortcut modal, widget deck collapse/restore, modal backdrop/close delegator, and keyboard shortcuts (`Cmd/Ctrl+K`, `T`, `N`, `/`, `Esc`).

### MV3 CSP & Security Guarantees
- **Zero `eval` / `new Function`**: `OmniController` (`js/omnictrl.js`) uses a custom tokenizer + recursive-descent math parser (`safeEvaluateMath`) supporting `+`, `-`, `*`, `/`, `%`, `**`, `sqrt`, `abs`, `sin`, `cos`, `tan`, `pi`, `e`, and percentages without violating MV3 CSP.
- **Zero Inline Event Handlers**: All DOM listeners are bound via `addEventListener`.
- **HTML Escaping**: User-supplied strings (shortcuts, tasks, notes, chat messages, peer names, Omni previews) are escaped via `escapeHtml()` before DOM insertion.

---

## 5. Unified Notification Architecture (`js/notifications.js`)

`window.Notify` (`NotificationManager`) provides a single entry point for all user-facing alerts:
- **Live Toast Queue**: Renders up to 4 stacked frosted-glass toasts (`lf-toast`) with animated auto-dismiss progress bars, hover-to-pause, and optional action buttons (e.g., *Reply*, *Chat*, *Open Timer*).
- **Notification Center Popover**: Triggered from the header Bell icon (`#notifications-toggle-btn`), storing up to 30 recent alerts in `StorageService` (`notifications_history`) with unread count badge and relative timestamps.
- **Do Not Disturb (DND)**: Persisted via `notifications_dnd`; mutes popup toasts and OS notifications while still logging alerts to the Notification Center.
- **Safe OS Notification Bridge**: Checks `typeof Notification !== 'undefined' && Notification.permission === 'granted'` before constructing native notifications.

---

## 6. Storage Schema (`StorageService`)

| Key | Type | Owner |
| :--- | :--- | :--- |
| `settings` | `Object` | `SettingsManager` (theme, wallpaper, clock, search, timer durations) |
| `shortcuts` | `Array<{id, title, url}>` | `ShortcutManager` |
| `todos` | `Array<{id, text, done, priority, isToday}>` | `TodoManager` |
| `habits`, `habits_last_date` | `Array`, `YYYY-MM-DD` | `TodoManager` |
| `notesList`, `activeNoteId` | `Array`, `string` | `QuickNotes` |
| `dailyFocus_*` | `string / boolean / number` | `DailyFocusManager` |
| `pomodoroStreak_YYYY-MM-DD` | `number` | `FocusTimer` |
| `cachedWeather`, `customLocation`, `weatherUnit` | `Object / string` | `WeatherWidget` |
| `notifications_dnd`, `notifications_history` | `boolean / Array` | `NotificationManager` |
| `localFriend_*` | `string / boolean / Array` | `LocalFriendEngine` (caps stored chat photos at 10 most recent) |

---

## 7. Verification & Maintenance Checklist

Before loading or releasing an update in `chrome://extensions/`:
1. **Syntax check all JS modules**:
   ```bash
   node --check js/*.js
   ```
2. **Validate CSS brace balance** (`css/style.css`).
3. **Check `Rules.md` compliance**:
   - Zero emoji characters in HTML/CSS/JS.
   - Zero native `alert()`, `confirm()`, or `prompt()` calls.
   - Zero `eval()` or `new Function()` calls (MV3 CSP).
   - Custom dropdowns used for all `<select>`-style controls.
