# Operating Systems Dojo — V2 Project Brief

## Goal
A course-wide operating systems learning lab combining conceptual models and Linux programming, using the existing 19 lessons as a stable foundation.

## Scope
The approved baseline is the 12 OSTEP and 7 TLPI supplied chapters in [CONTENT_MAP.md](CONTENT_MAP.md), with 38 original practice checks, 19 simulations and seven original C examples. Refactoring does not add unprovided chapters. New lecture material will be inventoried privately and mapped before ingestion. Exclusions: redistribution of instructor/textbook exports, arbitrary native code execution in the browser, account storage and backend integrations.

## User decisions
- Public static React/TypeScript/Vite app, Vercel-ready; deployment by the human operator.
- Private TaskBoard for source inventory and coordination, public Dojo for product code and original educational content.
- Preserve stable lesson and question IDs, progress key and existing learning flow.
- Small reviewable commits directly to app main during the authorized rapid development period; follow GITHUB_BEST_PRACTICES.md.
- No Supabase, Master-Memory or live agent bus without authorization.

## Product contract
Versioned curriculum manifest with unique source IDs and ordered topic groups, multiple public citations per lesson, explicit source locators, extensible integrity checks, independent simulator domains, localStorage progress and no runtime secrets. Browser models are not Linux system calls. Original C examples run on Linux.

## Acceptance
All existing content remains reachable; manifest validates coverage and relationship integrity without a fixed chapter count; simulator actions are registered and tested; source citations are public; clean install, typecheck, production build, preview smoke, browser smoke and Linux C compile/run checks are recorded against the exact commit. Vercel configuration is prepared, not deployed.
