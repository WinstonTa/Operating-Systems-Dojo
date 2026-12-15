# Curriculum contributor guide

The manifest is the authoritative ordering and provenance registry. Never reuse an existing ID for a different concept or question; stable IDs preserve saved progress.

## Adding a source
Add a collection if needed (unique ID, title, shortTitle, authors, edition, public URL). Add a source entry with a globally unique ID, collection ID, title, chapter identifier where appropriate, and a public HTTPS reference or an explicitly course-only source. For lecture-only sources without redistribution permission, use a public course/catalog or bibliographic landing page if available and accurately describe its limits; never point to private TaskBoard or fabricate a URL. If no appropriate public reference exists for course-only material, use `url: null` and `access: "course-only"`; the app displays a course-copy notice rather than a false public link. Multiple textbooks may share chapter numbers. Do not include original private files or full copyrighted chapters.

## Adding a lesson
1. Inventory and map approved material privately; mark verified pages, sections and excluded content.
2. Add a lesson to lessons.json with a unique stable ID, title, eyebrow, objective, concept, example, prediction, answer, lab, takeaways, challengeIds, sample (C basename or null), sourceType and references (sourceId plus verified locators).
3. Add the lesson ID to exactly one topic group in curriculum.json. Keep lesson array order consistent with the flattened group order. A lesson may cite several sources.
4. Add at least two original challenges in challenges.json with unique IDs, lessonId, options, answer (zero-based index), hint and explanatory feedback. Preserve historical IDs.
5. Register the lesson's simulation in its domain module (or add a domain to the registry). Design a deterministic initial state and actions; include positive, negative and boundary tests. Optional C examples belong in examples/ with Linux instructions and cleanup.
6. Update CONTENT_MAP.md and any relevant public docs. Run validation, tests, typecheck, build, browser and applicable Linux checks. Commit one coherent change and cite actual evidence.

The current interface expects every lesson to have an interactive scenario. A new lesson without one requires an intentional change to both UI and validation, not a silent placeholder. Future configurable labs, exercise formats and finer lesson hierarchies are follow-on features, not prerequisites for using the current manifest.

## Exam roadmap and optional resources

Update exam-roadmap.json as each approved topic is implemented: map stable lesson IDs and keep the distinction between partial coverage, planned topics and optional readings. Preserve exact assigned public links when provided, but don't treat a linked title as read. A future fully-covered status requires reviewed evidence and corresponding tests. Do not insert optional CLI guides into lessons.json, challenges.json, the simulation registry or course progress; cli-supplements.json is intentionally separate. Add data validation and browser checks for navigation and progress isolation.
