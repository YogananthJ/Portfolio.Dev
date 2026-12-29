# STEP 16A — Give Yogananth’s portfolio a signature motion

This replaces the pending STEP 16 handoff. Defer that review until the motion work is approved. Read fully and implement 16A only in the existing React/Vite portfolio. Apply permanent project instructions and Portfolio-Playbook.md where available. Keep STEP 15.3 fixes intact.

## Creative direction for the whole portfolio

A single stroke of the current accent color connects the experience. It signs the name, points toward a project and marks evidence inside the work. Use the existing bold type, hard shadows, paper surfaces and restrained technical labels. One focal movement per interaction. The visitor controls the pace. The optional GIF is an original timing reference. Its scene cuts, progress bar, simplified copy and layout are presentation devices only. Never embed the GIF, change project facts or replace the actual design with it.

## Roadmap for later approval — do not implement these yet

| Phase | Experience | Key constraint |
| --- | --- | --- |
| 16B | Featured selector underline travels between Restaurant and PDF RAG. The receipt gains a drawn check. PDF matches get a left-to-right marker swipe on question change. | Keep both selections and search position. Use the existing real marks. No automatic carousel. |
| 16C | Ten project illustrations respond once on hover or focus. A ticket tears along its perforation, a route draws toward a flag, a document becomes braces. Try GSAP Flip for deliberate Grid/Bento/List switches. | No reordering or animation during typing. No repeated hover loops. |
| 16D | A project motif expands into the modal header and returns to its opener. The PDF RAG winner indicator travels only when the winning row changes. | Dialog semantics and focus remain immediate. Cold links need no opener. |
| 16E | A short ink stroke connects a selected skill to its evidence. Timeline markers fill as milestones enter view. | Native scrolling. No pinned sections, scroll snapping or moving input fields. |
| 16F | Surprise details. A command in Terminal plays a tiny typographic portfolio credits sequence. Successful contact copy folds a small paper corner into a check. | User initiated, skippable, no false “email sent” feedback. |
| 16G | Review the full motion sequence, remove competing effects, check devices, reduced motion, accessibility and loading cost, then prepare the private owner walkthrough. | No deployment. |

## Execute only STEP 16A

### 1. Inspect and establish a baseline

Read Hero.tsx, DigitalVisitingCard.tsx, existing motion utilities, theme tokens, reduced-motion handling, package manifest, lockfile and Vite chunk configuration. Identify what currently animates on initial load, hover, focus and press. Inspect normal and narrow hero renders. Record the starting layout, initial JS transfer or bundle sizes and the LCP element. Check whether GSAP is actually installed. A vendor chunk name alone proves nothing.

Prefer installed GSAP core for coordinating the signature stroke and finishing mark if it adds value. Scope animations with gsap.context and cleanup, or use an existing useGSAP integration. Use the existing motion preference source. Prefer CSS or native Web Animations for simple effects. If GSAP is absent, implement the complete visual behavior with existing tools. No package installs, CDN scripts, duplicate animation runtimes on the same property or fetching reference projects. Do not load ScrollTrigger, Flip or other plugins in this step. Preserve current lazy boundaries. No editing unrelated sections.

### 2. The signature

On a fresh Home visit with normal motion, draw a slim, slightly angled accent underline from left to right in the space beneath YOGANANTH J. Finish with a small squared ink tip that settles into the line. Use an original local SVG or CSS decoration. Target 480–620 ms, strong ease-out and no bounce. Match the wordmark width or underline just the final J when space is tight. Avoid collisions with descenders and the professional title. Scale by actual available space. Use the selected accent and existing contrast-safe tokens.

The name, portrait, headline and both actions must be fully readable and operable from the first paint. No loader, opacity-zero content, decoding animation, letter splitting, extra vertical gap or font-dependent layout shift. Keep the heading as one accessible text node. Decorations must be aria-hidden, non-focusable and pointer-transparent. Never modify the portrait preload or the card tilt/flip transforms.

Play once per Home entry on initial page load. Skip entrance choreography on deep links, history restores, project URLs and split mode. Do not replay on scroll, resize, theme changes, focus return or React development remounts. The final static composition must look complete without animation.

### 3. CTA detail

On pointer hover or keyboard focus-visible, let the existing Explore Projects arrow move 3–4 px diagonally and settle back once within 200–260 ms. Keep button, shadow, label and hit area stable. Reconcile with existing STEP 12 hover/press behavior so displacement never doubles. Touch activation navigates immediately using the existing handler. No artificial delay, duplicate sound, extra click or forced scroll.

### 4. Hidden detail

After an intentional 650 ms mouse hover over the name, the ink tip briefly retraces the tail of the J and lands as a tiny accent square before settling. One short flourish under 450 ms. Cancel pending work on leave, blur, page hide, unmount or motion preference change. Avoid repeated triggers while stationary. This is purely decorative. Preserve selection and copying of the name. No fake button, new tab stop, shortcut, cursor capture or touch gesture. Narrow and touch-only devices may omit this detail.

### 5. Safeguards and acceptance

- Reduced motion on first paint or switched on mid-animation must immediately settle every decoration, clear pending timers and leave all interactions intact. Switching back must not replay the entrance. Forced colors and print may hide decoration. Avoid indefinite animations and stale inline styles.
- Inspect desktop 1440×900, tablet 768×1024, landscape 667×375, phones 390×844 and 320×568. Check both themes, all four accents, representative density changes and keyboard focus. Verify no overlaps, horizontal overflow, layout movement or repeated animation on remount.
- Using actual UI controls, verify Explore Projects navigation, View Resume and focus return, card flip and SHOW PHOTO, F shortcut preference, custom cursor, Ctrl+K, direct project and credentials links. Confirm normal scrolling and no decorative overlays intercept clicks.
- Compare baseline and final production hero under the same local conditions. Report initial JS delta, portrait requests, CLS and LCP observations with limitations. Do not claim speed gains from one sample. Avoid measurable startup regressions. Run build, lint, alt and structured-data checks. Preserve the release filter and all assets.
- Capture entrance midpoint, final state and hidden flourish. Inspect the images before cleanup. If supported, supply a short private motion recording. Otherwise provide the local preview route and exact steps to replay the entrance and trigger the surprise. No public test page. Never claim internal paths are delivered attachments.

Report changed files, motion method, actual timings, evidence, limitations and any observed conflicts. Stop after 16A. No commits, pushes, publishing, deployment, new dependencies or further phases.

## Inspiration only

GSAP showcase https://gsap.com/showcase/
React cleanup https://gsap.com/resources/React/
Responsive motion https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/
Future layout transitions https://gsap.com/docs/v3/Plugins/Flip/
Codrops https://tympanus.net/codrops/

Design original effects for this portfolio. Do not copy site assets, demos or complete designs.
