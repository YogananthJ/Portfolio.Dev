# STEP 12.1 — Close the motion and interaction verification gaps

The core STEP 12 implementation is accepted. Execute only this focused follow-up in Yogananth J’s existing React, TypeScript and Vite portfolio. Read the full specification. Apply permanent instructions and Portfolio-Playbook.md where available. Do not begin STEP 13, install packages, edit other repositories, open a real mail client, send messages, commit, push, publish or deploy.

## 1. Test the existing implementation first

Use a fresh local production build, installed browser tools and a clean context. Inspect the current working tree. Preserve unrelated work. The aim is to close missed checks. Zero production edits is a valid outcome. Make minimal corrections only for reproduced user-facing behavior, then rebuild and rerun affected paths. No redesign, arbitrary timing changes or extra animations.

Use real button, keyboard and touch interactions. Browser media emulation is appropriate for live reduced-motion changes. Do not use force clicks, injected state, synthetic DOM clicks or localStorage edits to select preferences. If a locator misses, inspect the visible DOM, accessible names, expanded state and active container. Wait for the prerequisite panel to mount. Avoid assuming a screenshot label is an accessible button name. Resolve test errors in the test harness before changing application code.

GitHub snapshot clues, subject to local inspection:

- Header has an “Open preferences” control with aria-controls="preferences-control-panel". The close button may have a different name. Reopen the panel as needed after each selection.
- FeaturedProjectShowcase renders the “Featured project” group first. “Sample PDF questions” mounts only with PDF RAG active. “Context limits” can be a short visible label inside a longer accessible name.
- The workbench exit button has visible text “Return to Portfolio” on desktop and “Return” below 380 px. Scope it to the mounted toolbar.
- The Contact QR disclosure is a native details/summary. Locate the summary inside #contact by its visible text, for example /show contact qr/i, allowing other text or icons.

## 2. Contact press behavior and QR

The previous run found a computed duration of 95 ms in reduced motion. Duration alone does not establish an active transition. Test actual visual behavior before changing any style.

1. At 1440×900 navigate to Contact with a blank form. Use a test-only external-protocol guard. Do not open a mail app. Sample “Open email app” at rest, hover, pointer down, mid-press, settled press and release. Keep the pointer down through the measurement, then release away from the target to avoid submission. Record transitionProperty, transitionDuration, individual CSS translate, transform, shadow, control and visible-face bounding rectangles, and running getAnimations() entries. Repeat with reduced motion at cold load and after a live preference switch during a press.
2. In normal mode expect the intended tactile effect and a functional stable hit target. In reduced motion require no decorative translation, scale or tween. Instant shadow or color feedback is fine. A nonzero declared duration with transition-property:none and no active motion is acceptable. An instantaneous 2 px spatial jump still needs correction if observed. If necessary, gate the relevant hover/active displacement with motion-safe or an equally scoped solution. Preserve the normal effect. Avoid blanket resets.
3. Test a pointer near the edge of the Hero CTA and Contact action. Ensure a stationary pointer does not provoke repeated enter/leave, missed activation or stuck hover. Use an empty Contact form to test validation safely. No mailto activation.
4. At 390×844 and desktop, open Show contact QR, wait for the real PNG to load, confirm nonzero image dimensions and Download QR availability. Toggle normal → reduce → normal with the disclosure open and a synthetic unsent draft. Verify the draft, open state, QR image and focus survive. Close and reopen with Enter or Space. Verify the chevron ends in the correct state without movement under reduced motion. No new QR pixel decoding, OS email delivery or third-party QR upload is needed.

## 3. Featured state and Skills retention

Use real app controls. Begin in the standard gallery with an empty Projects search and All categories.

- Select Restaurant → Operations, then PDF RAG → Context limits. Confirm the selected question button has aria-pressed=true and the displayed source is doc_section_4B. Record the actual local labels.
- Focus Projects search and type rag. Confirm one result and no featured panel. Place the caret inside the query. Toggle normal → reduce → normal without reloading. Check same input node, focus, value, caret, visible result and URL. Clear via Escape. Verify ten cards, PDF RAG still selected, Context limits still pressed and the same passage visible. Switch back to Restaurant and confirm Operations is preserved. Run on desktop and 390 px.
- At 390 and 392 px sample input.getBoundingClientRect().top across the above filtering transition with the input visible and scrolling settled. Require less than 1 px visible drift. Keep document and viewport measurements separate. Preserve existing window.scrollBy compensation.
- Open PDF RAG Details, choose + Reranker, expand How the score works and select a nondefault trace phase. Toggle motion preference both ways. Confirm the actual selection, winner A, disclosure, trace phase, focus and modal scroll state survive. Escape should close just the intended layer. No duplicate modal or stuck lock.
- In Skills search CrewAI, select its row and verify both project actions. Repeat the live preference toggle on wide and narrow layouts. Confirm selection, query and one detail region remain. Repeat on an expanded credential Topics covered disclosure.

## 4. Preferences, workbench and visual review

At desktop use the actual Preferences panel in standard layout. Exercise Signal Red, Electric Blue, Forest Green and Violet in both light and dark themes. Verify effective theme classes or tokens and legibility of the active/focus controls. Exercise Compact, Comfortable and Spacious individually, verify a real spacing change, and check no clipping. Confirm the page stays opaque and no full-screen blur appears during rapid switches. Check the interrupted hover and pressed states clear cleanly.

Enter through Project Directory → Open Dual-Pane Workbench. Select PDF RAG and operate 40/60, 50/50 and 60/40 at 1440×900. Record widths, selected project and overflow. Toggle reduced motion and ensure selection remains. Exit via Return to Portfolio with a pointer. Repeat entry and exit with the keyboard. Confirm the workbench leaves the DOM, the standard page is usable and preference values persist. Do not require a Preferences button inside split mode if the design exposes it only in standard mode.

Inspect actual viewport captures at 768×1024 and 1920×1080 in addition to 390×844 and 1440×900. Include the featured selection, expanded QR, wide layout controls and preferences. Check alignment, clipping, fixed controls, focus outlines and any visible flash. Review at least one intermediate frame and its settled state. Do not infer visual quality solely from scrollWidth.

## 5. Print, export and delivery

STEP 12 changed ResumeModal and shared CSS. Export the resume with print styles and inspect both rendered A4 pages using an installed viewer or Ghostscript. Confirm no partial entrance opacity, transform offset, lingering backdrop or clipped content. Download the visiting-card PNG and inspect the actual image for the full name and intact layout. Test at least one export in reduced motion. Keep evidence outside public assets.

Run production build, TypeScript, alt-text and structured-data checks. Check dev server health. Separate application errors from controlled fixtures. Return a short evidence table covering the specific tasks above, measurements for the Contact press in both modes, working control labels, actual preference and state changes, screen sizes visually inspected, export results, changed files or zero edits and any limitations. Use PASS, FAIL, BLOCKED or NOT TESTED truthfully. Attach accessible captures if supported, otherwise give the local preview actions once. No repeated STEP 12 report. Stop before STEP 13.
