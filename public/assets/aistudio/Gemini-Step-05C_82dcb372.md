# STEP 05C — Make all ten project previews easy to recognize

Execute only when the owner sends this file with authorization. This is the complete task for Yogananth J’s local React, TypeScript, Vite and Tailwind portfolio. STEP 05B delivered the Restaurant and PDF RAG selector. Preserve it. Apply existing permanent instructions and Portfolio-Playbook.md when available. No previous chat required.

**Goal** — A visitor scanning the gallery should recognize what each project does from its illustration, title and first line. Make ten visually distinct previews that feel like one collection. Keep the current gallery, content, card actions and site identity. Do not add another feature banner, start STEP 06, install packages or agent systems, modify external repositories, commit, push, publish or deploy.

## 1. Inspect the actual gallery first

Read the current ProjectShowcase, ProjectCard, ProjectPreviewFrame, ProjectCompactMotif, FeaturedProjectShowcase, projectGridLayout, canonical project records and relevant CSS. Locate reused artwork in split view, modals and the terminal. Capture baseline Grid, Bento and List on desktop and mobile. Inventory each project's current preview, smallest usable width and any clipped or meaningless details. Keep existing artwork that already communicates the intended idea well. Refine it to match the common visual rules. Do not redraw a working illustration solely to create a diff.

Inspect representative narrow, medium and wide card containers before choosing coordinates. The same viewport can contain different card widths. Verify inline SVG against the actual rendered dimensions. Avoid viewport-only assumptions.

## 2. Visual direction

Keep the warm light canvas, dark theme, technical monospace accents, strong borders and hard shadows. Use the current card preview space as a small editorial illustration. Give each project one recognizable object, one action and one focal detail. Favor clear silhouettes and purposeful negative space. Avoid ten variations on a row of connected boxes.

- Use existing local SVG/HTML primitives and theme tokens. Reuse consistent stroke weights, corner treatment, edge insets and typography. Give the dominant shape room to breathe. Make supporting marks quieter than the subject. Keep the active palette as the primary emphasis. Use semantic colors only with accompanying symbols or text.
- Keep the project title and action row visually dominant. Avoid duplicate headings, extra status chips, nested device frames, fake dashboards, invented scores, pretend live indicators and illegibly small text. Render essential wording as HTML where possible. If a label would be too small, simplify the drawing or omit redundant labels.
- Reserve stable dimensions before paint. Use container-aware variants or a responsive viewBox with appropriate preservation of aspect ratio. Avoid clipping strokes or shrinking a large schematic into a thumbnail. Use unique SVG IDs across simultaneous instances for gradients, masks, clips, titles and descriptions. Avoid global CSS changes.
- Static by default. No autoplay, continuous animation, hover-only information, animated counters or fake activity. If existing hover and keyboard focus styles remain, keep them equivalent and honor reduced motion. No additional focusable controls, fake buttons or entire-card click overlays.
- Keep decorative artwork hidden from assistive technology when title and text already explain it. Provide an accessible name and brief description for meaningful standalone graphics. Avoid duplicate announcements. Keep interactive text contrast at least 4.5:1 for ordinary text and meaningful graphical differences discernible without color.

## 3. Art direction for each project

Use these as visual targets. Adapt to verified existing data. Each compact motif should preserve the primary silhouette and discard secondary details.

| ID | Full preview | Compact motif |
| --- | --- | --- |
| vibeathon-restaurant | A serrated order ticket with short item lines, a table marker and a preparation check. Echo the real restaurant interface without copying its dashboard or adding a scannable code. | Ticket with check |
| cognitive-ai | Two unequal conversation bubbles with a spaced pause mark between them. Emphasize an adaptive reply. Avoid clinical or diagnostic imagery. | Speech bubble with pause |
| careerpilot-ai | A branching career roadmap converging on a chosen milestone. Keep the route clear, without fake progress percentages or employment promises. | Forked path and flag |
| pdf-rag | Two stacked pages with one underlined passage visually connected to a small citation slip. No invented page numbers, real-looking quotations or scores. | Page with marked lines |
| resume-parser | A single resume sheet with structured rows becoming JSON braces. Preserve the one-agent interpretation. No ranking or gap scoring. | Document and braces |
| wildfire-detection | A stylized landscape or raster with one bounded smoke or fire region and clear corner brackets. Keep it illustrative. No live alert, satellite feed or confidence percentage. | Flame inside brackets |
| loan-approval | A small application sheet feeding alternative classifier branches of equal weight. Avoid a real lending decision, approval stamp or invented model performance. | Sheet and branching tree |
| food-calorie | An overhead plate in a viewfinder with a small reference tag. Convey food classification and lookup without implying volume measurement or macro analysis. | Plate and viewfinder |
| event-platform | A perforated event ticket with a calendar glyph and registration stub. Avoid QR check-in imagery, fake dates or payment confirmation. | Calendar ticket |
| supply-chain | Three offset report sheets, with a simple chart and region markers on the top page. Keep marks illustrative without an invented forecast, dataset number or growth claim. | Report with bars |

