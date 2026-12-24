# STEP 06B — PDF RAG engineering case study

Execute this step when the owner sends this file with authorization. This is the complete brief for Yogananth J’s current local React, TypeScript, Tailwind and Vite portfolio. STEP 06A introduced RestaurantCaseStudy inside the lazy project modal. Preserve it. Apply permanent project instructions and Portfolio-Playbook.md where available. Inspect, implement, review the rendered result, test and repair confirmed regressions. Do not stop at planning. Do not begin STEP 06C. No new dependencies, external repository edits, external model calls, uploads, commits, pushes, publication or deployment.

## 1. Visitor goal

Add one interactive engineering case study to the existing Details modal for **pdf-rag** only. A visitor should understand how the chatbot decides which passage to use when two search methods disagree. A technical reviewer should be able to follow one example all the way from ranks to a combined score and the actual implementation.

Keep three experiences distinct.

- Featured project and existing simulator — deterministic keyword search of five predefined entries, using src/utils/pdfRagSearch.ts. Preserve all current queries, excerpts, marks, scores, disclosures, no-match/reset behavior and “terms in full entry” wording.
- New case study — a small browser calculation using explicitly illustrative ranks. It must never claim it ran BM25, embeddings, ChromaDB or a cross-encoder.
- Underlying Python chatbot — combines actual search results using Reciprocal Rank Fusion (RRF), with an optional cross-encoder ranking step. Its implementation is the source for the calculation.

Do not blend the three scoring systems, expose a new “Run Demo” action, add a sixth simulator record or replace the full PDF simulator.

## 2. Source and exact scoring behavior

Read-only source inspected at YogananthJ/PDF-RAG-Chatbot revision d852630da43b2cb2481465d4564727cb09ce2643 in app.py. Recheck if accessible. The following facts are sufficient if external access is unavailable.

- Vector search and its one-based rank contribution — https://github.com/YogananthJ/PDF-RAG-Chatbot/blob/d852630da43b2cb2481465d4564727cb09ce2643/app.py#L330-L364
- Positive BM25 matches, joined by chunk index, and initial RRF ordering — https://github.com/YogananthJ/PDF-RAG-Chatbot/blob/d852630da43b2cb2481465d4564727cb09ce2643/app.py#L366-L404
- Optional cross-encoder ranking, failure fallback and final score — https://github.com/YogananthJ/PDF-RAG-Chatbot/blob/d852630da43b2cb2481465d4564727cb09ce2643/app.py#L406-L437

For a present rank r starting at 1, contribution = 1 / (60 + r). An absent rank contributes 0. The source skips BM25 scores at or below zero. Hybrid score = vector contribution + BM25 contribution. If the optional reranker produces a rank, add its contribution to the hybrid score. If disabled or unavailable, keep the hybrid score. Sort descending without rounding first. These are ranking signals. Never display them as accuracy, confidence or percentages. Do not add raw lexical and vector similarity scores together.

## 3. Presentation and suggested copy

Inspect src/components/ProjectModal.tsx, RestaurantCaseStudy.tsx, ProjectSimulator.tsx, FeaturedProjectShowcase.tsx, project data, existing architecture and traces. Check both entry points and narrow screens before making changes. Respect unrelated edits.

Place the new section in the same editorial position as the Restaurant case study, near the overview after metrics. Replace a redundant PDF description only if the new introduction covers its useful content. Preserve architecture, methodology, project insights, source, external demo if present, execution trace, local simulator and reachable close action. Keep code in the existing lazy details path. Use the project’s existing conditional conventions. No modal nesting or new routes.

- Eyebrow “Engineering case study”
- Heading “Which passage should the chatbot use?”
- Introduction “A keyword search can find an exact term. A vector search can find the same idea in different words. What happens when they pick different passages?”
- Decision “The chatbot combines each passage’s position in both lists. An optional reranker reads the question and passage together to add a third opinion.”
- Persistent note “Illustrative ranks · Calculated locally” with a short clarification that the example uses fixed sample rankings. Never portray the sample as a stored benchmark or a result from an uploaded PDF.
- Trade-off “Reranking requires another model pass. If it’s unavailable, the chatbot can still use the combined search results.” Do not assert measured speed or improved accuracy.

Prefer short familiar language. Keep the essential result and controls visible without opening the mathematical explanation. Match STEP 06A in typography, spacing and accents while giving this case study its own visual form.

## 4. Build one rank comparison

Use one named button group with three modes, “Keyword”, “Hybrid” (default) and “+ Reranker”. Keyword is a teaching baseline. Label it clearly as a comparison rather than a production setting. Show a sample question such as “How can I find a paragraph if I use different wording?” Use three short editorial passage labels, not invented quotes or PDF page numbers.

| ID | Passage label | BM25 rank | Vector rank | Reranker rank |
| --- | --- | --- | --- | --- |
| A | Keyword matching | 1 | 3 | 1 |
| B | Searching by meaning | 2 | 1 | 3 |
| C | Document indexing | absent | 2 | 2 |

Keep this fixture local to the case study. No changes to the shared search corpus. Sample ranks are hypothetical. Do not imply that passage A is objectively more relevant than B.

