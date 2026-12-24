# STEP 06D — CareerPilot from chat message to delivered reply

Execute this step only when the owner sends this file with authorization. This is the complete brief for Yogananth J’s local React, TypeScript and Vite portfolio. STEP 06C.1 repaired the mobile search badge width. Preserve that fix. Apply existing permanent instructions and Portfolio-Playbook.md where available. Inspect the current workspace, implement, visually review, test and repair confirmed issues. No new packages or agent systems, external repository edits, commits, pushes, deployment or publication. Do not begin STEP 06E.

## 1. Close the outstanding navigation checks first

Use the real controls in a local browser. Preserve uncommitted work. Record results before the new case study and confirm them on the final build. A failed test selector is not evidence of an application failure.

- At 1440×900 open the workbench using the actual Preferences control or the existing Project Directory entry point. Wait for the workbench to mount. Inspect its toolbar and computed accessible names. The public SplitScreenWorkspace.tsx renders buttons with text such as “40% / 60%” and aria-pressed. Look inside the workbench rather than the closed Preferences popover. Match flexible whitespace, using actual labels if they differ. Click all three ratios. Verify the pressed button, measured left/right pane widths relative to usable space, no unintended horizontal overflow, retained project selection and clean return to standard layout. Do not change correct markup to satisfy a brittle selector.
- Open a fresh ?section=projects&search=rag URL. Wait for lazy sections, search debounce and scroll settling. Record URL, visible section, selected nav, query, matching IDs and featured visibility. Navigate to another section with the UI, then Back and Forward. Confirm actual restored content and query for each history entry. The prior report showed section=home during a Projects test. Check the actual URL sync and scroll tracking before diagnosing a bug. Do not require a new history entry for each keystroke.
- Repeat deliberate scrolling after all initial programmatic scrolling has settled. Record input focus, scroll position across frames and whether any late callback moves the visitor away. The prior 14 px difference alone does not prove a defect. At 390×844 and 392 px width, recheck empty → w → empty and p → w. Input position should remain within 1 CSS px when there is scroll room and a stable viewport. Keep equal selected/unselected badge dimensions.
- If a regression is reproducible, repair the narrowest cause, verify again and report it separately. Avoid broad navigation rewrites. If the browser is unavailable, pursue existing tooling, finish independent work and mark gaps honestly.

## 2. Case study goal

Add one interactive explanation inside Details for careerpilot-ai only. Show how CareerPilot connects two messaging channels to a hosted AI workflow and handles long replies, failures and timeouts. Focus on the orchestration visible in the integration code. The existing local career roadmap simulator serves a different purpose and must remain intact.

This is an offline walkthrough. Never post a real message, start CrewAI, call Telegram or Discord, open a bot, collect personal information, read credentials or run external scripts. Use fictional sample values. No new simulator record or global route.

## 3. Evidence and pinned source links

The following files were inspected in YogananthJ/Careerpilot-Caspian at revision 32c87e0120dcc3e8f3f3011f7136d1b2fbef46ab. Use these facts if external access is unavailable. Optional reinspection must be read-only.

- Both channels use the same Caspian handler. It passes msg.text to ask_careerpilot. See https://github.com/YogananthJ/Careerpilot-Caspian/blob/32c87e0120dcc3e8f3f3011f7136d1b2fbef46ab/caspian_agent.py#L91-L134
- The client sends inputs.user_message to POST /kickoff and reads kickoff_id. It checks GET /status/{kickoff_id} up to 30 times. The first check has no deliberate initial sleep. Both request types specify timeout=30. See https://github.com/YogananthJ/Careerpilot-Caspian/blob/32c87e0120dcc3e8f3f3011f7136d1b2fbef46ab/crewai_client.py#L20-L54
- SUCCESS returns result.raw with a fallback string for a missing raw key. FAILURE or FAILED raises an error. Other states lead to a 2-second sleep. After the loop the client raises TimeoutError. This does not establish a fixed total duration or cancellation of the remote job. See https://github.com/YogananthJ/Careerpilot-Caspian/blob/32c87e0120dcc3e8f3f3011f7136d1b2fbef46ab/crewai_client.py#L56-L74
- The handler uses a 1,900-character slice size, computes the number of parts and calls thread.post for each slice in order. This is a choice in the project, not a claim about current platform limits. See https://github.com/YogananthJ/Careerpilot-Caspian/blob/32c87e0120dcc3e8f3f3011f7136d1b2fbef46ab/caspian_agent.py#L169-L190
- The exception handler attempts a generic retry-later reply. See https://github.com/YogananthJ/Careerpilot-Caspian/blob/32c87e0120dcc3e8f3f3011f7136d1b2fbef46ab/caspian_agent.py#L199-L214

Keep the integration layer distinct from CrewAI’s internal work. These files alone do not establish the number or names of hosted agents, task delegation, model choice, job placement results or uptime. Preserve separately supported claims. Do not present recommended skills from a sample career roadmap as technologies used by the bot.

## 4. Modal and visual design

