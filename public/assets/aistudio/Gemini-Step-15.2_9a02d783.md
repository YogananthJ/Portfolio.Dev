# STEP 15.2 — Close the remaining local verification gaps

Read fully and execute this step only. Apply permanent instructions and Portfolio-Playbook.md where available. Work inside Yogananth J’s current portfolio. Preserve all earlier changes, especially scroll cancellation in App.tsx and ProjectShowcase.tsx and the Vite release filter.

Build with existing tools and serve dist/ on loopback without server.ts. Block live external writes, Firebase traffic, analytics and emails before loading the app. No installs, publication, deployment, commits, pushes, backend creation or changes to public/ originals. Keep evidence private outside the release tree. Use Playwright with genuine pointer, keyboard and touch emulation. If a locator fails, inspect rendered roles, accessible names and source, correct the test and retry. No forced clicks, synthetic handler calls, test-only UI or state injection.

## 1. Offline retry and static hosting

The normal footer reportedly uses Firestore. Zero /api/visitors calls there is expected. OfflinePage.tsx reportedly makes a HEAD request on manual retry. Trace the component from the production entry point, the conditions that mount it and what the response actually means. Identify whether the goal is origin reachability or service health.

- If genuinely unreachable in the static app, give import and rendering evidence and mark this flow NOT APPLICABLE. Do not activate dormant features. If uncertain, mark BLOCKED.
- Otherwise use browser offline emulation and controlled local request interception to enter the actual offline screen. Activate the real retry control. Record requests per action, method, status, final visible state and focus. Test a disconnected network, timeout, reachable static origin returning 404 on the optional API, 200 HTML SPA fallback and successful recovery. Test automatic recovery separately if restoring connectivity dismisses the screen. HEAD has no response body. Do not require JSON parsing or infer API health from a shell response.
- Demonstrate that visitors can return to a usable portfolio after connectivity returns even without a deployed API. Verify no stuck busy state, reload loop or fabricated visitor count. A static 404 may indicate the origin is reachable. Judge behavior against the actual purpose. Do not mark a simulated response as exercised when its handler saw zero requests.

## 2. Resume Parser nested dialog

Open Projects → CrewAI Resume Parser → Details from a real gallery opener. Confirm project ID resume-parser. Run Demo and wait for Expand JSON to become enabled. Activate Expand JSON inside the simulator. The Featured Restaurant screenshot viewer is unrelated.

Check focus entry and Tab / Shift+Tab containment. First Escape closes only Parsed JSON Output and returns focus to Expand JSON with the parent still usable. Second Escape closes the parent and restores focus to its opener, body scrolling and clean URL. Record the visible dialog sequence 2 → 1 → 0, accounting for any inert parent hidden from the accessibility tree. Exercise at 1440×900 and 390×844.

## 3. Dual-Pane Workbench

At 1440×900 enter via Project Directory → Open Dual-Pane Workbench. Select PDF RAG. Discover ratio buttons inside the workbench toolbar, allowing percentage signs and whitespace. Activate 40/60, 50/50 and 60/40 in turn, including keyboard activation. For each, verify the active state, measure both actual pane widths relative to available space after dividers, preserve selection and check overflow. Confirm Details opens and closes. Exit via Return to Portfolio and verify the standard gallery responds. Empty selector arrays cannot pass.

## 4. Actual visiting-card downloads

Flip the Home card, open Download visiting card options and capture both real PNG and PDF downloads. Decode the PNG and rasterize the PDF with available local tools such as Ghostscript. Open both rendered images for visual review before cleanup. Record dimensions, PDF page count, legibility of Yogananth J, role and contact details, portrait, QR placement and clipping. Do not infer QR decoding from appearance. Report any unavailable renderer accurately. Leave the unrelated résumé page-two spacing unchanged unless actual clipping or overlap is reproduced.

## 5. Confirm the scroll fix and remaining critical assertions

At 390 and 392 px cold-load /?section=projects. Focus the visible search input promptly and type rag during initial alignment. Measure viewport top, focus and caret through settling and clearing. Require under 1 px visible drift, one result and ten restored cards. Verify an untouched delayed /#credentials still lands below the header, then deliberate user scrolling stays respected. Check Skills → CrewAI → project → real Back/Forward for stale dialogs.

For previously unreported release assertions, briefly verify PDF RAG passage IDs A/B/A, an actual interaction in each of five demos, featured selection restoration, Contact draft protection on template cancellation and clipboard denial, intercepted mailto encoding, vCard download, and résumé ATS clipboard/download equality. Use synthetic content. Confirm the draft marker is absent from outgoing requests, logs and unrelated exports. No real mail app or visitor writes.

## 6. Close the review

Zero edits is a valid outcome. Repair only confirmed defects in scope. Rebuild after edits and retest affected flows. Run lint, production build and local sitemap validation. Confirm the release excludes internal artifacts and preserves required assets. Recount dynamically if a new attachment arrived. Verify dev server health separately.

Return a compact evidence table with actions, measured values, outcomes and any changed files. Keep screenshots until all visual inspections finish. Offer private attachments only if supported. Otherwise give preview routes and state the limitation once. Clean only your own temporary files. Mark skipped tests explicitly. Use HOLD for unresolved critical local failures or missing critical evidence, otherwise READY FOR OWNER REVIEW — LOCAL ONLY. No formal compliance or live-host claims. Stop before STEP 16.
