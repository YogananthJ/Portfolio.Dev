# STEP 07.1 — Verify Skills navigation and finish the mobile visiting card

Execute this single follow-up in Yogananth J’s current React, TypeScript and Vite portfolio. Apply permanent project instructions and Portfolio-Playbook.md where available. The core STEP 07 design is accepted. Preserve its 39 skills across seven categories, global search, project evidence, desktop detail panel and mobile disclosures. Do not start STEP 08, install packages or reference systems, edit other repositories, commit, push, deploy or publish.

## 1. Scope and method

Use the current local workspace as authoritative. Inspect the working tree, App.tsx, URL tracking helpers, dialog focus handling, SkillsSection.tsx, SplitScreenWorkspace.tsx and DigitalVisitingCard.tsx before editing. Preserve unrelated changes. Build and run a local preview. Capture the baseline for the history journey and 390 px card before any fix. Use existing Playwright or equivalent browser tooling. Operate real visible controls by keyboard, mouse or emulated touch without forced clicks, synthetic click handlers or injected app state. Read-only measurements are welcome.

This task authorizes a targeted repair of the previously reported mobile name clipping and any other reproducible user-facing defect in the journeys below. Do not rewrite working components or change navigation conventions just to satisfy a test. Complete testing even if no edits are necessary.

## 2. Verify actual browser Back and Forward behavior first

The GitHub version of syncProjectFromUrl opens known project IDs on popstate and hashchange. That function alone does not clear a previous project when the URL loses its identifier. Inspect all local listeners before deciding whether the app is affected. The earlier report established that URL text changed but did not establish dialog visibility at each history entry. A synthetic pushState call is insufficient evidence.

1. Start at /?section=projects&search=rag with one PDF RAG result. Navigate through the real header to Skills, search CrewAI, select the CrewAI skill and open CareerPilot using its actual project button. Verify one visible CareerPilot dialog, correct URL and working controls.
2. With the dialog still open, use the browser’s real Back command. Wait for settlement. Record URL, section, visible project-dialog count and title, focus target, any inert background, body scroll lock and a real wheel or touch scroll outcome. If the destination has no project identifier, require zero project dialogs and an operable page. If the destination is Projects, require the preserved rag filter and one result.
3. Use Forward. A URL with a valid project ID should display exactly that project once. Check the actual rendered dialog and focus, not just the query string. Repeat Back and Forward twice to catch stale overlays. Close via Escape and verify that project state clears without wiping the Projects search. Confirm Skills retains its selection where still mounted. Restore the exact opener if available and visible, otherwise use a sensible visible fallback in the destination.
4. Repeat from a mobile Skills disclosure at 390×844 using Resume Parser. Exercise normal Close as well as navigation. Independently check a fresh /?project=pdf-rag cold load and closing to #main-content. Preserve any supported #project-… links and existing query/hash precedence.
5. If a real mismatch occurs, fix the smallest relevant synchronization path. Resolve the current URL to the appropriate project or no project on actual history navigation. Preserve replaceState versus pushState behavior. Do not introduce extra history entries, duplicate analytics, scroll jumps, focus theft, reloads or feedback loops. Preserve nested dialog behavior. If the real journeys pass, leave routing unchanged and document the observations.

## 3. Complete density and split-screen coverage

- Via the actual preference controls, test Compact, Comfortable and Spacious at 390×844, 768×1024 and 1440×900. Verify each preference took effect. For all nine combinations inspect Python’s long detail and CrewAI’s two project actions. Measure page and section overflow, check the bottom action is reachable, search stays focused, expanded content is readable and no detail region is duplicated. Check navigation with keyboard and reduced motion in a representative run.
- Resize across the actual 860 px Skills container threshold with a selected skill. Record container width rather than assuming it equals the window. Preserve selection and check one accessible detail instance, correct focus and no sticky header overlap. Check Java has coursework only and no project action.
- At desktop use Preferences or the existing Project Directory entry to open the Dual-Pane Workbench. Find controls by actual accessible names. Exercise 40/60, 50/50 and 60/40 ratios. Report pane widths, selected project, pressed state and overflow. Open Details from the workbench, close and return to standard layout. Confirm Skills still works. Do not introduce Skills into a pane where it was absent.
- Check the existing Skills lazy recovery once in an isolated local production preview. Discover the actual chunk, intercept that chunk only until fallback appears, check #skills remains present, then restore access and activate Reload Page. Confirm one user-triggered reload restores functional Skills. No automatic reload or source changes to simulate failure. Separate expected test errors from real errors.

## 4. Restore the full name on the visiting card

The prior 390 px back-face screenshot showed “Yoganant…” in the header. The GitHub snapshot has a truncate class on a display heading. Confirm the exact local cause. Navigate to Home and bring the card into view before testing. Wait for fonts and the actual flip to settle.

- Verify the full canonical name “Yogananth J” is visibly rendered on the back. Compare text geometry with available space and inspect an actual screenshot. DOM text alone cannot prove it is readable. If clipped, prioritize the name within the existing header. Use responsive layout, sensible wrapping or rearrange adjacent controls as needed. Avoid ellipsis, mid-word breaks, tiny type, horizontal scrolling, overlays and off-card content. Keep SHOW PHOTO fully visible and clickable. Preserve the typography, role, icons, controls, overall card design and desktop layout.
- Verify 320, 375, 390, 430, 768 and 1440 px widths. Check both themes at 390 px. Confirm no collisions with role, contact rows, download controls or footer. Inspect final captures of the entire back face at 320, 390 and 1440 px. If no clipping reproduces, provide measurements and leave the header alone.
- Exercise five desktop pointer flip/return cycles including a tilted approach to SHOW PHOTO, one keyboard round trip with focus restoration, one touch round trip and reduced motion. Check active/inactive face isolation. Escape from the nested export menu must leave the back active. Typing f in Skills search must not trigger the card shortcut.
- If card layout changes, verify real PNG, PDF and vCard downloads. Inspect rendered PNG and PDF for the full name, spacing and clipping. Verify the vCard FN field. Preserve the separate printable resume.

## 5. Final checks and evidence

Run existing production build, type check, alt and structured-data checks. Confirm development server health. Retest affected paths against the final build. Preserve the Projects search stability at 390 and 392 px, PDF RAG A/B/A, Resume Parser nested Escape, gallery counts and lazy modal loading. No unrelated redesign.

Provide a concise report with the before/after name and history evidence, real Back/Forward table including visible modal count, nine density results, three split measurements, card cycles, export checks if applicable, recovery, files changed and reasoning, build results and remaining limitations. Attach inspected screenshots if supported. If delivery is unavailable, give exact local preview actions and say so once. Never claim deleted files are accessible. Label unexecuted checks honestly and distinguish emulation from real device testing. Stop before STEP 08.
