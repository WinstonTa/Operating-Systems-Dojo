# Operating Systems Dojo — V2 Project Brief

## Goal
A course-wide operating systems learning lab combining conceptual models and Linux programming, using the original 19 lessons as a stable foundation and expanding in verified course-material batches.

## Scope
The approved baseline is the 12 OSTEP and 7 TLPI supplied chapters in [CONTENT_MAP.md](CONTENT_MAP.md), with 38 original practice checks, 19 simulations and seven original C examples. Batch 1 adds 9 foundational lessons and 27 original checks using the supplied OSTEP intro, UNIX paper and lecture handout (28 core lessons, 65 checks total). Batch 2 adds 16 process, CPU scheduling, threads and classic synchronization lessons with 49 original checks (44 core lessons, 114 checks total), using the course handout and ten OSTEP chapters. Batch 3 adds 9 deadlock and concurrency-bug lessons and 28 original checks (53 lessons, 142 checks total), using the deadlock handout, OSTEP 32 v1.20 and two official online documents. Batch 4 adds 18 I/O and storage lessons and 55 original checks (71 lessons, 197 checks total), based on the course I/O handout and OSTEP 36–38, 42, 44. Unprovided primary papers remain pending. Three exam sheets establish scope and reading links, not proof of completed coverage. Two CLI guides are optional separate resources, outside graded progress. Unprovided full readings and lecture-specific answers remain pending. New lecture material will continue to be inventoried privately and mapped before ingestion. Exclusions: redistribution of instructor/textbook exports, arbitrary native code execution in the browser, account storage and backend integrations.

## User decisions
- Public static React/TypeScript/Vite app, Vercel-ready; deployment by the human operator.
- Private TaskBoard for source inventory and coordination, public Dojo for product code and original educational content.
- Preserve stable lesson and question IDs, progress key and existing learning flow.
- Small reviewable commits directly to app main during the authorized rapid development period; follow GITHUB_BEST_PRACTICES.md.
- No Supabase, Master-Memory or live agent bus without authorization.

## Product contract
Versioned curriculum manifest with unique source IDs and ordered topic groups, multiple public citations per lesson, explicit source locators, extensible integrity checks, independent simulator domains, localStorage progress and no runtime secrets. Browser models are not Linux system calls. Original C examples run on Linux.

## Acceptance
All existing content remains reachable; manifest validates coverage and relationship integrity without a fixed chapter count; simulator actions are registered and tested; source citations are public or explicitly marked course-only; clean install, typecheck, production build, preview smoke, browser smoke and Linux C compile/run checks are recorded against the exact commit. Vercel configuration is prepared, not deployed.