- Show three compact, stable rows in A/B/C order with a clear visible rank or winner label. Highlight the leading passage with a border and textual “Top result”, not color alone. A restrained row of rank chips or a small comparison table is sufficient. Avoid dense dashboards and extra nested cards.
- In Keyword mode show A first by BM25 rank, B second, C as “No keyword match”. No fabricated BM25 raw score. In Hybrid mode B wins. In + Reranker mode A moves ahead. Compute active results from the fixture and derive the displayed winner and explanation from the calculation. Never hardcode the winners as the implementation.
- Explain the difference in one line. For Hybrid, “B ranks first for meaning and second for keywords, which puts it just ahead of A.” For + Reranker, “The reranker puts A first. That extra contribution moves it ahead of B.” Make clear that a changed order is not proof of a better answer.
- Provide one keyboard-accessible “How the score works” disclosure, preferably native details/summary. For the active winner show the relevant ranks and actual calculation with six decimal places for the total. In Keyword mode explain that only keyword order is shown. Show that a missing rank contributes zero. Update the disclosure if the mode changes while it is open. No giant equations or horizontal code scrolling on mobile.
- Include a meaningful GitHub source link associated with each mode using the pinned ranges in section 2. Keyword links to the BM25 range. Hybrid can link to the combined range #L352-L404. Reranker links to #L406-L437. Preserve the commit hash and fragment when applying existing external-link helpers. Verify target and rel. Do not fetch source at runtime.

### Calculation acceptance values

Independently computed reference totals, rounded only for presentation. Use them in tests, never as input to the calculation.

| Passage | Hybrid | With reranker |
| --- | --- | --- |
| A | 0.032266 | 0.048660 |
| B | 0.032522 | 0.048395 |
| C | 0.016129 | 0.032258 |

Test that absent BM25 contributes zero for C, a disabled or unavailable reranker preserves all hybrid values, and the display reflects full-precision ordering. Keep the helper small and pure. Use existing test infrastructure or a temporary local assertion script without adding packages.

## 5. Interaction, design and accessibility

Use the established card and modal tokens, static composition, concise monospace labels and readable body text. Avoid tiny five-column tables at phone widths. Stack or abbreviate rank labels with understandable accessible names. Keep the main modal as the scrolling region. Allow wrapping at 320 px. Keep active controls stationary while changing mode. Avoid adding a second long introductory section before the existing simulator.

Use native buttons with aria-pressed, a clear group name, visible focus, Enter/Space, pointer and touch support. Keep focus on the activated control. Announce the new winner in a short polite status. Do not read the whole table on every change. Respect reduced motion. No auto-rotation or timers. Changes must issue no network requests, alter no gallery URL, and leave the trace and simulator state untouched. Reopen at Hybrid with disclosure closed. Scope mode state to this project. Preserve the Restaurant default of Approved.

## 6. Verification on final code

Run existing browser automation against a fresh locally served production build. Preserve the running dev server. Do not rely on prior reports for new results.

1. Open PDF RAG from the featured panel and gallery. Verify Hybrid → Keyword → + Reranker → Hybrid, real calculated numbers, changed top result, disclosure, GitHub href, focus, no network calls on selection, no stale content and correct reset after closing. Exercise keyboard and touch. Close via Escape and close button and check exact focus return.
2. In the same modal interact with the existing PDF simulator. Test a matching query, no match, reset and mode independence. Check the featured sample selection, “terms in full entry” wording and gallery search remain intact. Open Restaurant and exercise all three original cases. Confirm neither case study leaks into the other eight projects. Check 10 modal titles, four-phase traces and no duplicate IDs. Keep both case studies out of the initial gallery bundle.
3. Carry forward two checks omitted in STEP 06A. Cold-load ?project=vibeathon-restaurant and ?project=pdf-rag in fresh contexts, verify correct modal and case study, usable close and sensible navigation. Without an opener, return focus to a visible logical destination. At 390×844 and 1440×900 measure the search input’s viewport top and focus before typing, after first character and after clearing. Measure position, not just height. Preserve feature hide/restore behavior and no visible jump.
4. Inspect 320×568, 390×844, 667×375, 768×1024, 1024×768 and 1440×900. Check Light/Dark, all four accent palettes and three densities in representative combinations, keyboard, reduced motion and 200% zoom where available. Distinguish reflow emulation from real browser zoom. Do not claim screen-reader speech testing from ARIA checks alone.
5. Preserve Grid [3,3,2,2], Bento [2,2,3,3], List 10, three split ratios, 10 projects, 9 dedicated repository records, 5 simulator records and 10 architecture entries. Smoke-test all five simulators with one meaningful interaction each. Check Terminal case-study and split-pane Details launch paths where available. Keep the compact pane free of duplicate case studies.
6. Run existing lint, type, image-alt, structured-data, build and health checks. Record unexpected local errors separately from external failures. Fix confirmed regressions within scope and retest. Leave the development server healthy.

## 7. Delivery

Report files changed, exact entry points, three mode outcomes, six calculated values, missing-rank and fallback tests, source destinations, former STEP 06A checks, focus and search measurements, visual findings, regression and build results. Use PASS, PARTIAL, FAIL, BLOCKED and NOT TESTED honestly. Inspect final desktop and mobile renders including expanded math. Attach screenshots if supported. If blocked, state that once and provide a short UI preview path. Do not publish evidence.

Stop after STEP 06B. Do not start STEP 06C or deploy.
