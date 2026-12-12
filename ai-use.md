# AI Use Documentation

This file is the AI use statement for my HCDE 438 final project, CarbonVera (FP3).

## Short statement

I used Claude Code (Anthropic) throughout this project, in two phases.

- **Phase 1, guided mode** (commits marked `[Pre-agent]`, up to the tag `pre-agentic-features`): I used Claude as a tutor. For each pattern from the class materials, I wrote the first version myself, using hints that pointed to the matching course slides. That covers Firebase login and signup, the log-in check, saving, loading and deleting shipments in Firestore, useState forms, loops and tables. Claude checked my code, explained my errors, and wrote the repetitive parts that follow my pattern. Those parts are marked `(Claude Code, guided mode)` in the code. A few things the app needed are not in the class materials, and Claude wrote those; they are marked `Suggested by Claude`. They include the Climatiq and OpenRouteService API calls, getDoc/setDoc for the goal, the CSV download, and the one-call What if? calculation.
- **Phase 2, agentic mode** (commits marked `[Agentic]`, after the `pre-agentic-features` tag): I used Claude Code as an agentic tool for the extra credit. It built my four FP1 stretch goals (CSV import with column matching, a supplier comparison, a printable PDF report, a carbon price slider), a redesign made with the ui-ux-pro-max skill, larger text, and a fix to the Overview totals. That code is marked `(Claude Code, agentic)`.

Outside the code:
- **FP1:** I used an AI assistant to brainstorm, compare APIs, draft the proposal outline, and create the mockup images.
- **FP2 and FP3:** Claude helped me plan the project and draft the FP2 check-in and presentation script. It also drafted the FP3 scope-change paragraph and the extra-credit paragraph, which I rewrote in my own words.
- **Diagram and test data:** Claude drew the technical design diagram (`docs/`) and made up the CSV test data (`test-data/`).
- **Video:** Claude helped me plan the script, and I rewrote it in my own words and recorded all of the narration myself. Claude then made the visuals: the intro, title and closing cards, and a recording of the app on the live site using a separate demo account. It also made a demo dataset so that the app's numbers match what I say, and combined my 12 voice clips and the visuals into one video. The background music is my own addition.

I reviewed and tested all AI-written code myself, on localhost and on the deployed site.

---

## Option B: I used AI

### 1. Chat transcripts

#### Transcript 1

Tool: Claude Code (Claude). One chat session for the whole final project, from planning (12/5/2026) to FP3.

Full exported transcript: [ai-transcript-1.md](./ai-transcript-1.md)

Claude's internal tool calls are left out of the transcript. API keys, login links and my email address are redacted.

#### Other AI use

For FP1 I used an AI assistant to brainstorm, compare APIs, draft the outline, and make the two mockup images in the proposal. I wrote the final proposal text myself and checked the API details against each provider's documentation.

### 2. Modifications I made to the AI output

