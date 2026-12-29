# STEP 10 — Courses and certification

STEP 09 is accepted. Execute STEP 10 only in Yogananth J’s current React, TypeScript and Vite portfolio. Read the whole file and apply permanent project instructions and Portfolio-Playbook.md where available. Inspect, implement, review actual renders, test, correct confirmed defects and retest. Stop before STEP 11. Do not install packages or agent systems, commit, push, deploy, publish, change external repositories or upload personal documents.

## 1. Goal

A recruiter should see at a glance which two Anthropic courses Yogananth completed, which certification he reports and what each covers. Keep issuer links distinct from personal evidence. Deliver a concise, accessible #credentials section within Experience, consistent with the existing timeline, education and Skills design. Preserve every working navigation route. No separate page, new gallery, PDF viewer or project simulator.

## 2. Inspect and reproduce first

Inspect src/components/ExperienceSection.tsx, src/utils/engineeringJourney.ts, src/data/portfolioData.ts, src/types/portfolio.ts, TerminalDrawer.tsx, ResumeModal.tsx, Hero.tsx, WhyHireCard.tsx, SkillsSection.tsx, skillsEvidence.ts, App.tsx, urlActivityTracker.ts and any other actual credential consumers including structured data. Inspect the working tree and preserve unrelated changes. Capture current desktop and phone views and the actual terminal outputs for timeline and certifications.

In the GitHub version reviewed, TerminalDrawer maps every TIMELINE record, renders t.period and uses key={t.period}. A legacy certification record has period 2025 and several other entries share that year. The local STEP 09 UI displays four dated milestones and a separate undated reference. Check whether the local terminal or other surfaces still publish the legacy date, duplicate React keys, or outdated summaries. Check development console warnings as well as production rendering. Never infer success from the command simply opening.

## 3. Record-level truth

Use the existing CERTIFICATIONS array as the source of truth. Preserve stable IDs and actual issuer destinations. Do not infer verification from a URL, the kind of credential, a badgeCode, a filename or a date on a separate timeline entry.

| ID | Title | Issuer | Visible classification | Evidence line | Destination |
|---|---|---|---|---|---|
| claude-101 | Claude 101 | Anthropic | Course completion | Certificate of Completion | https://anthropic.com |
| claude-code-101 | Claude Code 101 | Anthropic | Course completion | Certificate of Completion | https://anthropic.com |
| mongodb-associate-dev | MongoDB Associate Developer | MongoDB | Certification | Owner-reported | https://www.mongodb.com |

The two completion certificates were reviewed by the owner. No public certificate URLs, public credential IDs or issue dates were established. No issuer verification evidence for MongoDB has been supplied. Use these facts as given. Do not publish, copy, embed or search for private PDFs. Do not introduce new records, dates, organizations, credential numbers, verification buttons, decorative seals, QR codes, signatures or “Certified Claude Developer”. Preserve internal keys as internal only. Do not add unknown dates to metadata or replace missing information with placeholders.

Keep existing valid descriptions and skill topics available. Write in plain language and avoid claiming that coursework proves work experience, certification or a particular project outcome. Suggested concise summaries, subject to the actual local records:

- Claude 101 — “I studied how to structure prompts, manage context and recognize model limitations.”
- Claude Code 101 — “I explored how to navigate a codebase, refactor code and check changes from the command line.”
- MongoDB Associate Developer — “Topics include document modeling, indexing and aggregation pipelines.”

## 4. Visual design and interaction

Keep the existing order of dated journey, undated reference, Education and #credentials. Preserve the single #experience parent, #education and #credentials target IDs and lazy recovery. Keep the existing “View courses & certification” reference working.

- Heading “Courses & certification” in the correct existing hierarchy. Add a restrained count line derived by kind, currently “2 courses · 1 certification”. Handle singular and plural. Never call the combined three “certifications”. Do not introduce a new top-level section number.
- Use one coherent editorial layout. On wide containers show two equally weighted Anthropic course cards side by side and one full-width MongoDB row underneath. The row may place title and classification on the left and summary and actions on the right. Use equal reading prominence for the evidence lines. On narrow containers stack all three in source order. Use section container width, sensible line length and content-driven heights. Avoid a stranded half-width third card, excessive empty panels and clipped labels.
- Each record shows issuer, title, classification, one concise description, the visible evidence line, an explicit “Visit issuer” link and a compact “Topics covered” disclosure containing the existing skillsLearned items. Keep essential classification and evidence visible when collapsed. Never repeat the same claim as title, badge and paragraph. No empty disclosure if topics are absent.
- Use a native details/summary for topics. Allow independent expansion. Use a visible open/closed indicator, meaningful accessible name incorporating the credential title, visible keyboard focus and comfortable touch targets. Use a semantic list for topics. Keep links outside the summary. Cards themselves are static. No card-wide click, hover lift, flip animation, nested dialog, infinite motion or fake progress meter.
- Provide one concise shared clarification, “Issuer links open the organization’s website.” Keep the label “Visit issuer” on each actual link. Accessible names should distinguish the two Anthropic courses, identify the issuer and indicate a new tab. Preserve target="_blank" and rel="noopener noreferrer". Allow the existing UTM helper if it preserves the destination. Never call a homepage “Verify credential”, “View certificate” or “Proof”.
- Retain warm/light and dark tokens, four accent choices, density settings, bold typography, measured borders and the existing visual language. Keep “Owner-reported” legible in normal text without warning red, success green or checkmark implications. Avoid relying on color alone. Respect reduced motion. No forced scroll when expanding. Do not use truncation or hidden overflow to disguise layout issues.

