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

## Batch 2 — Processes and Threads

The supplied 11 PDFs total 166 pages: course handout §§I–VI and OSTEP chapters 4–8, 26–28, 30–31. All 16 new core lessons have original deterministic interactive models and 49 original questions; the existing 28 lessons and 65 questions remain available.

| Lesson ID | Source locators | Focus | Checks |
|---|---|---|---:|
| process-state | ostep-4 (§§4.1–4.5; Figs. 4.1–4.5); cecs326-processes (§I, p. 2; Q1–2, p. 7) | From executable to runnable process | 3 |
| process-api-shell | ostep-5 (§§5.1–5.7); cecs326-processes (§I, p. 2) | fork, exec, wait and file descriptors | 3 |
| limited-direct-execution | ostep-6 (§§6.1–6.4; Figs. 6.1–6.3); cecs326-processes (§I, p. 2) | Trap tables, timer interrupts and context switching | 3 |
| cpu-scheduling | ostep-7 (§§7.1–7.10; Figs. 7.1–7.10); cecs326-processes (§VI, p. 7; Q9, p. 8) | FCFS, SJF, STCF and round robin | 4 |
| priority-scheduling | cecs326-processes (§VI, p. 7; Q10, p. 8); ostep-7 (§7.2, fairness); ostep-8 (§8.1, §8.3) | Fairness versus responsiveness | 3 |
| mlfq-scheduling | ostep-8 (§§8.1–8.6; Figs. 8.1–8.6); cecs326-processes (§VI, p. 7) | Learn from CPU usage, boost and account | 3 |
| thread-models | ostep-26 (pp. 1–3; §26.1, Fig. 26.1); cecs326-processes (§II, p. 3; Q3, p. 7) | Shared address space, independent execution | 3 |
| pthread-api | ostep-27 (§§27.1–27.6; Figs. 27.1–27.3); ostep-26 (§26.2); cecs326-processes (§II, p. 3) | Arguments, results, and lifetime | 3 |
| critical-regions | ostep-26 (§§26.3–26.6); ostep-28 (§§28.1–28.5); cecs326-processes (§III, p. 4; Q4, p. 7) | Atomicity, lost updates, and correctness | 3 |
| lock-implementations | ostep-28 (§§28.1–28.17); cecs326-processes (§IV, p. 5) | Test-and-set, CAS, ticket locks, sleep and wake | 3 |
| condition-variables | ostep-30 (§§30.1–30.4; Figs. 30.3–30.5); ostep-27 (§27.4); cecs326-processes (§IV, p. 5) | Predicates, atomic wait and rechecking | 3 |
| semaphore-counting | ostep-31 (§§31.1–31.3, 31.7–31.8; Fig. 31.5); cecs326-processes (§IV, p. 5) | P/down/wait and V/up/post | 3 |
| bounded-buffer | ostep-31 (§31.4); ostep-30 (§30.2); cecs326-processes (§V, p. 6; Q7, p. 8) | Counting empty/full slots and protecting data | 3 |
| dining-philosophers | ostep-31 (§31.6); cecs326-processes (§V, p. 6; Q8, p. 8) | Deadlock as a lock-order problem | 3 |
| readers-writers | ostep-31 (§31.5); cecs326-processes (§V, p. 6) | Shared readers, exclusive writer and fairness | 3 |
| priority-inversion | cecs326-processes (§IV, p. 5; Q6, p. 8); ostep-28 (§28.4; §28.14) | Mars Pathfinder course case | 3 |

**Source limits:** OSTEP Figure 4.2 depicts four internal process-state transitions; the handout asks for five without identifying the extra one. The common four-condition mutual-exclusion formulation is explicitly labeled rather than represented as a supplied answer key. OSTEP 32 and full external papers (including the Therac-25, Pathfinder, fork and threads readings) were not uploaded. The classic problems introduce circular wait and priority inversion without claiming the full deadlock unit. Scheduling traces use a small deterministic CPU-only workload and zero switch cost; they are not production Linux schedulers. MLFQ and priority inheritance are simplified models. The UNIX/Linux and Ubuntu guides remain optional and ungraded.

