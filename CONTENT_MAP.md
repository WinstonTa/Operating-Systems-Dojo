# Operating Systems Dojo — content coverage

All nineteen baseline textbook chapters remain included. Batch 1 adds nine introductory lessons using the supplied OSTEP chapter 2, CECS 326 introduction handout and UNIX paper. The authoritative public source and lesson relationships are in [curriculum.json](src/data/curriculum.json) and [lessons.json](src/data/lessons.json). Original class materials are maintained privately. Content is original paraphrasing, **not** a republication of the Markdown sources. Some source figures were available only as extracted text and are not reproduced.

| Source ID | Original export filename (internal inventory) | Lesson | Interactive mechanism |
|---|---|---|---|
| ostep-13 | `vm-intro.md` | Address spaces | Switch active processes and observe that virtual address 0x20 maps to different physical regions. |
| ostep-15 | `vm-mechanism.md` | Address translation | Try a valid address and an out-of-bounds address; inspect the translation result. |
| ostep-16 | `vm-segmentation.md` | Segmentation | Select code, heap or invalid gaps and inspect segment-specific translations. |
| ostep-17 | `vm-freespace.md` | Free-space management | Allocate from example free holes; compare a failed large request with leftover capacity. |
| ostep-18 | `vm-paging.md` | Paging | Translate sample virtual addresses using a visible mapping table. |
| ostep-19 | `vm-tlbs.md` | Translation lookaside buffers | Access repeated and new virtual pages to watch hit/miss counters. |
| ostep-20 | `vm-smalltables.md` | Smaller page tables | Add mappings to two virtual regions; see how many leaf tables are needed. |
| ostep-21 | `vm-beyondphys.md` | Beyond physical memory | Trigger a fault, evict a resident page and complete the load. |
| ostep-22 | `vm-beyondphys-policy.md` | Page replacement policies | Mark A recently used and compare FIFO versus LRU eviction of A or B. |
| tlpi-24 | `24 - Process Creation.md` | Process creation | Press fork, then schedule parent or child. Observe separate memory and differing fork results. |
| tlpi-25 | `25 - Process Termination.md` | Process termination | Terminate the simulated child; use wait to observe parent reaping its status. |
| tlpi-27 | `27 - Program Execution.md` | Program execution | Switch the simulated process image from program A to B while keeping its PID. |
| ostep-39 | `file-intro.md` | Files and directories | Open, read and duplicate a file descriptor, then inspect its shared cursor. |
| ostep-40 | `file-implementation.md` | File-system implementation | Allocate an inode and a data block, link them through a directory and simulate a read. |
| ostep-41 | `file-ffs.md` | Fast File System and locality | Compare an illustrative scattered block layout with a grouped locality layout. |
| tlpi-47 | `47 - System V Semaphores.md` | System V semaphores | Choose wait(-1) or post(+1), and inspect blocked process queues. |
| tlpi-48 | `48 - System V Shared Memory.md` | System V shared memory | Attach a writer and reader, update a shared counter and observe visibility. |
| tlpi-53 | `53 - POSIX Semaphores.md` | POSIX semaphores | Step through consumer waits and producer posts while tracking the count. |
| tlpi-54 | `54 - POSIX Shared Memory.md` | POSIX shared memory | Create, size, map, write, and unlink a simulated POSIX shared object. |

The original seven Linux-process and IPC chapters include corresponding runnable C examples. The twelve newly supplied chapters on virtual memory and file systems use deterministic visual experiments; their reference panes provide source metadata, section locators and public textbook links. All questions are original practice, not publisher-provided assessment solutions.

All source headings listed in lesson `references[].locators` were inventoried against the Markdown source. There is no claim of verified source figures. Browser models intentionally simplify real operating-system implementations and clearly disclose this.

The OSTEP chapters belong to Remzi H. and Andrea C. Arpaci-Dusseau's [Operating Systems: Three Easy Pieces](https://pages.cs.wisc.edu/~remzi/OSTEP/) (v1.10); TLPI chapters belong to Michael Kerrisk's [The Linux Programming Interface](https://man7.org/tlpi/) (2010). TLPI links point to the book's public site, not a full chapter copy. New sources may reuse chapter numbers and lessons may cite multiple sources.

## Batch 1 — Introduction to Operating Systems

| Lesson ID | Source locators | Interactive model |
|---|---|---|
| os-roles | OSTEP 2.1, 2.5; course handout §I | CPU time slices and privilege check |
| os-history | OSTEP 2.6; course handout §II; UNIX §§1–2, 8.1 | CPU/I/O overlap under batch vs multiprogramming |
| hardware-hierarchy | course handout §III; OSTEP 2.2, 2.4; UNIX §4.1 | cache reuse and polling vs interrupts |
| os-abstractions | course handout §IV; OSTEP 2.2, 2.4; UNIX §§3.2–3.4, 5–5.2 | saved context and modeled pipe |
| syscall-boundary | course handout §V and Q8–9; OSTEP 2.4, 2.6; UNIX §§3.6, 5.1–5.5 | illustrative eleven-stage read trace and bad descriptor |
| os-structure | course handout §VI and Q10 | compare service privilege placement and fault scope |
| intro-concurrency | OSTEP 2.3 | lost update interleaving vs serialized updates |
| intro-persistence | OSTEP 2.4–2.5; UNIX §§3.6, 4 | buffered write, flush and crash |
| unix-design | UNIX §§1–9; course handout §§II, IV; OSTEP 2.6 | hard-link identity and pipeline filter |

These lessons use original explanations, questions and models. The course handout has blanks, not the instructor's exact answers. The five-generation chronology and exact eleven-step read sequence are not fully specified in the supplied material; the latter is an illustrative trace. The debate and other linked papers are listed in the roadmap, not represented as read or fully taught. The UNIX paper's historical conventions are distinguished from modern POSIX.

## Review and supplementary material

- Exam 1: introduction, processes and threads. Exam 2: memory management and deadlock. Exam 3: I/O and filesystem abstraction/naming. The roadmap includes existing related lessons and planned gaps; OSTEP 41 is optional per Exam 3. Public reading links were transcribed from the supplied sheets, not independently checked for availability.
- FOSSwire UNIX/Linux quick reference (p. 1) and Canonical Ubuntu Server CLI pro tips (April 2020, pp. 1–2) are optional, searchable guides with original examples, supplemental self-checks, and explicitly labeled historical caveats. They are not registered as graded core lessons. No raw source PDFs are committed to the public repo.
