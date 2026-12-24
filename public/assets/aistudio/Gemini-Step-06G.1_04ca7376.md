# STEP 06G.1 — Close the remaining interaction checks

Execute only this focused verification in Yogananth J’s existing React, TypeScript and Vite portfolio. Use permanent instructions and Portfolio-Playbook.md where available. This specification is self-contained. Do not start STEP 07, redesign the portfolio, install dependencies or agents, change external repositories, commit, push, deploy or publish.

## 1. Baseline and decision rule

The latest audit confirmed the PDF RAG winners A → B → A using individual DOM rows and verified the Event Management wording. Leave both intact. The old test script is gone. Do not claim to know exactly why it misreported winners. No full repeat of the ten-project audit is requested.

Inspect the working tree, existing controls, handlers, routes and available browser tools. Use a fresh production build served locally and existing Playwright or equivalent installed automation. Preserve prior work. Run the checks below in order. Use actual pointer, keyboard and touch interactions. No forced clicks, synthetic DOM clicks, triggering internal handlers, changing app state through the console or bypassing disabled controls. Read-only DOM measurements are encouraged.

If an initial test misses an element, inspect accessible names, active face, visibility, container, focus and state transitions before diagnosing an app defect. If a journey works, leave its implementation alone. If a genuine user-facing failure reproduces, record it first, fix the smallest relevant cause and repeat the affected journey on the final build. Zero product edits is a valid result. Do not stop after planning.

## 2. Terminal to project Details

The earlier probe typed a project command, saw text and expected automatic modal opening. Inspect TerminalDrawer.tsx, terminal data and App.tsx to establish the intended command and follow-up action. A text response may be the expected first step. Do not change the command to auto-open a dialog merely to satisfy a test.

- At 1440×900 open the terminal through its visible header control. Enter a supported command for Restaurant Nerve Center, such as "casestudy restaurant" if supported. Activate the returned project action such as "Inspect Project Details". Verify the actual project dialog, correct project ID vibeathon-restaurant, the Restaurant case study and one working scenario change.
- Reopen via Ctrl+K. Use a supported PDF RAG command and activate its actual action by keyboard. Verify pdf-rag opens and the correct case study and simulator are present. If the action intentionally targets the simulator, preserve that scroll destination. Record the exact commands and visible labels used.
- Check Escape closes only the topmost active layer, focus returns to the intended visible control or documented fallback and page scrolling is usable after the final overlay closes. Check URL state against existing navigation behavior. No hidden focus, orphan backdrop, duplicate project dialog or stuck body lock.
- Repeat one supported launch at 390×844 via the available mobile terminal entry. If a route is intentionally unavailable, show the source evidence and use an available entry. Never hardcode a numeric project index or rely solely on terminal output text.

## 3. Visiting card front, back and return

Inspect Hero.tsx and DigitalVisitingCard.tsx. Start from the home section in standard layout with overlays closed. The previous probe targeted a title attribute and used a forced click. An unchanged tooltip is insufficient evidence of failure.

- At 1440×900, click the visible front surface using the mouse. After the flip settles, confirm the back face is active and SHOW PHOTO is reachable. Move the mouse from the center toward SHOW PHOTO with tilt enabled. Check elementFromPoint at the button center resolves to the control or its descendant. Click normally and confirm the front returns. Repeat five cycles, including one approach from outside the card.
- Verify real face state from the implementation, such as active-face inert/aria-hidden attributes, visible controls, focusability and hit testing. Do not judge solely by CSS transforms or a constant label. Check that a nested back-face action such as opening and dismissing the export menu leaves the back active.
- Test keyboard Enter on the front, focus moving to SHOW PHOTO, keyboard return and focus recovery. Verify F works where normally enabled and typing f into project search does not flip the card. Check one 390×844 emulated touch round trip and one reduced-motion round trip. Record actual successful cycles and missed interactions. Capture any failure before changing code.

## 4. Scroll and history

Clarify the prior phrase “manual scroll resets to 0”. Distinguish a deliberate return to the top, navigation to Home and unexpected scrolling while stationary.

- At 1440×900 and 390×844 open /?section=projects&search=rag. Wait for fonts, lazy content and navigation scrolling to settle. Verify the search term, one PDF RAG card and absence of the featured panel.
- Use a real mouse wheel or supported touch scroll to move within the page to an attainable nonzero position away from either boundary. Wait for the gesture and momentum to finish. Without navigation or further input, record scrollY at 0, 100, 300, 600 and 1000 ms. Require no unexpected reset or drift beyond 1 CSS px after settling. If movement occurs, investigate layout shifts, scroll tracking and route effects. Repeat with a different destination before concluding.
- Navigate to Skills using the UI. Use Back and Forward. Check that each intended section, query and result state is restored according to the existing routing contract. Distinguish route-driven repositioning from idle movement. Confirm a deliberate Back to Top action reaches zero. Do not introduce new history semantics.

## 5. Two short evidence checks

- The previous audit established that Resume Parser Copy and Download were enabled. Run each of the two sample candidates and actually download and parse each JSON file. Compare with the displayed JSON and clipboard contents where supported. Expect name, email, phone, skills, education, experience, certifications, projects and achievements as the nine top-level keys. Record any permission limitation separately. An enabled button alone is insufficient.
- The previous audit saw 22 external GitHub HTTP 403 console entries. Do not assume a retry loop or a rate limit based solely on status. In a clean, isolated browser context use browser routing to simulate a 403 for one repository summary endpoint only. Open, close and reopen the same project three times without reload. Count requests to that exact endpoint, check the existing session cache contract, and confirm usable project content with no invented metrics. Keep the mock out of product code. Distinguish same-session behavior from separate test contexts. Do not repeatedly hit the live API or redesign the GitHub dashboard. Record an unrelated service limitation separately.

## 6. Delivery

Run the existing build, TypeScript, alt and structured-data checks and check the configured development server. If code changed, retest the affected flows in the final production build and verify nearby features. Inspect desktop and mobile captures of terminal launch and the active visiting-card back face. Attach images if supported. Otherwise provide exact preview paths and actions and state the delivery limitation once. Keep artifacts out of public assets.

Return a short evidence table with actual actions and outcomes for terminal, card, scrolling/history, JSON exports and isolated GitHub failure handling. Include scroll samples, request count, changed files or zero edits, final build checks and any limitations. Distinguish PASS, FAIL, BLOCKED and NOT TESTED. Never equate emulation with physical-device testing. No repeat of earlier completion reports. End after STEP 06G.1.