**Exam roadmap:** Exam 1 links all sixteen additions; Exam 2 links the introductory circular-wait material without marking the dedicated deadlock unit complete.

## Batch 3 — Deadlock and concurrency bugs

Two PDFs (24 pages) and two official web references checked on 2026-12-15. OSTEP chapter 32 in this batch is v1.20; prior chapters are cataloged under v1.10. The historical Batch 2 notes describe coverage at that point, not current gaps.

| Lesson ID | Source locators | Focus | Checks |
|---|---|---|---:|
| deadlock-resources | cecs326-deadlock (§I–II, pp. 2–3; Q1–2); ostep-32 (§32.3, pp. 5–7) | Resource lifecycle and circular dependence | 3 |
| deadlock-graphs | cecs326-deadlock (§II–III, pp. 3–4; Q3); ostep-32 (§32.3, Fig. 32.7) | Request edges, ownership edges and detection | 3 |
| deadlock-recovery | cecs326-deadlock (§III, p. 4; Q4–5); ostep-32 (§32.3, Detect and Recover, pp. 13–14) | Observe a deadlock, then choose a recovery policy | 3 |
| bankers-algorithm | cecs326-deadlock (§IV, p. 5; Q6–7); ostep-32 (§32.3, Deadlock Avoidance via Scheduling, pp. 12–13) | Allocation, Max, Need, Available and Work | 4 |
| deadlock-prevention | cecs326-deadlock (§V, p. 6; Q8–9); ostep-32 (§32.3, Prevention, pp. 7–12) | Break one necessary condition | 3 |
| liveness-failures | cecs326-deadlock (§VI, p. 7; Q10); ostep-32 (§32.3, No Preemption, pp. 9–10) | Active retries versus blocked cycles | 3 |
| concurrency-bug-patterns | ostep-32 (§§32.1–32.2, Figs. 32.1–32.5) | Non-deadlock concurrency bugs | 3 |
| postgres-deadlock | cecs326-deadlock (§III, p. 4); postgres-locks (§19.12, deadlock_timeout; max_locks_per_transaction; max_pred_locks_per_transaction and promotion settings) | Detector delay, victim cleanup and capacity | 3 |
| linux-lockdep | cecs326-deadlock (§V, p. 6); kernel-lockdep (Lock-class; Single-lock state rules; Multi-lock dependency rules; Nested data dependencies; Annotations; Proof of 100% correctness; Performance; Recursive read locks) | Historical lock-class order and IRQ context | 3 |

The graph lab distinguishes resource-type cycles from actual deadlock using outstanding-request vectors. The Banker lab uses declared remaining maxima, a tentative allocation, and a separate committed-state matrix. Rejected requests preserve state; traces explicitly label the last evaluation. All scenarios are original, deterministic and simplified. PostgreSQL 19 §19.12 describes detector timing and shared lock-table capacity; Linux lockdep describes observed lock-class dependencies, not automatic prevention. The two supplied web URLs are cited as lesson sources, not retroactively treated as assigned exam reading-list entries. The handout's blanked answers are not official solutions; two-phase locking is distinguished from conservative all-at-once acquisition. Dijkstra, Coffman and Lu primary papers and the full inotify case study were not supplied. Existing lesson IDs/checks are retained; only the stale Batch 2 dining-philosophers note is updated to point to the new unit.

## Batch 4 — I/O systems, storage devices and crash consistency

Six uploaded PDFs (102 pages): CECS 326 I/O handout §§I–XII and OSTEP chapters 36, 37, 38, 42, 44. All 18 additions have original deterministic models and 55 original graded checks. Prior lessons and questions retain their IDs and contents.

