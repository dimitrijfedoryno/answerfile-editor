# UnattendForge 🛠️⚡

> **The Ultimate Cyber-Luxury Web Generator & Editor for Windows 11 Automation (`autounattend.xml`)**

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.2-black?style=flat-square&logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-58c4dc?style=flat-square&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0ea5e9?style=flat-square&logo=tailwindcss" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Framer_Motion-12-ff69b4?style=flat-square&logo=framer" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/license-MIT-f5c842?style=flat-square" alt="MIT License" />
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square" alt="PRs Welcome" />
</p>

Microsoft's native answer-file tooling is arcane, slow, and ugly. **UnattendForge** replaces `Windows System Image Manager` with a sleek, real-time, browser-based GUI — giving you pixel-perfect control over every `<settings pass="...">` block without touching raw XML.

Upload an existing `autounattend.xml` to inspect and modify every aspect of the deployment, or generate a brand-new answer file from scratch with sensible defaults. All powered by a dark, responsive cyber-luxury interface.

---

## Key Features

- 🔄 **Two-Way Workflow** — Import existing XML files (including complex CDATA PowerShell scripts from tools like Winhance) or generate clean configurations from scratch with a single click.
- 📐 **Smart Presets** — One-click template loading:
  - **Minimal** — Clean interactive installation. Omits the Extensions/CDATA block and auto-login user accounts. Ideal for a pure, unmodified Windows setup.
  - **Default** — Fully unattended automation. Creates local admin accounts, skips OOBE, and applies all configured tweaks, debloat, and software installs.
- 🌍 **Full Localization** — 16 locale presets (cs-CZ, de-DE, fr-FR, ja-JP, zh-CN, …) with automatic input-layout synchronisation. The editor UI remains in English regardless of the target system language.
- 📱 **100% Responsive** — Fixed desktop sidebar (`w-64`) gives way to a hamburger-triggered mobile drawer with spring‑animated Framer Motion transitions, a floating bottom action bar, and compact form layouts for small screens.
- 🛡️ **Live Validation** — Real-time sidebar warnings and errors (empty admin users in unattended mode, disk-wipe confirmation, Defender / winget conflicts) keep you from generating broken answer files.
- 👁️ **Live XML Preview** — Slide‑out right panel with syntax‑highlighted XML (blue tags, amber attributes, green values, purple CDATA) that reflects every change instantly. Copy to clipboard with one click.

### 🧩 13 Configuration Modules

| Module | What you can control |
|--------|----------------------|
| **General** | System language, Windows edition, product key, and all Windows 11 HW bypasses (TPM / Secure Boot / RAM / Storage / CPU) plus HideEULA |
| **Preset** | Minimal (interactive) vs Default (fully automated) — toggles entire XML sections on/off |
| **Localization** | SystemLocale, UILanguage, UserLocale, InputLocale, SetupUILanguage — 16 locales with auto‑sync |
| **Storage** | Auto‑wipe (UEFI/GPT or BIOS/MBR partition layouts) vs keep existing partitions |
| **Edition** | Windows 11 Home / Pro / Enterprise / Education, optional product key entry, EULA auto‑accept |
| **Users** | Add / remove / edit local accounts with group assignment (Administrators / Users), password encryption toggle (Base64 + `<PlainText>false</PlainText>`) |
| **Software** | 15 winget packages across 6 categories (Browsers, Development, Gaming, Multimedia, Utilities, Communication) with search and Select All / Deselect All — installed silently after OOBE |
| **Debloat** | 17 catalog items (Clipchamp, Copilot, Xbox trio, Bing apps, Skype, Teams, OneDrive, …) with search, multi‑select, and Select All / Deselect All. Handles both parsed and fresh `Remove-AppxPackage` commands |
| **Security** | Network profile (Private / Public), disable Defender, disable SmartScreen, enable RDP, allow ICMP |
| **Network Advanced** | DHCP vs static IP + subnet + gateway, DNS presets (Cloudflare / Google / Quad9 / OpenDNS), custom DNS, disable NetBIOS / IPv6 / SMBv1 |
| **Tweaks** | 15 tweaks in 3 categories — Privacy (telemetry, advertising ID, Bing search), UI & Explorer (classic context menu, file extensions, hidden files, widgets), Performance (hibernate, long paths, sticky keys, login animation, fast startup) with Select All / Deselect All |
| **UX Deep** | Power scheme (Balanced / High Performance / Ultimate Performance), skip first‑login animation, classic context menu, disable Sticky Keys |
| **Branding** | OEM manufacturer, model, support URL/hours/phone, custom wallpaper URL (downloaded via PowerShell) |
| **Custom Scripts** | Monospace textarea for arbitrary PowerShell between `# Start here` / `# End here` markers, injected verbatim into the CDATA block |

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 16 (App Router) — Turbopack, RSC, server actions |
| **UI Library** | React 19 — hooks, portals, error boundaries |
| **Styling** | Tailwind CSS v4 — utility‑first, responsive breakpoints, custom `bg-surface` / `text-accent` / `text-gold` palette |
| **Animation** | Framer Motion 12 — layout animations, spring transitions, `AnimatePresence` for drawer & modals |
| **Icons** | Lucide React — consistent 16–22px iconography across sidebar, tabs, and dialogs |
| **State** | React Context + `useReducer` — typed action dispatcher, 33+ action types, change‑log capture |
| **Select** | Custom `CustomSelect` component — fully styled dropdown replaces native `<select>` for consistent dark‑theme appearance across all browsers |
| **XML Engine** | `fast-xml-parser` v5 — lossless two‑way XML <-> JSON conversion with custom CDATA extraction via regex |
| **Fonts** | Geist (Sans + Mono) by Vercel |

---

