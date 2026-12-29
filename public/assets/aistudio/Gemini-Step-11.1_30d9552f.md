# STEP 11.1 — Verify mobile search stability, workbench exit and contact QR

The STEP 11 Contact redesign is accepted for this focused follow-up. Read this entire specification. Follow permanent project instructions and Portfolio-Playbook.md where available. Inspect the current local React, TypeScript and Vite workspace. Complete the checks, fix only reproduced user-facing defects in these paths and retest. Do not begin STEP 12, install packages, edit external repositories, send messages, open a real mail client, use an online QR scanner, commit, push, publish or deploy.

## 1. Resolve the 747 px discrepancy first

STEP 11 reported the Projects search document Y coordinate dropping from 2724 to 1977 at 390 and 392 px when filtering to RAG. This alone cannot establish whether the focused input moved on screen. Do not classify the issue as pre-existing or attribute it to Contact without baseline evidence.

The reviewed GitHub version of src/components/ProjectShowcase.tsx captures toolbarRef.getBoundingClientRect().top before changing the search. Its useLayoutEffect compares the next toolbar position and calls window.scrollBy with the delta when isDefaultUnfilteredView changes. The featured panel above the toolbar hides while filtering. The local code may differ. Inspect this path, the input, category count widths, FeaturedProjectShowcase and any competing scroll alignment in App.tsx. Preserve the existing featured behavior and reserved count badge widths.

Build a baseline production preview before edits. Test the actual focused input on the standard portfolio page. Use real keyboard input, pointer actions and emulated touch. Do not position the input again between before/after samples. Avoid element screenshots, focus calls, manual scroll correction or automatic locator scrolling during the measured interval. No force clicks or test-only production changes.

## 2. Measure what the visitor sees

At 390×844 and 392×844 navigate normally to Projects with All and empty search. Use Browse all projects or a normal wheel gesture to place the input comfortably below the sticky header with room to scroll in both directions. Focus it, let fonts, images and navigation settle, then record the baseline. Repeat at 1440×900 as a control.

For every sample record in CSS pixels, using the same input and timestamp:

- V = input.getBoundingClientRect().top, and input bottom
- S = window.scrollY
- D = V + S, the input’s document top
- T = toolbar.getBoundingClientRect().top
- R = V − T, input offset within the toolbar
- Header bottom, viewport height, featured panel presence, category row count, input focus and caret, query, URL and number of results. Record visualViewport.offsetTop and height when available, especially if they change.

Compare independent before/after values. ΔV = ΔD − ΔS. For example, if D drops by 747 and S also drops by 747, ΔV is zero. That is successful compensation. If S stays constant, ΔV is −747 and the input really moved. This example is not an observed result. R alone cannot establish stability because the whole toolbar could move.

Start a read-only requestAnimationFrame sampler before typing. Capture the input event, each rendered frame through the transition, the settled state and a sample after one second. Distinguish pre-paint layout changes from visible movement. Report maximum visible movement as well as final movement. Capture normal viewport screenshots before and after the RAG transition without scrolling the element into view.

Exercise empty → r → ra → rag, clear back to empty, rapid uppercase RAG, empty → w → empty, p → w while the feature stays hidden, no-match → reset, and Escape. Repeat the RAG path with the PDF RAG feature selected as well as Restaurant. Confirm one PDF RAG result for rag, restoration of all ten cards and the previous featured selection on clear. When typing, require focus and caret preservation, an unobscured input, stable chip rows, and less than 1 CSS px visible drift under stable viewport conditions. For clickable clear/reset controls assess intended focus separately. Test a cold /?section=projects&search=rag load independently of typing.

If there is a visible jump, compare toolbar movement, internal reflow, actual scroll delta, document bounds, browser scroll anchoring and competing navigation effects. Reproduce before editing. If a fix is justified, apply the smallest targeted correction and rerun the matrix. No hardcoded 747 px compensation, permanent empty feature space, focus forcing, global scroll suppression, disabling motion globally, polling or arbitrary timeouts. If the field remains stable, leave the implementation unchanged and correct the earlier test result. Do not infer physical keyboard behavior from desktop viewport emulation.

## 3. Exercise the real workbench exit

Use Project Directory → Open Dual-Pane Workbench at 1440×900 and exercise the Preferences entry where present. Select PDF RAG and check all three ratios, pane widths, retained selection and zero horizontal overflow. Open Details and close it. Inspect the actual rendered toolbar and accessible names.

In the reviewed SplitScreenWorkspace.tsx the exit is a button labeled “Return to Portfolio” at widths of 380 px and above and “Return” below 380 px. Scope the locator to the active workbench and use the actual accessible name, for example getByRole('button', { name: /^Return(?: to Portfolio)?$/i }). Avoid a guessed header selector. Click the visible button, verify the workbench unmounts and the standard page is usable, including Contact and Projects. Repeat with keyboard activation. Where the app supports narrow split mode, verify the short label at 375 px via the existing entry or by resizing. Never inject layout state to force a route.

## 4. Verify Contact QR contents locally

Use the real Show contact QR, Download QR and Save contact actions. Parse the downloaded .vcf and inspect the actual PNG. Check for already installed offline decoders such as OpenCV QRCodeDetector, zbar, ZXing, jsQR or a supported browser BarcodeDetector with qr_code. No installs, remote decoders, CDN scripts or external uploads.

If available, decode the exported PNG pixels and compare the decoded vCard with the downloaded file. Record exact equality and any line-ending-only normalization separately. Verify full name, canonical public email and links, no invented employer and no visitor draft data. If no decoder is usable, compare the actual QR encoder input against the downloaded vCard using an existing test seam or local test harness. Label encoder-input comparison and pixel decoding separately. A valid PNG or matching source text alone cannot prove scan success. If decoding is unavailable, report NOT TESTED and continue. Preserve the direct .vcf and email fallback.

## 5. Final verification and delivery

Recheck /#contact and /#credentials after settlement, the Contact template replacement guard, denied clipboard fallback, no unintended email handoff and lazy QR behavior. Preserve the existing design. Use synthetic data only. Run build, type check, image-alt and structured-data checks, confirm local server health and separate app errors from intentional mocks.

Provide a short table for each RAG baseline and final state showing viewport, feature, V, S, D, R, maximum visible drift, focus and verdict. Include workbench exit results, QR checks, files changed or zero edits, build status and limitations. Inspect final viewport captures and attach if supported. Never present temporary paths as downloadable evidence. Do not repeat the entire STEP 11 report. Stop before STEP 12.
