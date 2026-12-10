# New Tab — Build Structure, Tech Stack & Architecture Overview

## 1. Overview & Product Philosophy
**New Tab** is a Manifest V3 browser extension (`chrome_url_overrides.newtab`) designed as an end-to-end **Material UI (MUI v7) + Material Design 3** productivity workspace built with **React 19, TypeScript, and Vite**.
- **Left / Center Workspace Canvas**: Weather pill with city search, unified header dock (Privacy Blur, Compact Density, Trash Recovery, Notification Center + DND, Command Palette, Settings, Nexus Deck toggle), 5-style expressive Clock + Greeting, Search & AI Omnibar (real-time math/unit evaluation, LRU history, voice input, bookmark jump), LumiList-style Pages & Drag-and-Drop Visual Bookmark Boards, and Daily Quotes.
- **Right Productivity Deck ("Nexus")**: Collapsible docked MUI panel with five modules: **Pulse** (local peer discovery, targeted Pings, 1-on-1 & room chat, compressed photo attachments), **Focus** (Pomodoro + custom H:M:S timer with live running adjusters), **Tasks & Habits** (daily "Big One" priority focus, filters, streaks), **Notes** (multi-tab autosaving scratchpad), and **Sounds** (procedural Web Audio soundscapes).

---

## 2. Build Structure & Directory Layout

```text
/Users/ranjitdey/Dev/newtab/
├── manifest.json                         # Root MV3 manifest (points to dist/index.html)
├── package.json                          # React, MUI, Emotion, TypeScript & Vite build scripts
├── tsconfig.json                         # Strict TypeScript compiler options
├── vite.config.ts                        # Vite bundle config + dist/assets & dist/manifest.json copy plugin
├── index.html                            # Vite HTML entry (loads Outfit, Plus Jakarta Sans, Playfair Display)
├── dist/                                 # Compiled extension bundle (served by manifest.json)
│   ├── index.html                        # Built SPA entry
│   ├── manifest.json                     # Standalone MV3 manifest pointing to index.html
│   └── assets/                           # Bundled JS, icons & wallpapers
├── src/
│   ├── main.tsx                          # React mount + RootErrorBoundary + Providers
│   ├── App.tsx                           # Wallpaper engine, contrast scrim, hotkeys, 20-20-20 reminder, layout
│   ├── types/app.ts                      # Core TypeScript models, presets & defaults
│   ├── theme/
│   │   ├── tokens.ts                     # MD3 dynamic palettes (Plum, Ocean, Sage, Amber, Slate) & shortcut shapes
│   │   └── createAppTheme.ts             # Dynamic MUI createTheme + CssBaseline + blur/solid toggle
│   ├── services/
│   │   ├── storage.ts                    # Async chrome.storage.local <-> localStorage bridge with lastError guards
│   │   ├── mathEval.ts                   # MV3 CSP-safe recursive-descent math & unit evaluator
│   │   ├── soundscapes.ts                # Procedural Web Audio Rain, Waves, Campfire, Focus Noise & chimes
│   │   ├── weather.ts                    # Open-Meteo hourly/5-day forecast + BigDataCloud & IP fallbacks
│   │   ├── colorExtractor.ts             # Canvas Monet dominant-color extractor & dynamic M3 tonal generator
│   │   ├── chromeBrowserData.ts          # Safe chrome.bookmarks, chrome.tabs & chrome.sessions search bridge
│   │   ├── mqttWire.ts                   # Pure-JS MQTT 3.1.1 multi-frame packet encoder & decoder
│   │   ├── pulseBridge.ts                # Shared MV3 Pulse message types, MD3 dock theme & persistence helpers
│   │   └── pulseMesh.ts                  # Persistent BroadcastChannel + MQTT-over-WSS mesh with offline mailbox sync
│   ├── background/
│   │   └── serviceWorker.ts              # Persistent MV3 background worker keeping Pulse connected across tabs
│   ├── content/
│   │   └── floatingDock.ts               # Shadow-DOM bottom-right New Tab & Pulse mini dock on other browser tabs
│   ├── context/
│   │   ├── NotificationContext.tsx       # Notification toast stack, DND mode & Notification Center state
│   │   ├── useWorkspaceState.ts          # Workspace pages, boards, bookmarks, drag-drop, trash, privacy & compact state
│   │   └── AppContext.tsx                # Settings, weather, theme provider, modal & Nexus orchestrator
│   └── components/
│       ├── M3NavigationRail.tsx          # Compact 68px toggleable right M3 Navigation Rail + mobile bar + FAB
│       ├── GoogleAppsLauncher.tsx        # Chrome Gmail, Images & editable "Your favourites" Google Apps drawer
│       ├── WeatherPopover.tsx            # Hourly & 5-day Material 3 weather forecast popover
│       ├── WorldClockStrip.tsx           # Customizable multi-timezone world clock strip
│       ├── PixelClockHero.tsx            # Centered 5-style expressive clock & At-a-Glance greeting pill
│       ├── TopBar.tsx                    # Slimmer weather pill, connected toggles & Google Apps launcher
│       ├── HeroStage.tsx                 # Pixel Clock Hero + M3 58px SearchBar + Chrome tabs/bookmarks search
│       ├── QuickShortcutsRow.tsx         # Toggleable drag-to-reorder shortcuts row + Alt+1..9 launch badges
│       ├── FaviconThumb.tsx              # Multi-source favicon resolver with expressive MD3 icon shapes
│       ├── WorkspaceBoards.tsx           # M3 connected page switcher, 28px tonal boards & optional label mode
│       ├── QuoteFooter.tsx               # Daily inspirational quotes footer
│       ├── SettingsDialog.tsx            # Settings navigation shell (~115 lines)
│       ├── settings/                     # Modular live-preview Settings sections
│       │   ├── SettingsShared.tsx        # Reusable PreviewOptionCard & ToggleSettingRow
│       │   ├── AppearanceSection.tsx     # Theme mode, MD3 palettes, UI blur switch, shortcut shapes, eye-care
│       │   ├── WallpaperSection.tsx      # Wallpaper presets, custom upload compression, sliders & solid tones
│       │   ├── ClockHeroSection.tsx      # Display name, watch color picker & 9 live clock face previews
│       │   ├── PagesBoardsSection.tsx    # Settings manager for Pages, Boards, Links & label toggles
│       │   ├── SearchWeatherSection.tsx  # Search/AI engines, tab target, weather units & city trigger
│       │   ├── TimerSection.tsx          # Focus/break sliders, live chime preview & auto-start
│       │   └── ModulesDataSection.tsx    # Modular visibility toggles, JSON backup export/import & reset
│       ├── CommandPaletteDialog.tsx      # Cmd/Ctrl+K fuzzy command, page, bookmark & audio launcher
│       ├── ContextMenu.tsx               # Position-aware custom right-click M3 context menu
│       ├── OnboardingArtwork.tsx         # Animated Material 3 illustrations for the Welcome Tour
│       ├── OnboardingTourDialog.tsx      # Interactive non-technical Get Started walkthrough dialog
│       ├── Modals.tsx                    # AddLinkDialog, CityPickerDialog, PromptConfirmDialog
│       └── nexus/
│           ├── NexusPanel.tsx            # Collapsible Nexus dock shell & badge counters
│           ├── PulsePane.tsx             # Local peer mesh identity, network status & sub-tabs
│           ├── pulse/                    # Modular Pulse UI & helpers
│           │   ├── pulseHelpers.ts       # Chat history persistence & image compression
│           │   ├── PulsePeersList.tsx    # Discovered peers list with direct Ping & Chat actions
│           │   └── PulseChatView.tsx     # Room & 1-on-1 message thread, attachments & lightbox
│           ├── FocusPane.tsx             # Pomodoro/custom H:M:S countdown & live duration controls
│           ├── FocusWeeklyChart.tsx      # 7-day completed focus sessions bar heatmap
│           ├── FeedPane.tsx              # Hacker News, Dev.to & custom RSS XML reader
│           ├── BookmarksPane.tsx         # Sidebar quick bookmark creator, workspace & Chrome manager
│           ├── TasksPane.tsx             # Primary daily focus, tasks & habit streaks
│           ├── NotesPane.tsx             # Multi-tab autosaving notes editor
│           └── SoundsPane.tsx            # Procedural Web Audio soundscape mixer
└── assets/
    ├── icons/                            # Extension icons (16, 48, 128 PNG + SVG)
    └── wallpapers/                       # Bundled offline wallpapers (aurora.jpg, sunset.jpg, glass.jpg)
```