## How It Works

### Parsing (`POST /api/parse`)

1. Raw XML is read from the uploaded file.
2. The `<Extensions><File><Content><![CDATA[...]]>` block is extracted via regex **before** XML parsing — this prevents `fast-xml-parser` from mangling the script content.
3. The remaining XML is parsed into a typed `ParsedData` object.
4. The CDATA script is scanned line‑by‑line:
   - `Remove-AppxPackage` calls → `DebloatItem[]`
   - `reg add` / `powercfg` / `netsh` commands → enabled `SystemTweak[]`
   - `winget install --id ...` → enabled `SoftwarePackage[]`
   - Lines between `# Start here` / `# End here` → `customScripts`
   - Bypass registry commands → `GeneralSettings`
5. The extracted data populates all 13 tab components via `dispatch({ type: 'SET_PARSED_DATA', payload })`.

### Generation (`POST /api/generate`)

1. Each tab's state is passed to `reconstructXML()` or `generateBlankUnattend()`.
2. `buildCDATAScript()` reassembles the PowerShell script:
   - Preserves the **position** of each original CDATA line (comments, formatting).
   - Injects generated commands (bypass reg entries, network config, winget calls, tweaks, OEM wallpaper).
   - For **catalog** debloat items (no original line), fresh `Get-AppxPackage –AllUsers –Name "*name*" | Remove-AppxPackage –AllUsers` commands are appended.
   - Custom scripts are placed between `# Start here` / `# End here`.
3. Dedicated builders generate each `<settings pass="">` block:
   - **windowsPE** — Localization, disk configuration, windows edition
   - **specialize** — RDP enable, static TCP/IP
   - **oobeSystem** — User accounts, OEM branding
4. The `PresetMode` controls output trimming:
   - **`minimal`** — `<Extensions>` CDATA block is omitted entirely, `<UserAccounts>` is omitted.
   - **`default`** — Full XML output with every configured component.
5. The result is served as `autounattend.xml` download.

### CDATA Round‑Trip Safety

The double‑regex extraction approach guarantees that:
- CDATA script formatting (CRLF, indentation, comments) is preserved byte‑for‑byte.
- Special characters (`&`, `<`, `>`, `'`, `"`) inside PS commands are never double‑escaped.
- The regenerated XML re‑wraps the script in exactly the same `<![CDATA[...]]>` wrapper as the original.

---

## Getting Started

### Prerequisites

- **Node.js** 18.17+ (required by Next.js 16)
- **npm** 9+ (shipped with Node)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/unattendforge.git
cd unattendforge

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

### Build for Production

```bash
npm run build
npm start
```

---

## Usage Guide

### 1. Start Screen

Choose **Upload & Edit** to parse an existing `autounattend.xml`, or **Create New File** to start from scratch with cs‑CZ defaults, all HW bypasses enabled, KEEP disk policy, and one Administrator user.

### 2. Configure Modules

Navigate the 13 tabs via the fixed left sidebar. Every change is tracked in the change log and reflected instantly:

- Toggle bypasses, select locales, choose disk strategy, add users with encrypted passwords, pick winget packages with Select All / Deselect All, mark bloatware for removal, tune 15 registry tweaks, configure static networking, set OEM branding, and write custom PowerShell scripts.

### 3. Preview XML

Click **Live Preview** in the sidebar to open a real‑time, syntax‑highlighted view of the generated XML. Copy to clipboard when satisfied.

### 4. Generate & Download

Click **Generate XML** → review the summary modal (change log, stats) → **Download** — a valid `autounattend.xml` is served with a `Content-Disposition` header for your target Windows 11 installation medium.

### Sample File

A `sample-autounattend.xml` is included in the project root. Upload it to explore a pre‑populated configuration.

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── generate/route.ts    # POST — state → autounattend.xml download
│   │   └── parse/route.ts       # POST — file upload → ParsedData JSON
│   ├── globals.css               # Tailwind v4 imports, custom theme vars
│   ├── layout.tsx                # RootLayout, AppProvider, Toasts
│   └── page.tsx                  # UploadZone / Dashboard switch
├── components/
│   ├── Dashboard.tsx             # Responsive shell, 13-tab router
│   ├── Sidebar.tsx               # Desktop fixed + mobile drawer
│   ├── LivePreview.tsx           # Syntax‑highlighted XML preview panel
│   ├── SummaryModal.tsx          # Export summary with change log
│   ├── UploadZone.tsx            # Mode selector (Upload / Create New)
│   ├── Toast.tsx                 # Notification stack
│   ├── CustomSelect.tsx          # Styled dropdown replacing native <select>
│   └── *.tsx                     # 13 individual tab components
├── context/
│   └── AppContext.tsx            # useReducer state, 33+ action types
└── lib/
    ├── types.ts                  # All TypeScript interfaces
    ├── parser.ts                 # parseUnattendXML(), catalog exports
    ├── reconstructor.ts          # reconstructXML(), generateBlankUnattend()
    ├── escape.ts                 # escapeXml(), locale↔inputLocale maps
    └── validation.ts             # validateState() — error/warning/info rules
```

---

## Contributing

PRs are welcome. Please open an issue first to discuss significant changes.

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/amazing-module`)
3. Commit your changes (`git commit -m 'feat: add amazing module'`)
4. Push to the branch (`git push origin feat/amazing-module`)
5. Open a Pull Request

Ensure `npm run build` and `npm run lint` pass before submitting.

---

## License

MIT © 2025 UnattendForge contributors

---

<p align="center">
  <sub>Built with ❤️ for the Windows deployment community.<br>
  Not affiliated with Microsoft Corporation.<br>
  Windows 11 and autounattend.xml are registered trademarks of Microsoft.</sub>
</p>
