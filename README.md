# CIN Checker

A clean, modern web application for validating the format and decoding the structure of Indian 21-character **Corporate Identification Numbers (CIN)**.

> **Important Scope Notice:** CIN Checker validates **format and structure only**. It does not connect to the Ministry of Corporate Affairs (MCA) database and cannot verify whether a company exists, is active, or matches a specific legal name.

---

## What This Project Does

Users can enter any Indian Corporate Identification Number (CIN) to:

- Check whether the string follows the official 21-character MCA format.
- View a structured breakdown of all six encoded components.
- Receive clear, plain-English diagnostics explaining *exactly* what is wrong when an input is invalid (instead of a generic `"Invalid CIN"` message).
- Browse an interactive anatomy guide and searchable reference tables for Indian state/UT codes and company type classifications.

---

## Why I Built It

I built **CIN Checker** as an internship assignment to practice designing a clean, maintainable, real-world software utility. Working with Indian corporate identifiers often involves spotting subtle typos (like an extra digit, an outdated state code, or an invalid company type). Separating pure TypeScript validation logic from a polished React interface demonstrates clear architecture, thorough edge-case handling, and honest user communication.

---

## Main Features

- **Interactive 21-Character Input:** Live character counter, automatic uppercase visual preview, instant separator warning when spaces or symbols are typed, and a real-time 6-segment structure ruler.
- **Detailed Format Validation & Diagnostics:** Checks length, spaces, special/non-ASCII characters, listing status, industry digits, state/UT codes, incorporation year range, company type codes, and registration digits. Reports the exact position, expected rule, and received value for every issue.
- **Structured Decoding:** Displays all six CIN parts in an interactive segment strip and clean breakdown cards (clicking any segment highlights its corresponding detail card).
- **Copy Results:** Exports a clean plain-text validation report to the clipboard, with fallback handling and clear copied/error feedback.
- **Example CIN & Invalid Test Mode:** Quickly cycle through 5 illustrative valid CIN formats, or load an intentional multi-error sample to inspect how diagnostics behave.
- **Clear Button with Focus Management:** Resets the input and results smoothly and returns keyboard focus to the input field.
- **Recent Validation History:** Automatically saves checked CINs in browser `localStorage` (up to 20 deduplicated entries), with **All / Valid / Invalid** filter tabs, live search, one-click reload, per-item delete, and a two-step inline **Clear history** confirmation.
- **CIN Structure Guide & Code Reference:** Interactive anatomy diagram (`L 17110 MH 1973 PLC 019786`), key distinctions (format check vs. live verification, CIN vs. LLPIN, when a CIN changes), and searchable tables for **10 MCA company types** and **39 state/UT/legacy codes**.
- **Responsive Design & Accessibility:** Built around a navy blue, sapphire blue, white, and orange palette that adapts cleanly from 320px phones to laptops and desktop screens, with keyboard-accessible interactive controls, visible focus rings, `aria-pressed` states, and `prefers-reduced-motion` support.

---

## Technologies Used

- **React 19** — Component-based UI and hooks
- **TypeScript 7** — Strict static typing across validation logic and UI
- **Vite 8** — Fast development server and production bundler
- **Tailwind CSS v4** (`@tailwindcss/vite`) — Utility-first responsive styling and custom theme tokens
- **Lucide React** — Clean, consistent interface icons
- **Google Fonts** — `Plus Jakarta Sans` (headings), `Public Sans` (body), and `IBM Plex Mono` (tabular CIN strings & codes)
- **Browser `localStorage` & Clipboard API** — Client-side history persistence and report copying

---

## How CIN Validation Works

The validation engine lives in `src/utils/cinValidator.ts` with zero React or DOM dependencies, making it easy to read, reuse, or unit test independently.

### Step-by-Step Pipeline

1. **Normalization & Transparency:** Outer whitespace is trimmed and lowercase letters are converted to uppercase. Whenever trimming or case conversion happens, a helpful note is included in the results.
2. **Global Format Checks:**
   - Rejects empty or whitespace-only inputs.
   - Detects internal spaces/tabs and unsupported non-alphanumeric symbols independently (so mixed inputs report both errors).
   - Verifies the input is strictly **21 characters** long, reporting exactly how many characters are missing or extra (and calling out trailing extra characters beyond position 21).
3. **Position-Based Component Extraction:** If spaces or symbols are present, individual segments are inspected against the cleaned alphanumeric characters so separators do not cause confusing shifted-index errors.
4. **Six-Segment Rule Verification:**

| Position | Length | Component | Validation Rule |
| :--- | :--- | :--- | :--- |
| `1` | 1 | **Listing Status** | Must be `L` (Listed) or `U` (Unlisted). |
| `2–6` | 5 | **Industry Code** | Must be 5 ASCII digits (`0–9`). Prefix digits `1–2` are matched against 60 standard NIC-2004 divisions for context. |
| `7–8` | 2 | **State / UT Code** | Must be 2 uppercase letters matching the 39 supported MCA state, union territory, or legacy codes (including `TG`/`TS`, `UR`, `DD`/`DN`, and `OR`). |
| `9–12` | 4 | **Incorporation Year** | Must be 4 ASCII digits between `1850` and the current calendar year (flags earlier and future years clearly). |
| `13–15` | 3 | **Company Type** | Must be 3 uppercase letters matching standard MCA ownership codes (`PTC`, `PLC`, `GOI`, `SGC`, `NPL`, `FTC`, `GAP`, `GAT`, `FLC`, `ULT`). |
| `16–21` | 6 | **Registration Number** | Must be 6 ASCII digits (`0–9`). All-zero numbers (`000000`) pass format rules with a placeholder caution note. |