## 5. Consistency and code boundaries

Prefer focused edits in the existing component or a small component imported inside the Experience lazy boundary. Use the current data model and derived counts. A small shared formatting helper is appropriate where it prevents contradictory labels. Keep issuer affiliation and personal evidence separate in rendering even when a record has no URL. Do not create a second hardcoded credential registry or load the Experience bundle just to render terminal text.

For the terminal timeline, show the four actual engineering stages in their current order and one undated reference to the certifications command if useful. Reuse a lightweight existing selector or filter by stable record type as appropriate. Replace duplicate period keys with stable unique identities when present. Keep legitimate 2025 project years, 2024–2025 coursework and all education periods. Check the terminal certifications command still shows the three correctly classified entries and issuer destinations. Where safe, retire any stale dated credential record at its source after auditing consumers and preserving legitimate topics. Do not delete data blindly or perform a global year replacement.

Preserve the Hero’s “2 Anthropic courses completed”, the Vibeathon result, accurate WhyHireCard shortcut, Skills coursework and MongoDB project distinction, terminal command names, 2-page A4 resume, ATS text and original print isolation. Correct only confirmed inconsistencies on these surfaces. A compact equivalent in print is fine. No redesign of Education, Hero, timeline, GitHub, contact or resume. No unrelated global CSS, router or analytics rewrite.

## 6. Acceptance tests

Use existing tools and a fresh local production build. Use real browser clicks, keyboard actions, touch emulation and history navigation, without forced clicks or injected UI state. Measure and report actual outcomes.

1. Confirm exactly three unique records, two courses and one certification. Assert each rendered title, issuer, kind, evidence line, link origin/path, visible label and accessible name against the table. Confirm zero public badge codes, unsupported dates, verification claims or credential PDF requests. Test the specific record containers rather than searching for 2025 across the entire page.
2. Open each Topics disclosure by pointer, Enter and Space. Check focus remains visible, other entries retain their state and hidden topics are not interactive. Check touch at 390 px, resize while expanded and verify no extra network requests or URL changes. Inspect the real rendered link attributes and new-tab behavior. Report external reachability separately if unavailable.
3. Test cold /#credentials, the STEP 09 undated shortcut, the actual WhyHireCard route and any existing mobile shortcut. Check heading clearance under the sticky header after lazy settlement. Test Back and Forward, /#education, /#experience and a project deep link. Confirm no duplicate IDs, stuck locks or stale project dialog.
4. Run terminal timeline and certifications. Capture the credential-related output, four dated engineering stages, repeated-year rendering and zero duplicate-key warnings in development. Check Hero, Skills, WhyHireCard, resume and any structured credential facts for contradictory claims. Download ATS text and compare with clipboard. Print the actual resume to A4 PDF and inspect both rendered pages for clipping, accurate labels, intact project years and no duplicated credentials. Preserve the 2-page layout.
5. Test 320×568, 390×844, 667×375, 768×1024, 1024×768, 1440×900 and 1920×1080. Check all panels collapsed and expanded, long topic wrapping, 200% browser zoom if available, both themes, all four accents, three densities and reduced motion. Measure section and page overflow. Check normal text contrast of at least 4.5:1 and visible focus against adjacent surfaces. Distinguish narrow viewport simulation from genuine browser zoom and physical device testing.
6. Smoke-test Vibeathon → Restaurant Details → Escape and exact opener return, Skills → CrewAI → project → Back/Forward, 10 projects, 9 dedicated repos, 5 simulators, GitHub calendar toggle and workbench return. At 390 and 392 px measure the Projects search input’s vertical top and toolbar-relative offset across empty → w → empty and p → w after fonts settle. Target less than 1 px movement with focus retained. Horizontal position and width alone cannot verify the original vertical jump.
7. Run the current production build, TypeScript, alt-text check, structured-data validation and dev server health check. Separate local errors, React warnings, blocked external services and intentional test failures. Diagnose and repair in-scope defects and rerun affected tests on the final build.

## 7. Delivery and stopping point

Give a concise fresh report with changed files, the three-record evidence table, before/after terminal date and key findings, navigation, layout measurements, keyboard checks, rendered resume and ATS results, regressions, build results and clear limitations. Inspect actual final captures at desktop light, desktop dark, phone expanded and 320 px. Attach accessible images if supported. Otherwise give the exact preview route and actions and state the delivery limitation once. Keep test evidence out of public assets. Do not claim deleted screenshots are accessible. Do not start STEP 11.