| Lesson ID | Source locators | Focus | Checks |
|---|---|---|---:|
| io-devices | cecs326-io (§II, p. 3); ostep-36 (§§36.1–36.3, 36.6; Figs. 36.1–36.3) | Block devices, streams and MMIO | 3 |
| io-dma | cecs326-io (§II, §V, pp. 3–4; Q2); ostep-36 (§§36.3–36.5) | CPU work versus device work | 3 |
| precise-interrupts | cecs326-io (§III, §V, pp. 3–5; Q5); ostep-36 (§36.4) | Restartable architectural state | 3 |
| io-stack | cecs326-io (§I, §IV, §VI, §VIII, pp. 2,4–6; Q1, Q4); ostep-36 (§§36.7–36.8) | Uniform interfaces and privileged code | 3 |
| io-buffering | cecs326-io (§IV, §VII, pp. 4–5; Q10); ostep-36 (§36.7) | Bridging rate and ownership mismatches | 3 |
| io-user-space | cecs326-io (§VIII, p. 6; Q3) | Submission, completion and isolation | 3 |
| io-clocks | cecs326-io (§XII, p. 8; Q9) | Monotonic deadlines versus calendar timestamps | 3 |
| disk-latency | cecs326-io (§IX, p. 7); ostep-37 (§§37.1–37.4; Eq. 37.1) | Seek, rotation and transfer | 3 |
| disk-arm-scheduling | cecs326-io (§IX, p. 7; Q6, p. 9); ostep-37 (§37.5; SSTF, elevator/SCAN, SPTF) | The lecture queue and reversal assumptions | 4 |
| flash-operations | cecs326-io (§X, p. 7); ostep-44 (§§44.1–44.4; Figs. 44.1–44.2) | Read, program, erase and wear | 3 |
| flash-ftl | cecs326-io (§X, p. 7); ostep-44 (§§44.5–44.10; TRIM aside) | Out-of-place writes, mapping and TRIM | 3 |
| nvme-queues | cecs326-io (§X, p. 7; Q7); ostep-44 (§44.5; internal parallelism) | Parallel queues without mechanical seek | 3 |
| raid-layouts | cecs326-io (§XI, p. 8); ostep-38 (§§38.1–38.9; Fig. 38.8) | Capacity and fail-stop disk failures | 3 |
| raid-parity | cecs326-io (§XI, p. 8); ostep-38 (§§38.6–38.9; parity small writes) | XOR and the write hole | 3 |
| storage-integrity | cecs326-io (§XI, p. 8; Q8); ostep-38 (§38.2, §38.9) | Probability assumptions and integrity | 3 |
| crash-consistency | ostep-42 (§§42.1–42.2); cecs326-io (§XI, p. 8; references, p. 9) | Partial writes, metadata invariants and repair | 3 |
| journal-recovery | ostep-42 (§42.3; Data Journaling, Recovery, Making The Log Finite); cecs326-io (§XI, p. 8; references, p. 9) | Commit, checkpoint, replay and finite log | 3 |
| journal-modes | ostep-42 (§42.3; Metadata Journaling, Tricky Case: Block Reuse; §42.4); cecs326-io (§XI, p. 8; references, p. 9) | Ordering trade-offs, batching and reuse | 3 |

**Worked queue:** handout Q6 head 20, requests 10,22,20,2,40,6,38, 6 ms/cylinder. FCFS 146 cylinders (876 ms); SSF 60 (360 ms); LOOK-up 58 (348 ms), saves 12 ms versus SSF. Strict SCAN needs physical endpoint; illustrative upper endpoint 49 yields 76 cylinders (456 ms). All requests arrive initially. Do not generalize this result to arbitrary queues.

**Source caveats:** the handout's approximate 16% URE figure does not follow from 20 decimal TB at independent per-bit p=10^-14 (79.81% for at least one error); p=10^-15 gives 14.79%. Vendor rates are not necessarily independent probabilities and URE is not whole-device failure. The 37-hour estimate is consistent with the stated speed. RAID 1 paired layout follows the OSTEP example; RAID 6 is capacity/failure modeling only. NVMe defaults, driver and security incidents are lecture context, not verified current configuration claims. Kernel time64 support does not itself fix all user-space or persisted timestamps. Primary case studies and the USB video were not supplied. The models use atomic durable operations, not real device guarantees. OSTEP 39–41 deeper file-system coverage awaits additional intake; 41 remains optional per exam sheet.
