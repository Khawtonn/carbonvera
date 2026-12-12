# CarbonVera

A React web app that helps small businesses keep a yearly record of their shipping emissions (HCDE 438 final project, Khawton Kasetcharoenkit).

<!-- Setup steps, deployed link, and API notes will be added before submission. -->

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
