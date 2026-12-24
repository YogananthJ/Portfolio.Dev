# STEP 06C.1 — Keep the mobile project search field steady

Execute this single corrective step in the existing local Yogananth J portfolio when the owner sends this file with authorization. The Wildfire case study is implemented. Its regression run exposed an unresolved mobile search shift. This is the full specification. Apply existing permanent instructions and Portfolio-Playbook.md where available. Inspect, reproduce, implement a minimal fix, visually review and verify. Do not start STEP 06D, install dependencies, edit external repositories, commit, push, publish or deploy.

## 1. Reproduce the exact failure

At 390×844 in the standard unfiltered Projects view, the prior run reported a focused search input at top 405.0 CSS px. Entering “w” returned 9 cards and moved the input to 365.1 px. Clearing restored 405.0 px. The control query “p” returned 10 and moved only 0.1 px. Desktop “w” at 1440×900 moved 0 px. These are reference observations, not coordinates to set or result counts to hardcode.

Use the actual gallery input and browser keyboard events. Reproduce from the Projects heading after scrolling the field to about mid-viewport, then separately from Browse all projects. Wait for fonts, transitions and programmatic navigation to settle before typing. Use a fresh context without saved search. Preserve existing preference state outside that context. Record the current implementation and measurements before editing. If the exact counts now differ, record them and identify a real query that crosses from 10 to a single-digit count.

## 2. Prove the cause

Inspect the current src/components/ProjectShowcase.tsx, relevant styles, featured block and URL/scroll handling. The public source measured toolbarRef in captureToolbarAnchor and compensated in useLayoutEffect on isDefaultUnfilteredView changes. The category buttons and dynamic count badges come before searchInputRef. Confirm what the local workspace actually does. A change in the width of “10” versus “9” could let a row wrap differently. This is a hypothesis, not a conclusion.

Before typing, immediately after layout, after one or two animation frames, and after the URL debounce and motion settle, capture:

- input top, toolbar top, input top minus toolbar top, window scrollY, visible toolbar height and page scroll limits
- category names, counts, actual button and badge widths, row count grouped by numeric top, and live summary height
- active element, input value, selection/caret, feature visibility, URL, matched cards, and visualViewport height/offset if available

Use the identity “input position change = toolbar position change + change in input offset inside toolbar”. If the toolbar stays put but the offset changes by a row, isolate the category reflow. If both move together, investigate feature collapse, browser scroll anchoring, focus scrolling, URL restoration or scroll clamping. Compare “p” → “w” without clearing so the feature remains hidden. Check other counts too. Do not assume this issue predates the recent edits unless reproduced on an earlier revision.

## 3. Implement the least disruptive fix

- If the category counts cause reflow, reserve consistent numeric badge space for all supported counts using tabular numerals, matching padding and borders, and a minimum inline size based on the maximum possible digit count. Use the actual data. Keep badges centered. Allow natural wrapping at narrow widths, zoom and larger text. Keep every category accessible. If this fully resolves the jump, retain the existing compensation.
- If an offset change still occurs, consider anchoring the actual focused search field across relevant changes instead of only the toolbar. Measure before the event and correct in the appropriate layout phase. Respect scroll limits. Do not stack two independent scroll corrections. Avoid stale measurements and avoid scrolling the page on unrelated updates.
- Preserve keyboard and pointer workflows. Do not force focus on every render, remount the input, interfere with composition, change the query, dismiss the keyboard, hijack normal scrolling, or override deliberate Back/Forward navigation. Preserve the existing focus target for category actions, clear/reset, the Browse shortcut and sticky header clearance.
- Do not hardcode a 40 px offset, phone model, test letter or initial position. No artificial spacer rows, hidden filters, overflow clipping, global scroll-anchoring changes, polling loops, arbitrary production timers or changes to ranking/search data. No redesign or unrelated cleanup. If the current app already passes, report actual measurements instead of forcing a code change.

## 4. Verify the final code

Use existing browser automation against a fresh local production build and check the original 390 px reproduction on the dev server. Test fixed viewport geometry separately from keyboard opening or resizing. Record unavoidable scroll boundaries and physical-device limitations honestly.

1. At 390×844, test empty → w → empty, empty → p → empty and p → w → p via selected text replacement. Test rag, a no-match query, backspace to empty, Escape, clear button, reset, rapid typing and paste. Repeat with Restaurant and PDF RAG selected before filtering. Verify correct counts, query, caret, focus and restored featured selection. A filter should still hide the feature and clearing it should restore exactly one in standard mode.
2. At 320, 360, 375, 390, 393, 412, 430, 667, 768, 1024 and 1440 CSS px widths, compare input position before and after w, p and clear. Add a width immediately on either side of a measured chip-wrap boundary if one exists. Test the three densities at 390 px and representative light/dark, reduced motion and touch emulation. Inspect the actual narrow toolbar visually. Do not shrink labels or targets to pass.
3. Acceptance target for typing and keyboard clearing while focused, with room to scroll and stable viewport: at most 1 CSS px vertical movement from baseline, including intermediate rendered frames. Check both directions and after URL synchronization. If the target cannot be met, mark the affected case PARTIAL and explain the measured constraint. A final return to the starting position does not erase an intermediate jump. Report any changed focus separately when intentionally activating a button.
4. Verify header and Hero navigation, Browse all projects, active category filter, direct ?section=projects&search=rag, Back/Forward, Reset Filters and empty state. Confirm no scroll theft after a deliberate manual scroll. Preserve Grid [3,3,2,2], Bento [2,2,3,3], List 10, tablet pairs, mobile single column, three split ratios and no featured block in split mode. Check no clipping or horizontal page overflow.
5. Smoke-test Restaurant, PDF RAG and Wildfire case studies and the current simulator controls. Leave their logic and disclosures unchanged. If the actual wildfire scenario label literally says “POST · timeout=180 fails”, replace only that ambiguous caption with “Inference request timed out”. The configured timeout value is not itself a failure. Keep Image, Video and Service error silent and local. Recheck narrow wrapping and outcome text.
6. Run existing lint, type, alt, structured data and production build checks. Confirm local server health, unexpected console/page errors and network errors separately. Preserve unrelated edits. Do not contact inference endpoints or deliberately exhaust GitHub API limits.

## 5. Delivery

Return the confirmed cause, changed files, and a compact before/after table for 390 px showing query, result count, category rows, toolbar top, input offset within toolbar, input top, maximum observed movement and focus. Summarize other widths, appearance checks, navigation, case studies, build and untested items. Use PASS, PARTIAL, FAIL, BLOCKED or NOT TESTED accurately. Inspect before/after screenshots if available. If chat attachment delivery is blocked, state that once. Do not publish evidence.

Stop after STEP 06C.1. Do not start CareerPilot or change external code.