Pay particular attention to restaurant versus event ticket silhouettes, and to PDF RAG versus Resume Parser. Distinguish the pairs even in grayscale. For instance, use a vertical receipt versus a horizontal admission ticket, and a highlighted passage versus prominent braces.

## 4. Integrate across layouts

- Grid — align preview boundaries, title starts and action rows within each visual row. Preserve the six-track layout and current card ordering. Match the apparent size of the main subjects across the narrower top rows and wider bottom rows.
- Bento — use the extra space in wide tiles to improve composition. Keep text sizes consistent across neighbors. Preserve current row structure.
- List and compact contexts — retain the current 56 × 40 motif footprint where used. Use a distinct simplified drawing. Avoid miniature body text. Keep the adjacent title readable, links operable and narrow workbench panes unclipped.
- Preserve the ten canonical records and original cards, nine distinct repository records, five demo records and ten architecture entries. Keep tag overflow controls, categories, Details, interactive demo and source actions working. Resume Parser has no dedicated source repository.
- Preserve the two-project feature, its local images, selected Restaurant screen, PDF sample state, enlargement controls, search position compensation and focus behavior. No new gallery view or modal. Do not change project claims, certifications, resume, routing, lazy-loading logic or scoring to accommodate artwork.

## 5. Resolve one STEP 05B ambiguity

The report for “How does hybrid retrieval combine BM25 and vector search?” listed 5/7 matched terms but four visible marks (Hybrid, retrieval, BM25, search). This is a question about what the count represents, not proof of a bug.

Inspect src/utils/pdfRagSearch.ts, the featured sample and the simulator. For each of the three sample queries record normalized query tokens, distinct matched terms, matching source fields, visible marked values and repeated occurrences. Determine whether the count describes the entire chunk, keywords, or the displayed excerpt. A repeated word may produce several marks. A metadata match may produce none. Do not force the numbers to match or change ranking solely to match highlight counts.

If users see a misleading count, clarify its scope concisely or omit the optional count in the featured panel. If matching is correct and the UI is unambiguous, leave it alone. Keep safe React text segments, literal excerpts, no remote inference, no invented citations, and the current full simulator's scoring. Verify the three sample selections, no-match query, reset and unchanged results. Report any discrepancy with a concrete example.

## 6. Acceptance tests on final code

1. Inspect all ten previews at actual sizes in Grid, Bento and List. Collect before/after captures in both themes. Review the smallest card in each layout and both wide and narrow cards. Look for clipped SVG strokes, low contrast, unreadable labels, awkward gaps, overlapping links and accidental pointer interception. Check for duplicate DOM IDs, including with a modal open.
2. Test 320×568, 390×844, 667×375, 768×1024, 1024×768, 1366×768, 1440×900 and 1920×1080. Cover Light and Dark, Signal Red, Electric Blue, Forest Green, Violet, Compact, Comfortable and Spacious in representative combinations. Include keyboard navigation, touch emulation, reduced motion and zoom/reflow. Confirm no new horizontal page overflow.
3. Measure after fonts and layout settle. Group by numeric document or scroller-relative top with tolerance, then sort by horizontal position. Count only gallery cards. Expect unfiltered desktop Grid [3,3,2,2], desktop Bento [2,2,3,3], List ten rows, tablet Grid five pairs and mobile Grid ten single rows. Verify DOM order equals visual order. Check a four-result category, single-result search, empty state and reset.
4. Open Details for each ID and confirm correct title and actions. Verify Escape and focus return. Exercise an actual interaction in each of the five existing demos. Check all three split ratios and representative compact motifs. Preserve keyboard and pointer behavior in reused components.
5. Switch Restaurant → Operations → PDF RAG → change sample → Restaurant. Verify selection restored. Open and close the enlarged viewer. Test Browse all projects at 390 and 1440 px, compare search input top and focus before typing, after first character and after clearing. No feature duplication, search jump or lost focus. Verify the feature remains absent in Split-Screen.
6. Use existing browser tools and package scripts. Run build, type, lint, alt and structured-data checks, and smoke-test a locally served production build. Check runtime errors, unhandled rejections, console and unexpected requests. No remote image dependency or new heavy library. Confirm gallery previews do not eagerly import the lazy simulator or project modal. Repair introduced defects and repeat affected checks. Leave the dev server healthy.

## 7. Final report

Give a ten-row table of actual visual changes or retained designs with the reason, compact behavior and test result. Include modified files, layout measurements, tested combinations, PDF term-count explanation, project actions, simulator interactions, build and remaining limitations. Separate PASS, PARTIAL, FAIL, BLOCKED and NOT TESTED.

Inspect final desktop Grid in both themes, Bento, List, mobile, tablet and narrow Split-Screen. Attach accessible screenshots if supported. If attachment delivery is unavailable, say so once and give a short preview path through the UI. Do not publish screenshots or add an evidence gallery to the app. Stop after STEP 05C.
