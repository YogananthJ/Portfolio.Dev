# STEP 14.1 — Visible labels, keyboard access and final accessibility checks

Execute this focused follow-up in Yogananth J’s existing React, TypeScript and Vite portfolio. STEP 14’s confirmed repairs are accepted. The previous report ended mid-sentence. Treat missing evidence as unconfirmed. Read this whole specification and apply permanent project instructions and Portfolio-Playbook.md where available. Stop before STEP 15. Do not install packages, use remote scanners, send mail, open an email app, commit, push, publish or deploy. Do not create prompt files or test artifacts under public/ or delete or move any owner files.

## 1. Verify the visiting-card name first

STEP 14 reported visible “SHOW PHOTO” and aria-label="Flip digital visiting card back to portrait photo". If that override supplies the computed name, it omits “Show photo”. Users of voice commands may be unable to activate the control by its displayed words. Reference WCAG 2.2 SC 2.5.3, https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html .

Inspect the live local DOM and browser accessibility tree with the back face active. Record visible text, computed accessible name, role and focus state before changing anything. If confirmed, prefer the native button’s visible text as the accessible name by removing the redundant override. If context is needed, use a name such as “Show photo of Yogananth J” with the visible phrase first. Avoid competing labels. Keep the accessible name in sync if the label changes at narrow widths. Do not restore interactive semantics on the back-face container.

Recheck with a role/name locator starting with Show photo (case-insensitive) and actual Tab, Enter, Space and pointer interaction at 320, 390 and 1440 px. Confirm face isolation, focus on the return control after flipping, focus recovery on return, and Escape from Download returns to its trigger. Confirm image and card controls remain visible and unclipped.

## 2. Check related controls and shortcuts

- Compare computed names with visible labels for the front-face trigger, Download, Save vCard, Copy email, project actions, Topics covered, Preferences switches and responsive Return / Return to Portfolio. Check actual button names via accessibility snapshots or browser APIs. Ignore decorative icons and normalize case and whitespace. Inspect ambiguous cases manually. Keep descriptive names for icon-only controls. Do not mass-rewrite aria-labels.
- Confirm Card Flip Shortcut (F) has an exposed name and on/off state, keyboard operation, and persists off after reload. Check the disabled setting still permits explicit flipping. In the enabled state verify no unintended flip in Projects or Skills search, Contact fields, terminal input, open dialog or nested export menu. Test an upper-case F as well as lower-case f. Confirm Ctrl/Cmd+K continues to work.
- At 320 px and short landscape, check the enlarged Preferences panel can scroll to its last control, Escape restores focus and no fixed layer covers a focused item.

## 3. Complete unreported journeys

Use a fresh local production preview and real keyboard input. Use read-only measurements, no forced clicks, programmatic focus shortcuts or injected application state. Use existing installed tooling. If axe-core is unavailable, continue with browser accessibility snapshots and manual keyboard and visual checks. Avoid repeating the full earlier contrast sweep unless a shared token changes.

1. GitHub calendar — With local network fixtures exercise populated, confirmed zero, unavailable and saved-data states. Tab into the calendar, move with arrows, inspect accessible day names and counts, scroll into view, leave with Tab and return with Shift+Tab. Check the text alternative and distinctions between zero, missing and future cells. Verify range selection and Export dialog Escape focus return. Do not make repeated live requests.
2. Simulator and error recovery — Confirm the ten projects open correctly and exercise one meaningful keyboard interaction in each of the five simulators. Include range controls, non-color result feedback, nested JSON and PDF RAG A/B/A. In a clean context fail the actual simulator chunk once. At 390×844 and 667×375 verify the notice leaves focused Close, Reload Page and footer controls visible and operable. Check that the unsaved-draft warning is available to assistive technology. No spontaneous reload. Restore traffic before exercising the explicit recovery action with synthetic data only.
3. Navigation — Confirm the skip link actually moves keyboard navigation to main content. Test mobile drawer, Quick Actions, terminal → project → Escape twice, Skills → CrewAI → Jump to details → project → Back/Forward and keyboard access to both workbench panes. Confirm logical focus destinations and no stuck scroll locks or remaining interactive content behind a modal.
4. Contact — Verify the single summary alert and field-specific accessible error descriptions. Correct one invalid value and check that its error clears without erasing other inputs. Check disabled clipboard fallback and a QR disclosure in dark mode. No mail handoff or real personal form data.
5. Visual inspection — Inspect dark-mode focus and validation at phone and desktop widths, one nested dialog, the bottom-right recovery toast and a narrow disclosure. Include forced-colors emulation if supported. Check keyboard focus indicators against adjacent colors and readable text after the earlier accent changes. Verify reflow with expanded content at 320 CSS px. If true 200% browser zoom or speech output is unavailable, distinguish those limitations from viewport emulation and accessibility-tree checks.

## 4. Delivery

Make the smallest changes for confirmed barriers. Preserve existing content, shortcuts, visual identity, reduced motion, performance and lazy boundaries. Rebuild and rerun affected checks. Run existing TypeScript, alt, JSON-LD and server health checks. Keep intentional mock failures separate from app errors.

Return a concise visible-label versus computed-name table before/after, keyboard outcomes, GitHub and failure-state evidence, actual changes, remaining blockers, build status and any NOT TESTED items. Include screenshots privately if supported or exact local preview actions if blocked. Do not claim formal WCAG compliance. Do not repeat the full STEP 14 report. End before STEP 15.
