# STEP 06A — Restaurant Nerve Center engineering case study

Execute only when the owner sends this specification with authorization. STEP 05C is closed. Work locally in Yogananth J’s current React, TypeScript, Vite and Tailwind portfolio. This is a self-contained brief. Follow existing permanent instructions and Portfolio-Playbook.md where available. Inspect, implement, visually review, fix and verify. Do not stop at planning. Do not begin STEP 06B, add dependencies or agent systems, change external repositories, commit, push, deploy or publish.

## 1. What a visitor should learn

Give a recruiter a short answer to “What did you build?” and a technical interviewer a concrete answer to “What happens when the system recommends a change?” Build one interactive, source-backed explanation for the existing vibeathon-restaurant project. Use the existing details modal. Keep the ten-card gallery, two-project featured area and existing five simulators intact.

The story is about who decides whether a dish stays on the menu. In one specific workflow, a staff member can approve or dismiss an AI suggestion. Show the difference between those decisions and what happens if a referenced dish cannot be found. The portfolio illustrates code paths. It must never send a restaurant command.

## 2. Inspect before editing

Inspect ProjectModal, project data, architecture data, the lifecycle trace, FeaturedProjectShowcase, the gallery Details trigger, TerminalDrawer and SplitScreenWorkspace. Identify every way this project's details are opened. Record baseline focus, modal scrolling, code splitting and mobile layout. Preserve unrelated working-tree changes.

Use the existing restaurant record for title, stack, links and Vibeathon 6.0 Top 60 Solo Finalist context. Keep the 48-hour sprint as owner-provided context if already shown. Avoid repeating the same facts in several blocks. No business outcomes, user counts, accuracy claims, deployment claims or invented first-person history. Keep genuine development-tool disclosures.

## 3. Source evidence

The following source was inspected at Restaurant_Nerve_Center revision 298a03fcf28b9ec5fe7859e622596f68377fe3ef. Recheck read-only if available. These notes suffice if the environment cannot access GitHub. Do not fetch secrets or execute external code.

- The restaurant application’s Autopilot screen loads menu state and listens for menu_items changes among its Supabase subscriptions. Source https://github.com/YogananthJ/Restaurant_Nerve_Center/blob/298a03fcf28b9ec5fe7859e622596f68377fe3ef/src/routes/_authenticated/autopilot.tsx#L239-L246
- For an eighty_six_item suggestion, approveAction finds the item in the loaded menu by case-insensitive name. If no match exists, it throws before any update. If found, it requests an update by item ID setting is_available to false. It checks for a returned error. Source https://github.com/YogananthJ/Restaurant_Nerve_Center/blob/298a03fcf28b9ec5fe7859e622596f68377fe3ef/src/routes/_authenticated/autopilot.tsx#L324-L334
- A successful action is added to the approved set. Errors produce error feedback. Dismissal adds the suggestion ID to local dismissed state and filters it from the visible list. That dismissal does not update the menu. Source https://github.com/YogananthJ/Restaurant_Nerve_Center/blob/298a03fcf28b9ec5fe7859e622596f68377fe3ef/src/routes/_authenticated/autopilot.tsx#L377-L389
- The action card exposes Approve and Dismiss. Source https://github.com/YogananthJ/Restaurant_Nerve_Center/blob/298a03fcf28b9ec5fe7859e622596f68377fe3ef/src/routes/_authenticated/autopilot.tsx#L588-L594

Limit claims to this specific recommendation path. Do not assert universal manual approval, guaranteed consistency, transaction safety, persistent dismissal, automatic stock detection or a measured response time. Ops Copilot and Autopilot are separate screens. The existing copilot screenshot is not evidence of the approval UI. No new screenshots or fabricated app screens are needed.

## 4. Case study content and placement

Use one integrated editorial section inside the restaurant details experience. Prefer enriching or replacing a redundant paragraph near the overview. Preserve the distinct architecture, four-phase trace, existing source link, project navigation and close controls. Keep the summary discoverable on first opening. Do not add a second modal, route, new gallery button or a long section above Projects. Do not repeat the same case study in the full modal if an existing case-study container can be adapted.

Suggested copy can be tightened if needed.

- Eyebrow “Engineering case study”
- Heading “Who takes a dish off the menu?”
- Opening “A guest can order by QR code while the kitchen updates the menu. If a dish runs out, staff need a way to take it off sale without acting on every AI suggestion.”
- Decision “Autopilot proposes the change. A staff member decides whether to apply it.”
- Prompt “Compare the outcomes” with the persistent note “Illustrative example · No live restaurant changes”.

Keep the restaurant summary intelligible without interacting. Use one short example such as “Suggested change · Mark Wild Mushroom Risotto unavailable”. The item appears in the repository menu image. This is a hypothetical suggestion, not a recorded incident. Never imply the displayed screenshot is the initial state for the example.

## 5. One interactive comparison

Provide a named group of three native, mutually exclusive buttons. Use descriptive labels such as “Approved”, “Dismissed” and “Item missing”. Default to Approved. Use aria-pressed and a non-color cue. These buttons select explanatory scenarios. Do not style them as real operational commands. No Run Demo, pretend backend, network writes, loading animation, timers, fake success notifications, extra simulator record or change to hasSimulator.