Inspect ProjectModal, the three existing case studies, the CareerPilot record and trace, ProjectSimulator, split and terminal entry points. Use the existing case-study slot below metrics inside the lazy modal. Replace a redundant description only if the new text preserves useful context. Keep the architecture, methodology, insights, four-phase trace, roadmap simulator, links and close controls. No new gallery banner or duplicate case study in the compact pane.

Suggested copy:

- Eyebrow “Engineering case study”
- Heading “How does a long AI reply reach the chat?”
- Introduction “Telegram and Discord share one message handler. It sends the question to CrewAI, checks the run status and posts the answer back to the original conversation.”
- Persistent caption “Illustrative workflow · No messages sent”

Show a compact three-step path: “Message received”, “CrewAI run”, “Reply”. Label the shared input “Telegram or Discord”. Do not add a channel selector that has no effect. Use the existing palette, borders, monospace details and body typography. Make the changing outcome visually prominent. Use a single illustration of numbered message parts, not a fake chat transcript, typing animation or scrolling terminal. Keep actionable controls outside the illustration.

## 5. Interactive behavior

Use a named group of native buttons with three scenarios. Default to Long reply.

1. **Long reply** — A successful run returns text. Provide an accessible native select labeled “Sample reply length” with 1,900, 1,901 and 4,250 characters, default 4,250. Derive the count and part lengths locally using a single constant of 1,900. Display a concise summary and a numbered sequence, for example “3 messages” with “1,900”, “1,900” and “450 characters”. Use legible labels, not tiny proportional segments. Emphasize that the parts go to the same thread in order. Link “See reply splitting” to the exact handler lines 169–190.
2. **Run failed** — Show the FAILURE or FAILED branch and the attempted retry-later reply. No successful output or numbered parts. Link “See failure handling” to the client lines 56–74. Distinguish the attempted error message from an automatic rerun.
3. **Timed out** — Explain that the client stops waiting after 30 status checks without a terminal result and attempts the same user-facing error reply. It does not start another job. Link “See the polling loop” to client lines 40–74 using the pinned URL.

Display all states immediately with no real waiting. Preserve the chosen length when switching back to Long reply in the same modal. Reset to 4,250 and close the disclosure when the modal is reopened. Use a small pure local calculation for positive integer sample lengths. Test 1 → [1], 1900 → [1900], 1901 → [1900,1], 3800 → [1900,1900] and 4250 → [1900,1900,450]. No empty trailing part at an exact multiple. Do not use a live string input or generate thousands of visible characters.

Include a native disclosure “Why split the reply?” Explain that fixed-size slicing keeps each piece short but can split a word or formatting. Label paragraph-aware splitting as a possible improvement only. Link the shared handler and error reply to their pinned sources. Use descriptive links, preserve commit and line fragments, and follow existing safe external-link conventions. No runtime source fetches.

## 6. Accessibility and independence

Use aria-pressed, a non-color active indicator and clear focus styles. Support Enter, Space, touch and keyboard selection. Keep the scenario buttons stationary and focus on the triggering control. Announce one concise outcome through a polite status. Avoid duplicate announcements. Do not change URL, modal scroll, trace selection or simulator state when switching. Stack the path and wrap actions at small container widths. No horizontal page overflow, clipped chips or nested scroll area. Reuse the existing modal’s focus and scroll restoration. Respect light/dark, all accents, densities and reduced motion.

## 7. Acceptance and delivery

- In the final local production preview test Grid, Bento, List, split Details, the actual terminal alias for CareerPilot and cold load ?project=careerpilot-ai. Verify correct title, default length, all three scenarios, every sample length, disclosure and source hrefs. Record actual part lengths and evidence that no bot, CrewAI or other request is triggered by scenario controls. Verify focus on close including the cold-load main landmark fallback.
- Change the existing career roadmap scenario and lifecycle phase, switch case-study outcomes, then confirm both original states remain. Reopen and check reset. Verify the three other case studies retain their own behaviors and the remaining six projects render none. Keep 10 project records, 9 dedicated repository records, 5 simulator records and 10 architecture entries. Exercise one real control in each simulator.
- Inspect 320×568, 390×844, 667×375, 768×1024, 1024×768 and 1440×900, representative combinations of both themes, four accents, three densities, touch and reduced motion. Report native zoom or screen-reader testing only if performed. Preserve the two featured projects, Grid [3,3,2,2], Bento [2,2,3,3] and List ten entries. Verify the modal remains lazy.
- Run existing type, lint, image-alt, structured-data, build, targeted tests and server health checks. Separate unexpected local failures from external network limits. Recheck affected paths after edits. Leave the dev server healthy.
- Report changed files, navigation findings with measured split widths and history sequence, scenario outcomes, sample part calculations, source links, keyboard and focus results, visual findings and build status. Use PASS, PARTIAL, FAIL, BLOCKED or NOT TESTED accurately. Inspect final desktop/mobile captures. If attachments are unavailable, give a short local preview path and do not publish screenshots.

Stop after STEP 06D. No commit, push, deployment, publishing or STEP 06E.
