# STEP 13 — Measure and improve portfolio performance

STEP 12.1 is accepted. Work only on STEP 13 in Yogananth J’s current React, TypeScript and Vite portfolio. Read this entire specification, follow permanent project instructions and Portfolio-Playbook.md where available, then inspect, measure, implement, visually review, verify and retest. Stop before STEP 14. Do not install packages, change external repositories, commit, push, deploy, publish, send email or launch external mail apps.

## 1. Outcome and boundaries

Improve what a visitor actually waits for, especially on a phone. Prioritize a fast, stable first view, responsive project filtering and predictable first use of lazy features. Keep the current editorial design, typefaces, full-resolution exports, navigation, keyboard and pointer behavior, motion preferences, analytics consent behavior and all features. No redesign, new loading screens, service worker, remote optimizer, extra telemetry or wholesale dependency migration. Do not chase a synthetic score by hiding content or deferring a necessary interaction.

Use measured evidence to select the smallest effective changes. Do not stop after an audit if a verified improvement is available. Avoid speculative changes that cannot be isolated or measured. If a candidate does not help or introduces regressions, revert only your own change to that candidate and explain the result.

## 2. Repository clues to verify locally

The read-only GitHub reference is YogananthJ/Portfolio.Dev at 02a4882238ffc181de280c48e6ad839575972eed. The Gemini workspace has newer work and is authoritative. Inspect existing diffs first. Never reset the working tree to this reference.

- index.html referenced /assets/aistudio/favicon_507da8ac.png for both icon and apple-touch-icon. The reference file is 851,087 bytes. Inspect the local file, actual dimensions, format, transparency, references and any other uses. Verify whether the browser requests it. Some headless runs skip icons. Treat HTML discovery, deployed file size and actual network transfer as separate observations.
- The same tree contains public/assets/aistudio/avatar_portrait_640.webp (26,138 bytes) and a PNG (240,331 bytes). DigitalVisitingCard uses a picture fallback and separately references the PNG for export. Preserve image quality and both required paths. Check which asset loads on first view, whether a hidden face adds a request and whether the portrait actually becomes the largest paint candidate.
- index.html referenced a Google Fonts stylesheet for Archivo Black, JetBrains Mono and Plus Jakarta Sans. Inspect the actual weights, fallback metrics, preload and connection hints. Font delivery can differ in the sandbox. Keep brand typography and avoid adding external providers.
- App.tsx previously used lazy section imports, preloadSectionsThrough and an observer margin of 550 px. These support deep-link alignment. Preserve #education and #credentials sub-anchor resolution, lazy mount recovery, manual-scroll cancellation, stable wrappers and back/forward behavior.
- vite.config.ts declared manual chunks for React, Motion, GSAP, Firebase, D3 and icons. A config label or dependency name alone is not evidence it ships. Use the generated module graph and observed requests. Preserve the AI Studio HMR/watch settings. Do not remove dependencies or assume unused source contributes to the production bundle.
- The reference public/assets/aistudio directory included historical task Markdown, pasted material, a QA report and screenshots. Audit local public/ and final dist/ by path, reference and size only. Report unexpected public build artifacts separately for the owner to review before deployment. Do not print sensitive contents, delete, rename, relocate or publish source files, or introduce blanket exclusions. Do not count unrequested assets as startup bytes. Do not claim current deployment exposure from a repository listing.

## 3. Freeze a comparable baseline before editing

Use the project’s existing production build command and local production preview, not Vite dev timing. Keep a temporary copy of the baseline build outside public/ and outside any folder the build cleans. Keep test scripts, traces and captures outside production assets. Record the build mode, browser, viewport, cache state, measurement interval and network/CPU settings. Use existing installed browser tools and Node APIs. No installation or online auditing service is needed.

1. Inventory emitted HTML, CSS, JS, images and fonts. List the five largest relevant assets and identify entry, shared and deferred chunks by purpose. Record raw bytes and same-settings gzip estimates for HTML/CSS/JS using existing tooling or Node zlib. Label estimates distinctly from transferSize, encodedBodySize and decodedBodySize. Avoid double-counting shared files. Keep total dist size separate.
2. Run at least three cold production navigations per variant and viewport at 390×844 and 1440×900, each with a fresh context, same conditions and no interactions during the initial sample. Use the same controlled third-party behavior before and after. Document whether fonts loaded. A reproducible mobile throttle is useful when available. State actual settings. Never compare one throttled run with an unthrottled one.
3. Set up observers before navigation using the test harness only. Use a common window such as navigation start through five seconds after load, extended identically if required. Record first contentful paint, observed largest contentful paint and element, layout shifts excluding recent input using session windows, long tasks where supported, initial request count and first-party bytes by type. Record any late work separately. Use median and range. Report unsupported metrics as unavailable. Never treat a missing observer, blocked response or empty trace as zero. Local timings are lab observations. Do not claim field Core Web Vitals, real-user INP, universal FPS or a Lighthouse score without corresponding evidence.
4. Also measure a warm reload and a separate first-use path. Record a repeatable action-to-visible-result interval for opening PDF RAG Details and filtering Projects to rag. Use the same action trigger and visible result marker before and after. Log actual fetched chunks and any duplicate requests. Do not report this as field INP. Check that smaller startup cost did not create a painful first interaction.
5. Capture the settled hero and Projects on desktop and mobile, plus a trace or frame sequence of a slow or unstable interaction. Do not send private traces to external sites. Keep test data synthetic.

## 4. Implement improvements supported by the baseline

Choose priorities from the evidence below. Prefer deterministic reductions in unnecessary bytes or work over noisy timing differences.

### A. Browser icons, images and fonts