---

## 3. Tech Stack & Browser APIs

| Layer | Technology / API | Purpose |
| :--- | :--- | :--- |
| **Extension Platform** | Chrome Manifest V3 | `chrome_url_overrides.newtab`, strict CSP (`script-src 'self'`, zero `eval`/`new Function`, zero inline handlers) |
| **UI Framework** | React 19 + TypeScript | Strictly typed modular component tree with error boundary |
| **Design System** | Material UI (`@mui/material` + `@mui/icons-material`) + MD3 | Dynamic Material You palettes, Dark/Light/System mode, tonal surfaces, optional frosted blur |
| **Build Tooling** | Vite 6 + TypeScript `tsc` | Pre-bundled offline assets (`npm run build`), zero runtime CDN/compiler dependencies |
| **Typography** | `Outfit`, `Plus Jakarta Sans`, `Playfair Display` | Zero monospace fonts; clean geometric sans with `tabular-nums` for clocks/timers |
| **Persistence** | `chrome.storage.local` + `localStorage` | Unified `StorageService` with `chrome.runtime.lastError` handling & full JSON v2 export/import |
| **Local Mesh** | `BroadcastChannel` + MQTT 3.1.1 over WSS | Instant same-profile sync + cross-profile/LAN discovery via public WSS brokers |
| **Audio Synthesis** | Web Audio API (`AudioContext`, `BiquadFilterNode`) | Zero-asset procedural soundscapes & discreet notification chimes |
| **Icons** | `@mui/icons-material` SVG icons | 100% vector iconography (zero emojis) |

---

## 4. Development & Build Commands

```bash
# Typecheck without emitting
npm run typecheck

# Typecheck and bundle production extension into ./dist
npm run build
```

Both `/Users/ranjitdey/Dev/newtab` (via root `manifest.json` -> `dist/index.html`) and `/Users/ranjitdey/Dev/newtab/dist` (via `dist/manifest.json` -> `index.html`) can be loaded directly as an **unpacked extension** in Chrome/Brave/Edge.
