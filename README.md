# Operating Systems Dojo

An interactive, local-first operating systems learning lab. Learn through **Understand → See → Predict → Try → Explain → Practice → Revisit**.

## Curriculum (V2 · batch 4)

- 71 lessons in twelve topic groups: introduction (9), processes and CPU scheduling (6), threads and synchronization (6), classic synchronization problems (4), deadlock and concurrency bugs (9), memory virtualization (9), processes and execution (3), input/output systems (7), storage devices and scheduling (8), files and file systems (3), crash consistency and journaling (3), and IPC (4).
- 197 original graded practice checks; 7 original Linux C examples.
- Deterministic browser simulations are illustrative, not actual kernel calls. C programs run separately on Linux.
- Search, topic navigation, multi-source references and browser-local progress. No accounts or backend.
- Original explanations informed by OSTEP, TLPI, the CECS 326 Fall 2026 introduction, processes/threads, deadlock and I/O handouts, and Ritchie & Thompson's 1974 UNIX paper. The exam sheets say there is no required textbook this term. See [CONTENT_MAP.md](CONTENT_MAP.md) and [PROJECT_BRIEF.md](PROJECT_BRIEF.md).

### Batch 2 · Processes and threads

- Six process and CPU scheduling lessons, six thread/synchronization lessons, and four classic synchronization lessons; 49 original graded checks.
- Compare FCFS, SJF, STCF and RR using a step-by-step CPU timeline and per-job response/turnaround metrics. Explore aging, MLFQ, mutexes, condition variables, semaphores, bounded buffers, circular wait, reader/writer admission and priority inheritance.
- Course-only handout locators and OSTEP chapters 4–8, 26–28, 30–31. OSTEP 32 and the dedicated deadlock unit were added in Batch 3; the original assigned case-study papers remain unavailable. The course handout's five-transition question and exact four-condition answer are not fully specified in the supplied sources; see lesson caveats.

### Batch 3 · Deadlock and concurrency bugs

- Nine lessons and 28 original graded checks based on the CECS 326 deadlock handout, OSTEP 32 (v1.20), PostgreSQL lock management and Linux lockdep documentation.
- Directed resource-allocation diagrams, single/multi-instance detection, recovery, Coffman prevention strategies, Banker's vector safety and tentative requests, liveness and atomicity/order bugs.
- PostgreSQL and lockdep are illustrative browser models, not live database or kernel tools. Exam 2 links the full new unit; full exam coverage is not claimed.

### Batch 4 · I/O, storage devices and crash consistency

- 18 lessons and 55 original graded checks based on the CECS 326 I/O handout and OSTEP 36–38, 42, 44. Exam 3 links every new lesson.
- Device interfaces, DMA and isolation, precise interrupts, software stack, buffers/spooling, shared rings and clocks; exact lecture seek queue, flash/FTL, NVMe, RAID and journal recovery.
- Visual disk head path, flash map, RAID stripes and journal durability. SCAN endpoint and URE arithmetic assumptions are explicit; lecture incident claims are contextual, not independently verified. No real devices or privileged services are accessed.

### Course review tools

- Exam review roadmap: maps all three CECS 326 exam sheets to current lessons and explicitly marked pending topics. Includes assigned public reading links transcribed from the sheets; linked readings are not automatically ingested.
- Roadmap lesson progress: completed (all graded checks passed), in progress (some passed), or not started (none passed). Each exam shows unique linked graded core lessons completed; optional-only lessons have individual indicators but do not inflate the exam total. The existing browser-local progress store is reused, so previously passed checks are retained. Completion is independent of source coverage and does not certify exam mastery.
- Optional command-line supplements: searchable UNIX/Linux and Ubuntu Server guides with ungraded self-checks. Separate from core navigation, exam review and progress. Ubuntu's April 2020 sheet is historical; commands are illustrative and not executed by the app.

## Local development

Use Node.js 22 (at least 22.12) and npm; `.nvmrc` declares the major version. Use the committed npm lockfile.

```sh
npm ci
npm run dev
```

Before pushing a change:

```sh
npm run validate
npm test
npm run typecheck
npm run build
npm run preview -- --port 4173 --strictPort
```

The preview serves the built `dist/` directory. To reproduce the optional Chromium smoke check, with preview running in another terminal:

```sh
npm install --no-save --package-lock=false playwright@1.55.0
npx playwright install chromium
node scripts/browser-smoke.mjs
```

Linux CI uses the version-matched official Playwright image with browser OS dependencies preinstalled. See [examples/README.md](examples/README.md) for native C instructions.

## Architecture and expansion

| Path | Responsibility |
|---|---|
| `src/data/curriculum.json` | Source collections, unique source IDs, and ordered topic groups |
| `src/data/lessons.json` | Stable lesson IDs, original content, source/locator lists, question IDs and optional C example |
| `src/data/challenges.json` | Stable original question IDs and feedback |
| `src/data/exam-roadmap.json` | Exam scope, assigned links, coverage and planned topics |
| `src/data/cli-supplements.json` | Optional guides and ungraded self-checks |
| `src/lib/curriculum.mjs` | Pure structural and cross-reference validation |
| `src/lib/lesson-progress.mjs` | Derive lesson completion and deduplicated exam summaries from passed question IDs |
| `src/lib/simulator.mjs` | Common state/transition facade and domain registry |
| `src/lib/simulations/` | Foundations, CPU scheduling, threads, classic synchronization, deadlock, concurrency bugs, I/O, storage, crash consistency, memory, filesystem, process and IPC domain implementations |
| `src/App.tsx` | Learning interface and browser progress |
| `tests/`, `scripts/` | Validation, unit and browser checks |

See [CURRICULUM_GUIDE.md](CURRICULUM_GUIDE.md) for a new-content checklist. Raw course materials remain private; public citations do not require TaskBoard access. Follow [GITHUB_BEST_PRACTICES.md](GITHUB_BEST_PRACTICES.md).

## Deploy to Vercel (human operator)

Import this repository, select production branch `main`, framework Vite, Node.js 22.x, root directory repository root, install command `npm ci`, build command `npm run build`, output directory `dist`. The checked-in `vercel.json` supplies the framework, commands, output and SPA rewrite. No environment variables or secrets are required. Progress is stored per browser and origin, so a new deployment URL starts with separate local progress.

Before importing, verify the latest [GitHub Actions run](https://github.com/WinstonTa/Operating-Systems-Dojo/actions?query=branch%3Amain) at the intended SHA. After deployment, open the actual Vercel URL and test navigation, one simulation, practice persistence, a source link and mobile navigation. A CI build or local preview does not prove the live site is deployed.

## Verification

[Verify Dojo](.github/workflows/verify.yml) performs npm clean install, curriculum validation, unit tests, typecheck, production build, HTTP asset smoke, Chromium interaction smoke, and compilation/execution of all seven native Linux examples. Check actual results for the exact SHA; no live deployment is claimed.