If the large shared icon remains, use installed local image tooling or an offline browser canvas to derive appropriately sized PNGs from the existing artwork, typically 32×32 for the favicon and 180×180 for Apple touch. Preserve proportions, padding, recognizable artwork and appropriate transparency. Do not stretch, replace branding, overwrite an original or alter sharing artwork. Use accurate rel, type and sizes attributes. Inspect the outputs visually at their actual display size. If a browser skips icon downloads, validate the URLs, file sizes and dimensions separately. Report potential icon-request savings as such. Retaining the source can increase dist size even if the requested icon gets smaller.

Inspect the real LCP element. If an above-the-fold image is discovered late, prioritize that specific resource where justified. Keep intrinsic sizing, modern image selection, fallback and accurate aspect ratio. Do not preload multiple alternative formats or lazy-load a confirmed hero LCP image. For below-fold media defer unnecessary work while preserving the first visible screenshot, retry behavior and zoom quality. Avoid fetching export-only assets at startup. Check for font weights actually in use including lazy sections and print before touching font delivery. Do not remove a font or accessibility fallback to reduce bytes.

### B. JavaScript and lazy boundaries

Trace first-view imports from the generated build. Look for unexpectedly eager export libraries, large shared data or heavy modules only needed after interaction. Verify in Network, not just source. Keep the portfolio immediately usable. Do not split every small component, add waterfalls, force arbitrary chunks or merely increase warning limits.

- On a clean home load, avoid new eager downloads of ProjectModal, ProjectSimulator, ResumeModal, TerminalDrawer, SplitScreenWorkspace, QR, PDF and canvas helpers. Preserve current intentional preloads when justified. No GitHub dashboard traffic on an untouched overview.
- Check that a fresh gallery without Details does not load the simulator. Profile the first project dialog, first resume open, QR disclosure, visiting-card flip, and PNG/PDF exports separately. Test direct ?project=pdf-rag independently from the home load.
- Keep relevant chunks reachable after delayed loading. Test a controlled failure and recovery of the actual Skills chunk. The existing fallback must retain #skills and offer Reload Page. No unattended reload, lost draft, retry storm or focus theft. Do not replace the working recovery design with unconditional retries.

### C. Runtime interaction and stability

Inspect expensive rerenders, long tasks, layout reads interleaved with writes, idle animation loops, listeners and repeated requests. Optimize only measured hotspots. Keep input updates immediate and avoid global rerenders during pointer movement or typing. Ensure cleanup after leaving a section or closing an overlay. Do not introduce arbitrary debouncing, broad memoization, content-visibility or virtualization that breaks find, anchors, focus or measured heights.

Preserve the existing instant Projects toolbar compensation and category badge widths. The prior 747 px document change was compensated by scroll position. At 390 and 392 px measure the focused input’s getBoundingClientRect().top frame by frame for empty → rag → clear and p → w. Check under 1 px visible drift, constant focus and accurate result count. Record scrollY separately. Confirm Featured PDF RAG Context limits (#doc_section_4B) and Restaurant Operations selections restore.

## 5. Compare and decide

Rebuild after edits. Use the identical harness on baseline and final output. Alternate runs if conditions vary. Compare cold medians and ranges by viewport, warm reload, network waterfall, first-use intervals, layout stability, long tasks and changed asset sizes. Show raw before and after plus absolute differences. Explain what improved, what did not and what remains inconclusive. Do not declare a speedup based on tiny timing differences inside observed variability. A reproducible asset-size or request reduction is valid even if timing is inconclusive. Investigate material regressions before retaining a change. Do not shift work just past the observation window or count disabled features as optimization.

## 6. Acceptance and regression checks

Use real controls with accessible names. No forced clicks or injected application state. If a locator misses, inspect actual DOM and prerequisites. Use isolated local fixtures for external API tests and avoid user messages or external protocol launches.

- Compare final and baseline visuals for hero, project gallery and a modal. Inspect 320×568, 390×844, 768×1024, 1440×900 and 1920×1080. Exercise light/dark, one alternate accent, three densities, keyboard navigation, emulated touch and a live normal → reduce → normal switch with a populated search. Ensure no clipped controls, missing images, invisible sections or layout jumps.
- Verify /#credentials, /#education, /#contact and /?section=skills after fonts and lazy loading settle and one second later. Measure actual visible heading top and bottom against header bottom and viewport height. No test-induced scrolling before measurement. Include one delayed Experience chunk and verify a manual scroll away is respected.
- Verify gallery Grid [3,3,2,2], Bento [2,2,3,3], List 10, all 10 matching modal titles, five working simulators and PDF RAG A/B/A. Test Skills → CrewAI → project → Back/Forward, terminal keyboard access, and Project Directory → Open Dual-Pane Workbench → Return to Portfolio.
- Confirm the GitHub dashboard retains seven public events separate from 23 fixture contributions and an absent calendar stays unavailable. Confirm no duplicate fetches on remount with valid cache. Verify Contact template protection and local QR generation. Preserve the unsent draft while opening and closing the resume.
- Check real 2-page A4 resume print, visiting-card PNG and PDF downloads and intact portrait, QR and name. Render exports when supported. Recheck the existing two Anthropic course records and owner-reported MongoDB credential if shared data was touched.
- Run production build, TypeScript, image-alt and structured-data checks. Verify configured dev server health. Separate app faults, expected test interceptions and third-party failures. Remove only your own temporary files after inspection. Never delete source assets or user changes.

## 7. Required delivery

Give a concise report containing a before/after table with units and test conditions, changed files and rationale, cold and warm findings, interaction tradeoffs, public asset review, visual and functional evidence, build results and limitations. Include a compact reproducible measurement recipe. Mark PASS, FAIL, BLOCKED and NOT TESTED accurately. Attach private evidence if supported. Otherwise provide exact local preview paths and avoid claiming deleted captures are available. Stop before STEP 14.