5. **Result Object & Copy Formatter:** Returns a structured `CinValidationResult` containing overall status, all six `CinSegmentResult` objects, detailed `errors`, helpful `warnings`, optional `decoded` summary, and an ISO timestamp. `formatResultsForCopy()` turns that result into a readable plain-text report.

---

## How the Application Is Structured

```text
├── index.html                        # HTML entry point, meta tags, and Google Fonts
├── package.json                      # Dependencies and npm scripts
├── vite.config.ts                    # Vite + React + Tailwind configuration
├── tsconfig.json                     # TypeScript compiler configuration
└── src/
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind v4 import, theme tokens, animations
    ├── App.tsx                       # Top-level state orchestration & layout
    ├── types/
    │   └── cin.ts                    # Shared TypeScript interfaces and types
    ├── utils/
    │   ├── cinReference.ts           # Listing, state/UT, company type, NIC & example tables
    │   ├── cinValidator.ts           # Pure CIN validation, decoding & copy-report logic
    │   └── historyStorage.ts         # Safe localStorage helpers for recent checks
    └── components/
        ├── Header.tsx                # Deep navy 3-zone navbar + mobile menu
        ├── CinInputCard.tsx          # Hero section, CIN input, live ruler & action buttons
        ├── ValidationResults.tsx     # Verdict banner, diagnostics, copy button & breakdown
        ├── ValidationHistory.tsx     # Filterable, searchable history with inline clear confirm
        ├── CinStructureGuide.tsx     # Interactive anatomy diagram & searchable MCA tables
        └── Footer.tsx                # Structured navy footer with scope disclaimer
```

---

## How to Install and Run Locally

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (included with Node.js)

### Steps

1. Clone or download the repository and open the project folder:
   ```bash
   git clone <your-repository-url>
   cd <project-folder>
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The app will start on `http://localhost:3000`.
4. Optional commands:
   ```bash
   npm run lint      # Run TypeScript type checking (tsc --noEmit)
   npm run build     # Build optimized production bundle into dist/
   npm run preview   # Preview the production build locally
   npm run clean     # Remove build artifacts
   ```

---

## Testing Performed

Validation logic, reference data, TypeScript integrity, and UI responsiveness were verified across the following checks:

- **Full Reference Matrix Test (`npx tsx`):**
  - All **39** state/UT/legacy codes decoded with exact matching names and no duplicates.
  - All **10** MCA company type codes decoded accurately with no duplicates.
  - All **60** NIC-2004 two-digit industry divisions matched cleanly.
  - All **5** illustrative example CINs validated with zero errors and zero warnings.
- **Edge-Case & Negative Input Tests:**
  - Correctly formatted CINs (listed, unlisted, public, private, government, Section 8, foreign subsidiary).
  - Too short (`1`, `8`, `15`, `20` chars) and too long (`22`, `23` chars with trailing extra character detection).
  - Lowercase and mixed-case inputs (normalized with transparent warning notes).
  - Leading/trailing spaces, internal spaces, tabs, and whitespace-only strings.
  - Incorrect/unknown letter state codes (`XX`, `ZZ`, `IN`) and numeric state codes (`M1`, `12`).
  - Invalid listing status prefixes (`A`, `P`, `M`, `1`).
  - Invalid years (`0000`, `1849`, `2027`, `2099`, `19A3`, `ABCD`) and boundary years (`1850`, current year).
  - Missing digits in industry code, year, and registration number, plus `000000` placeholder caution.
  - Special and non-ASCII characters (`-`, `_`, `@`, `/`, `.`, `#`, `$`, `₹`), including mixed spaces + symbols together.
  - Rejected LLPIN format (`AAA-1234`) with accurate length and character diagnostics.
- **Static & Build Checks:**
  - `tsc --noEmit` (including `--noUnusedLocals --noUnusedParameters`) — passed with zero errors or unused code.
  - `vite build` — production build succeeded cleanly.
  - Code audit for dead handlers, `alert`/`confirm`, raw HTML injection, clipboard fallback/timeout handling, and mobile layout spacing (fixed overlapping negative margins in the decoded component grid and refined 320px input tracking).

---

## Current Limitations

- **Format Check Only:** Does not connect to the Ministry of Corporate Affairs (MCA) API or any official registry. A validly formatted CIN does not guarantee that a real company is registered or active.
- **NIC Division Lookup Coverage:** Industry decoding matches two-digit prefixes against a curated **NIC-2004** division map. Some newer NIC-2008 prefixes may pass format validation as 5 digits with an informational note instead of a mapped label.
- **Local-Only History:** Validation history is stored solely in the user's browser via `localStorage` (maximum 20 entries). It does not sync across devices or browsers and resets if site storage is cleared.
- **Illustrative Examples:** The built-in example CINs demonstrate valid format patterns rather than live verified company records.
- **Single-CIN Input:** Checks one CIN at a time; bulk upload or CSV validation is not included.

---

## Possible Future Improvements

- **Official Registry Integration:** Connect to an authorized MCA / government-approved API via a secure backend proxy to verify live company names, active/struck-off status, and registered office addresses.
- **Bulk CIN Validation:** Allow uploading a CSV/Excel file or pasting multiple CINs to validate in batches and export a results spreadsheet.
- **Automated Test Suite:** Add Vitest unit tests and Playwright end-to-end tests into `package.json` for continuous regression testing.
- **LLPIN Support:** Add a dedicated mode to detect and validate 8-character Limited Liability Partnership Identification Numbers (LLPIN).
- **Expanded NIC-2008 Sub-Class Lookup:** Map full 5-digit industry codes instead of only two-digit division prefixes.
- **Export Options:** Support downloading individual validation reports as PDF or JSON in addition to clipboard copy.
