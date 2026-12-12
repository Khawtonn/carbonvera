# CarbonVera

A React web app that helps small businesses keep a yearly record of their shipping emissions (HCDE 438 final project, Khawton Kasetcharoenkit).

**Live app:** https://carbonvera-aeefc.web.app

## Who it is for

Small businesses (online sellers, makers, small importers) whose customers or partners ask for their shipping emissions, but who have no simple way to track them.

## Features

- **Accounts:** sign up, log in, and sign out with Firebase Authentication. Each user only sees their own data (Firestore security rules).
- **Shipments:** add a shipment (date, product, supplier, mode, weight, from, to). The app looks up the road distance and estimates its CO2e, then saves it to Cloud Firestore. Shipments can be deleted.
- **CSV import** *(agentic phase)*: upload a spreadsheet or carrier report. The app matches its columns automatically (e.g. "Ship Date", "Vendor", "Weight (lbs)"), lets you fix any match, previews the rows and explains any that will be skipped. Pounds are converted to kg and carrier wording like "LTL truck" becomes "Ground". Rows that already have a CO2e value (like CarbonVera's own CSV export) are imported without any API calls.
- **Overview:** the yearly total with an everyday comparison (car miles), progress toward a yearly goal the user can edit, an emissions chart (daily / weekly / monthly), the share of emissions by mode, and the most recent shipments.
- **What if?:** pick a group of shipments and a different shipping mode, and see how much the emissions would change.
- **Insights:** key findings plus breakdowns by supplier (including CO2e per kg shipped, for a fair comparison) and by mode.
- **Compare suppliers for the same product** *(agentic phase)*: for a product bought from two or more suppliers, bars show each supplier's CO2e per kg shipped, and the app estimates how much would be saved if all of it came from the lowest-emission supplier.
- **Report:** a yearly summary, an explanation of how each figure was calculated, and **CSV export**.
- **Carbon price slider** *(agentic phase)*: on the Report page, choose a price per tonne of CO2e (or a preset, including the US EPA's 2023 social cost of carbon, $190) to see what the year's shipping emissions would cost in dollars, overall, per shipment and by mode. It is clearly labeled as an **assumption**, not a real bill.
- **Printable PDF report** *(agentic phase)*: "Print / Save as PDF" turns the Report page into a clean document (no navigation or buttons, with who it was prepared for and the date). It includes tables by mode, by supplier and for every shipment, and the browser's print dialog saves it as a PDF named like `CarbonVera-2026-emissions-report.pdf`.
- **Redesign** *(agentic phase)*: a design system from the ui-ux-pro-max skill ("data-dense dashboard" style, a Climate Tech green palette adjusted so every text color passes WCAG AA, Lexend + Source Sans 3 fonts). It adds a leaf logo, pill tabs with 44px touch targets, card shadows, color-coded mode chips, red-outlined Delete buttons, keyboard-scrollable tables, and support for "reduce motion".
- **Responsive:** works on phones and desktops. It was checked for accessibility with axe and WAVE (Day 17).

## Built with

- React 19 + Vite, React Router, Recharts (charts), date-fns (dates)
- Firebase: Authentication, Cloud Firestore, Hosting
- [Climatiq API](https://www.climatiq.io): CO2e estimates using US EPA freight emission factors
- [OpenRouteService](https://openrouteservice.org) (now hosted by HeiGIT at `api.heigit.org`): city lookup and road distances
- Playwright: automated tests

### Technical design

![How CarbonVera works: the React app talks to Firebase (Authentication, Firestore, Hosting) and to two web APIs (OpenRouteService for distance, Climatiq for CO2e)](docs/technical-design.png)

The diagram source is [docs/technical-design.html](docs/technical-design.html) (open it in a browser). It uses the same colors and fonts as the website.

### Change from the proposal: Carbon Interface → Climatiq

The proposal planned to use the Carbon Interface API. Its sign-up did not work (the confirmation email never arrived, and the resend page returned a server error), so I switched to Climatiq. Climatiq's free plan does not include its freight endpoint, so CarbonVera uses Climatiq's general estimate endpoint with official US EPA freight emission factors for each mode (truck, rail, cargo ship, air freight). OpenRouteService also moved its API to `api.heigit.org` during the project.

## Run it locally

1. Install [Node.js](https://nodejs.org), then install the packages:
   ```
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your own keys (the file says where to get each one):
   - a Firebase web app config (with Authentication → Email/Password and Cloud Firestore turned on)
   - a Climatiq API key
   - an OpenRouteService (HeiGIT) API key
3. Start the app:
   ```
   npm run dev
   ```
   Then open http://localhost:5173.

### Firestore security rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /shipments/{shipment} {
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow read, update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    match /goals/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### Tests

```
npm test
```

This runs the Playwright tests in `tests/` at desktop and phone size. They use the installed Google Chrome app (`channel: 'chrome'` in `playwright.config.js`).

### Deploy

```
npm run build
npx firebase-tools deploy
```

## Test data

The [`test-data`](test-data) folder has two made-up CSV files for trying the CSV import on the Shipments page:

- **`carbonvera-test-shipments.csv`**: 50 shipments from a pretend Seattle shop across 2025 and 2026, with carrier-style column names (Ship Date, Vendor, Gross Weight (lbs)…), weights in pounds, and mixed date formats. CO2e and distance are already filled in (from the same EPA factors), so **importing it makes no API calls**. In 2026 several suppliers move from Air to Ocean or Rail, so CO2e per kg shipped drops about 72%, and three products come from more than one supplier for the supplier comparison.
- **`carbonvera-test-api.csv`**: 6 rows without CO2e. 4 go through OpenRouteService and Climatiq (about 4 Climatiq calls), and 2 are broken on purpose to show the "will be skipped" messages.

## Known limitations

- **API keys in the browser:** Vite builds the `.env` values into the public JavaScript. The Firebase config is meant to be public, because the security rules protect the data. The Climatiq and OpenRouteService keys can be seen by anyone who opens the site, though, and could use up their free quotas. A real product would call these APIs from a server (for example, a Cloud Function).
- **Estimates, not measurements:** CO2e is weight × distance × an average EPA factor for the mode. Routes that cross an ocean use the straight-line distance.
- **City names:** the distance comes from the first match for each city name, so a vague name (e.g. "Portland") may pick the wrong city. Adding the state or country helps.

## How AI was used, and what the code labels mean

I built this project with Claude Code in two phases. Every piece of AI-written code is labeled in a comment, so you can see who wrote what.

### Phase 1: guided mode (commits starting with `[Pre-agent]`, up to the `pre-agentic-features` tag)

I used Claude Code as a tutor. For each new pattern from the class materials, I wrote the first version myself, with hints that pointed me to the matching course slides. Claude then checked my code and wrote only the repetitive parts that follow my pattern.

| Label in the code | Meaning |
|---|---|
| no label, or "written by Khawton" | Written by me |
| `(Claude Code, guided mode)` | Written by Claude, repeating a pattern I wrote first from the class materials (e.g. the same loop, table, or form field for another value) |
| `Suggested by Claude ...` | A feature or technique **not covered in the class materials**. The comment says why it was added and, when there is one, which slide it relates to |

### Phase 2: agentic mode (commits starting with `[Agentic]`, after the `pre-agentic-features` tag)

I used Claude Code as an agentic coding tool for the extra-credit features.

| Label in the code | Meaning |
|---|---|
| `(Claude Code, agentic)` | Planned and written by Claude from my prompt. I reviewed and tested it |
| `(Claude Code, agentic) changed:` | An existing part (mine or from Phase 1) that the agent changed, with a note on what changed |
