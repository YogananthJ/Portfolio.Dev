# STEP 10.1 — Verify where credential links land

Execute this narrow follow-up only. The STEP 10 credential design, content, terminal corrections and résumé changes are accepted. Apply permanent project instructions and Portfolio-Playbook.md where available. Work in the current local React/Vite portfolio. Do not start STEP 11, install dependencies, commit, push, deploy, publish or change other repositories.

## 1. Resolve one ambiguous measurement

The STEP 10 report marked cold /#credentials as passing with hTop=1693 and hdrBot=65. It omitted the viewport height, coordinate system and timing. This could be a document coordinate, an early measurement or an actual navigation failure. An element below the screen also clears the sticky header. Establish current behavior before editing. The old test was deleted, so do not invent an explanation for its numbers.

Inspect local src/App.tsx, src/utils/urlActivityTracker.ts, ExperienceSection.tsx, WhyHireCard.tsx, the lazy Experience boundary and existing scroll/focus helpers. The public GitHub copy can be older. Use the local implementation. Identify which element owns #credentials, the actual heading inside it and the visible sticky header. Check actual shortcut destinations.

## 2. Measure without moving the page

Use a fresh local production build and installed browser tooling. Start each cold test in a clean browser context at /#credentials with no prior position or preferences. Let the app navigate itself. Do not call scrollIntoView, scrollTo, locator.focus, click the destination, take an element screenshot or use any helper that brings the target into view before recording the result. A normal viewport screenshot with fullPage false is appropriate.

Wait for the real lazy content, fonts and layout. Record samples at first visible DOM render and after scrolling and layout settle, then again one second later. Use a bounded wait for stable geometry so a failed navigation cannot hang the test. Do not wait for the assertion itself to become true before measuring.

Read all rectangles from the same viewport via getBoundingClientRect(). Record these values in CSS pixels:

- Current URL, viewport width and height, window.scrollY and visible sticky header bottom.
- Actual “Courses & certification” heading top and bottom, and heading document top computed as rect.top + window.scrollY for comparison.
- Whether the heading has nonzero visible dimensions, is unobscured and fully inside the usable viewport. Check both rect.top >= headerBottom - 1 and rect.bottom <= innerHeight + 1. Confirm its center is not covered by an overlay. Inspect the heading, not the full credentials container, which may be taller than the screen.
- Whether the heading stays visible after the final one-second wait. Check the actual viewport screenshot for readable text and the start of the credential section. Do not require an exact top offset when scrolling is clamped at the page end.

## 3. Real journeys

1. Cold-load /#credentials at 1440×900, 390×844, 320×568 and 667×375. Include reduced motion in one separate run.
2. In a fresh context delay the actual ExperienceSection production chunk by about 800 ms before allowing the original response. Verify cold navigation still reaches the target after mount. Do not alter product code to simulate the delay.
3. At desktop and phone widths activate “View courses & certification” from the journey and the current WhyHireCard shortcut using real controls. Exercise any existing mobile credential shortcut. For each record the intended destination and measured result. Only require a direct credentials landing for actions that promise it. Verify keyboard activation and a logical next Tab destination.
4. Check real Back and Forward using the application’s existing history semantics. Confirm /#education and /#experience cold links still land on their intended content. Check an open credential disclosure does not break a repeat visit to the section. Scroll away manually after landing and verify no delayed jump back.

## 4. Correct only a demonstrated defect

If the final viewport checks pass, leave the app unchanged. If a visitor lands on the wrong section, below the fold or under the header, reproduce the failing path first. Trace hash parsing, section load order, anchor mount, header offsets, scroll restoration and any competing navigation. Use the smallest fix compatible with existing helpers. Avoid global scroll rewrites, hardcoded offsets, persistent polling, arbitrary production timeouts, repeated scrolling or overriding the visitor’s next action. Clean up any temporary observer/listener when navigation finishes, changes or is cancelled. Preserve reduced motion, project query parameters and #project-... deep links.

After a fix rebuild and rerun the affected matrix. Smoke-test Skills → CrewAI → project → browser Back/Forward, /?section=projects&search=rag and /?project=pdf-rag. Confirm Topics covered disclosures, the two course records, owner-reported MongoDB certification and four dated terminal stages remain intact. Run existing build and lint checks. No unrelated redesign or repeated full portfolio audit.

## 5. Delivery

Report a compact table with route, viewport, header bottom, heading top/bottom, scrollY, document top, final visibility and result. Include the delayed-load outcome, shortcut results, any actual fault, changed files or zero edits, build status and limitations. Inspect at least one desktop and one phone viewport screenshot before cleanup. Attach if supported. If blocked, give exact preview routes and do not present deleted files as available. Stop before STEP 11.