From the start I asked Claude to guide me instead of writing the class-material code for me. For each new pattern, it gave me a TODO list with hints and slide numbers, I wrote the code, and then it checked my work. All Claude-written code is labeled in comments; the label key is in the [README](README.md#how-ai-was-used-and-what-the-code-labels-mean).

- AI output: Project plan, and the split into a guided phase and an agentic phase with a git tag between them (Transcript 1)
  - What I changed: I decided the split myself after talking to the professor ("agentic = not in the class materials"). I chose to keep Insights and Report in the core app and to use the FP1 stretch goals and a redesign for the agentic part.
  - How I tested it: Checked that the tags `pre-agentic-features` and `agentic-features` are on GitHub, and that the commits use the `[Pre-agent]` / `[Agentic]` prefixes.

- AI output: Hints for login and signup with Firebase Authentication, the log-in check, and the Shipments form, saving and listing in Firestore (Transcript 1)
  - What I changed: I wrote the first version of each pattern myself from the hints and slides. Claude repeated my pattern on the other pages (for example, the heading on the logging-in and logged-out screens).
  - How I tested it: Created an account, logged in and out, added shipments, and checked that they appeared in the Firestore console under my user id.

- AI output: Hints for the saving and error states and for `deleteShipment` (Transcript 1)
  - What I changed: I wrote the `saving` and `formError` states, the conditional button text, and `deleteShipment`. My first `deleteDoc` call had a parenthesis in the wrong place (`doc(db, "shipments"), id`), which caused an "invalid document reference" error. Claude explained the error and I fixed it to `doc(db, "shipments", id)`.
  - How I tested it: Added and deleted shipments and watched them disappear from the table and from Firestore.

- AI output: Overview on real data: the total, the share by mode, and the goal (Transcript 1)
  - What I changed: I wrote the `totalKg` loop. I first put it inside `useEffect` with a JSX prop inside the loop; Claude explained why that was wrong and moved it. I wrote `saveGoal` with `setDoc`, and Claude repeated the loop pattern for the share by mode. Later, in the agentic phase, Claude fixed a bug where "Emissions in 2026" added every year together.
  - How I tested it: Compared the Overview numbers with the Report page for the same year after importing the test data.

- AI output: What if? panel, using one Climatiq call with tonne-km (Transcript 1)
  - What I changed: I wrote `calculate()` myself from the TODO steps. Claude wrote the result display. The idea of making one API call for all selected shipments was suggested by Claude to save quota, and it is labeled.
  - How I tested it: Picked the Air shipments, switched to Ocean, and checked that the result made sense (a large drop).

- AI output: Insights and Report pages (Transcript 1)
  - What I changed: On Insights I wrote the supplier loop as pseudo-code. Claude fixed it so it groups by `bySupplier[s.supplier]`, and repeated it for mode and month. On Report I wrote the CSV rows, and Claude added the Blob download, labeled `Suggested by Claude`.
  - How I tested it: Switched years on the Report page and opened the exported CSV in a spreadsheet.

- AI output: Accessibility fixes and Playwright tests (Transcript 1)
  - What I changed: I ran WAVE myself and sent the results. Claude fixed the contrast, the empty table header and the small text. I wrote the first Playwright test myself. My first try had `await.page` and used `getByLabel` for a link; after Claude explained both, I fixed them to `getByRole('link', { name: 'log in' })`. Claude wrote the second test and the rest following my pattern.
  - How I tested it: Ran `npm test` until all tests passed, and ran WAVE again.

- AI output: Deployment steps and the README (Transcript 1)
  - What I changed: I ran the Firebase commands myself. When I pasted two commands together, the setup ran in the wrong mode and created the wrong files, and Claude fixed the config. Claude wrote the README from the project; I checked it.
  - How I tested it: Opened https://carbonvera-aeefc.web.app and logged in.

- AI output: Agentic phase: CSV import, supplier comparison, printable PDF report, carbon price slider, redesign, larger text (Transcript 1)
  - What I changed: I chose the features (my FP1 stretch goals) and the order. I asked for one commit and push per feature, and I asked for bigger text after seeing the redesign. Claude wrote this code with tests; it is all labeled `(Claude Code, agentic)`.
  - How I tested it: Imported the test CSV files, checked the import preview and the skipped-row messages, and tried the supplier comparison, the slider, Print / Save as PDF and the phone view. Everything passed, and then I deployed.

- AI output: Technical design diagram, CSV test data, scope-change paragraph, extra-credit paragraph (Transcript 1)
  - What I changed: I asked Claude to redraw my FP2 diagram in the website's style, with Climatiq instead of Carbon Interface. I rewrote the paragraphs in my own words before submitting.
  - How I tested it: Checked the diagram against how the app works, and used the test data to test the import.

- AI output: Demo video visuals and editing (Transcript 1)
  - What I changed: I wrote and recorded the narration myself, in 12 clips, and asked for a calm style without too much animation. After the first version, I noticed that the numbers on screen did not match what I said, because my own account had extra shipments I had entered by hand. Claude then made a demo dataset (`carbonvera-demo-video-shipments.csv`) that gives the numbers in my script, imported it into the demo account, and recorded the app again. The app calculates every number in the video from that data; nothing was typed onto the screen. I added the background music myself.
  - How I tested it: Watched the whole video and checked that each number on screen (1,606 kg, 4,016 miles, 75%, 93%, 1,484 kg) matches my narration.

### 3. How AI helped my learning

In this project I used AI as a **tutor first and a coding agent second**, and I kept the two separate on purpose.

- **Learning the patterns by writing them once:** For every pattern from class (Firebase Auth, Firestore reads and writes, state, loops, tables, Playwright), I wrote the first version myself, with hints that pointed to the slide that covers it. Claude only repeated a pattern after I had written it, so I understood each part of the core app.
- **Learning from my mistakes:** Most of my learning came from my own bugs: the wrong `doc()` reference, a loop placed inside `useEffect`, `await.page`, and the wrong locator in a test. Claude explained why each one broke instead of only fixing it.
- **Seeing what is beyond the class:** The `Suggested by Claude` labels showed me which parts of the app went beyond what we learned, like calling outside APIs and Blob downloads. I could read them and ask about them.
- **Seeing how an agent works:** In the agentic phase I watched how an agent plans a feature, writes tests, checks accessibility and commits each step. I also saw why I still need to test it myself: running the app with real data made the Overview total bug obvious.
- **What I did myself:** I wrote the core patterns, made the design and scope decisions, ran WAVE, did the final testing, committed the pre-agent work, and wrote the final versions of my FP3 text.