Render one consistent outcome area with visible plain-language result, one short technical detail and a relevant source link that follows the active scenario. Suggested copy:

| Scenario | Visitor-facing result | Technical explanation | Relevant source |
| --- | --- | --- | --- |
| Approved | The dish is marked unavailable if the update succeeds. | The app finds the menu item by name and requests an update by ID with is_available set to false. | Lines 324–334 |
| Dismissed | The suggestion disappears. Menu availability stays the same. | The app hides the suggestion in the current view without writing to the menu. | Lines 385–389 |
| Item missing | The app reports the missing dish and skips the update. | The name lookup failed before a database request could be sent. | Lines 324–334 |

Use the exact pinned source links above, narrowing line anchors if useful. Give links meaningful labels such as “See the menu update on GitHub” and “See dismissal handling on GitHub”. Follow existing external link and focus conventions. Avoid generic “Learn more” links. No runtime GitHub fetch for these links. Preserve the existing general repository action.

Add one clear trade-off below the comparison. Suggested text “Staff review adds a step during a busy shift. It also lets the team reject a suggestion before it changes the menu.” If space permits, include one distinctly labeled possible improvement, “Next improvement · Pass a stable menu item ID with each recommendation so a renamed dish can still be identified.” Keep it separate from implemented behavior. Omit the improvement if it creates clutter.

## 6. Design and interaction quality

Use existing spacing, type scale, borders, shadows and theme variables. One crisp section with a strong question, restrained accent and ample reading space. Avoid a wall of badges, more nested cards, repeated headings, extra miniature diagrams or raw source dumps. Use the current technical monospace treatment only for labels and short code identifiers. Use ordinary body text for the story.

At wide modal sizes, arrange the problem and decision beside the interactive outcome if that improves readability. Below roughly 680 px of available content width, stack naturally. Use the modal or pane width rather than global viewport assumptions. Keep paragraphs concise. Do not clip outcomes or lock the section to a fixed height. Avoid horizontal scrolling and excessive empty space. Keep existing modal scrolling as the only reading scroll region.

- Mouse, keyboard Enter/Space and touch must work. Keep focus on the chosen button and announce just the changed result through a polite status. Do not announce the entire modal. Use visible focus styles and touch targets around 44 px where practical.
- Keep the selector stationary during changes. Avoid auto-scroll, URL changes, focus theft and distracting motion. Support light/dark, the four accents, all three densities and reduced motion. Check text contrast and non-color indicators.
- Keep scenario state local to the mounted restaurant case study. Reopen at Approved. Verify switching projects removes the restaurant content and leaves the original trace state independent. No duplicate IDs. Load case-study code with the existing lazy details experience, never eagerly through gallery artwork.
- Use the same restaurant details flow wherever it already exists. If the split pane or terminal uses only a compact summary, preserve it. Do not force the entire case study into the compact pane or duplicate content. Verify those routes still work. Preserve the existing terminal casestudy command and explain which entry points display the case study.

## 7. Final verification

Use existing Playwright/Chromium capabilities if available. Keep the dev server healthy. Test the final code in a local production preview. No external restaurant tests or writes.

1. Open through Featured → Restaurant → View project, then through the original restaurant card. Verify the title and default state. Exercise Approved → Dismissed → Item missing → Approved by click and keyboard. Record the actual visible result and href for each. Check no app API call or navigation is triggered by scenario selection, no change to the original trace, no scroll jump and no stale content.
2. Close with Escape and the close button. Verify focus returns to the exact opener and body scrolling is restored. Reopen after Dismissed and verify Approved. Open PDF RAG and another project. Ensure neither inherits the case study. Verify 10/10 project Details still work, original source actions remain correct and no duplicate IDs appear.
3. Inspect the final section at 320×568, 390×844, 667×375, 768×1024, 1024×768 and 1440×900. Include a narrow pane where applicable. Check long wording, active states, source links, modal scrolling, reachable close control and keyboard focus. Test both themes, representative combinations of all four accent colors and all three densities, reduced motion, touch emulation and zoom or reflow. Record what actually ran.
4. Confirm Restaurant screen selection, screenshot enlargement and PDF question selection still work. Preserve featured selections after details close, Browse all projects, filtering/reset, search focus, Back/Forward and split entry/exit. Preserve 10 gallery cards, 9 dedicated repository records, 5 simulator records and 10 architecture entries. Keep desktop Grid [3,3,2,2], Bento [2,2,3,3] and List 10. Smoke-test the five existing demos with one meaningful interaction each.
5. Run existing type, lint, image-alt, structured-data, build and local health checks. Check console, requests and page errors. Separate third-party failures from local failures. Fix scoped defects and rerun affected checks after final edits.

## 8. Delivery

Report files changed, placement and entry points. Include a three-row table with displayed outcome, source link, keyboard/focus result and network behavior. Include actual responsive observations, regressions and build outcomes. Use PASS, PARTIAL, FAIL, BLOCKED or NOT TESTED honestly. Inspect final desktop and mobile captures, including all three outcomes. If direct screenshot delivery is unavailable, state it once and give a short preview path. Do not publish a gallery or treat internal paths as downloads.

Stop after STEP 06A. No commit, push, publication, deployment or STEP 06B.
