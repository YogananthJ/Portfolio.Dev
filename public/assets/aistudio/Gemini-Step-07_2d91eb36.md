# STEP 07 — Skills in practice

STEP 06G.1 is accepted. Execute this step only in Yogananth J’s current React, TypeScript and Vite portfolio. Read the complete file, follow the permanent project instructions and Portfolio-Playbook.md where available, and work through implementation, visual review, functional checks and repairs. Stop before STEP 08. No package installs, external repository changes, commits, pushes, publishing or deployment.

## 1. Goal

Make it easy for a recruiter to answer “Where has Yogananth used this skill?” A visitor should be able to search for CrewAI from any category, see the difference between CareerPilot and Resume Parser, open either actual project, and return to the same place in Skills. Also make skills supported by coursework or general practice easy to understand without implying they have dedicated projects.

This is a complete redesign of the existing Skills section only. Keep the visual identity and all supported paths. No new page, third-party widget, animated network graph, rotating carousel, proficiency percentages, fake activity or new simulator.

## 2. Inspect before editing

Inspect the working tree and current src/components/SkillsSection.tsx, src/data/portfolioData.ts, src/types/portfolio.ts, src/App.tsx, the actual project-opening callback, URL state, dialog focus restoration, Skills lazy boundary and shared theme/layout primitives. Check how the terminal, resume and split workspace consume shared data. Preserve unrelated edits.

The GitHub snapshot filtered only activeCategory.skills, used a selected style on a clickable div, and truncated skill.usedIn.join(' · '). The array mixed project IDs and other context. It declared an optional onSelectProjectTag while App rendered SkillsSection without that prop. The local workspace is authoritative. Verify these findings before changing code. Do not overwrite newer local work with the GitHub version.

Capture baseline desktop and phone views. Inventory all categories, skills, levels, existing shortcuts, examples and meaningful cross-skill explanations. Preserve access to every existing skill and category, the section number, #skills anchor, navigation, lazy loading, loading fallback and existing recovery mechanism. Reuse existing tokens, font families and icons. Keep edits local to Skills, a small pure helper if useful, and the minimal wiring to the existing modal. Avoid a second state store, copied project records or global CSS changes.

## 3. Design one clear reading path

Use the existing warm canvas, strong borders, restrained hard shadow, monospace labels and display typography. Give the selected skill the strongest visual emphasis. Keep surrounding rows quiet. Use the existing accent for selection and focus with a visible marker or text. Avoid a separate boxed card around every label.

- Heading “Skills” with the existing section treatment. Supporting sentence “Choose a skill to see where I’ve used it.” Keep one visible search label “Search skills” and a short example placeholder such as “Python, CrewAI, or a project”. Clear control appears only for a nonempty value. Reserve its space.
- Below the heading place a wrapping group of category buttons with stable, data-derived counts. Include “All skills”. Keep actual category names legible, including Modern AI Tools & Agent Frameworks. No clipped carousel or hover-only descriptions. Keep the current default category if one exists. Otherwise start with AI & Machine Learning if present.
- For wide section containers, use a roughly 40/60 split between a compact skill list and one detail panel aligned at the top. Show skill names, a clear selected indicator and a restrained level label if useful. Never repeat a Core badge and a Core level for the same item. Avoid a long blank right column in All skills. Use a sticky panel only when it fits below the existing header, stays within the section and does not hide controls. No nested scrolling to reach content.
- For narrow containers, including a narrow workbench pane, use a single-column disclosure list. Expand the same detail content directly below the selected button. Only one entry may be expanded. A visitor should never need to scroll past the rest of the category to find what changed. Keep the activating row visible when a previous row collapses. Provide collapse on narrow screens. Preserve a still-valid selection across responsive changes. Use actual container space to choose the layout.
- Render a single accessible set of controls and one detail instance. Avoid duplicate IDs or focusable offscreen copies. Use native buttons, appropriate pressed or expanded state for the actual layout, and an accessible relationship to the detail region. Do not use a listbox with interactive children. Provide an obvious route from a desktop selection to its project actions with the keyboard, such as a focus-visible “Jump to details” link. Keep the existing visible focus treatment, comfortable targets around 44 px and readable body text. Test Tab, Shift+Tab, Enter and Space. No automatic page jumps on mount, typing or category change.

## 4. Make the selected skill useful

Show the skill name, existing descriptive level once and a concise, specific sentence on its application where supported. Preserve the information in any existing cross-skill summaries by integrating it into relevant skill explanations or a restrained existing summary. Avoid generic filler, invented work experience or undocumented frameworks. Do not leave a heading with no content.

Resolve evidence from SKILL_CATEGORIES and PROJECTS. Use exact stable project IDs for joins, unique per skill. Display full canonical project titles and a short explanation, with one real action per linked project. An accessible name should identify the destination, for example “View project — CrewAI Resume Parser”. Use the existing project modal through the real application callback, not a second modal, new browser tab or a gallery search. Keep terminal and resume data compatible. Do not import the modal, simulator or case studies into Skills.

Use “Projects” for actual project links and “Other experience” or a more precise label such as “Coursework” for plain supporting context. Never treat a course, certification, workflow, aggregate count or free-text description as a project ID. Do not turn the GitHub profile into a source link. Deduplicate entries, flag unknown slug-like references for review and avoid exposing raw IDs or making broken controls. Keep legitimate free text. For skills with no linked projects, show supported context without empty buttons or a misleading zero-project badge. Do not infer associations from substring matches, project titles or a suggested learning plan.

Use these examples where the local records support them. Keep each explanation short enough to scan.

| Skill or context | Evidence to communicate |
|---|---|
| CrewAI | CareerPilot handles agent requests and responses. Resume Parser uses one agent and one sequential task to request nine JSON fields. Present the two projects separately. |
| RAG Architecture or ChromaDB | PDF RAG combines keyword and vector retrieval. Its portfolio demo uses sample passages. Do not describe the local sample search as a live vector database. |
| LLM Prompting | Cognitive-Aware AI passes wording cues into a prompt. Avoid clinical or confidence-measurement claims. |
| MongoDB | Event Management records bookings. Keep the owner-reported MongoDB credential separate from project work. |
| Claude and Claude Code | Course completions and workflow context. No certified developer claim. |
| Git and GitHub | Derive the dedicated repository count from the existing source of truth. It is currently nine across ten projects. GitHub Actions is general tooling unless a specific use is documented. |
| Java | Academic object-oriented programming is legitimate context. Do not invent a linked project. |

If a skill has only an unsupported or stale mapping, inspect the existing project evidence. Correct a confirmed error locally and explain the change. Do not rewrite unrelated portfolio claims or add unsupported skills, dates, rankings or years of experience.

## 5. Search and selection contract

1. A blank query shows the selected category. Preselect its first skill on wide layouts. On mobile show a usable initial example without forcing focus or scrolling. Category changes must clear stale detail content.
2. Typing the first non-whitespace character searches across every category automatically. Indicate “All skills” as active and retain the previous browse category for restoration. With a query active, category buttons narrow the same results. Removing all text, using Clear or pressing Escape in the populated search restores the previous browse category and skill where valid. Keep the input focused. Escape in an open project must close only the top dialog.
3. Match case-insensitively after trimming and normalizing whitespace. Include skill names, meaningful existing context, exact ID text for backward compatibility, and linked project titles. Preserve punctuation in names such as Next.js and C++. Use stable category and skill keys, including when names repeat. Do not mutate shared records or reorder results on every keystroke.
4. Compute category counts from the same matches before category narrowing. Keep counts in stable-width boxes with tabular numbers and constant border widths. Do not remove zero-count categories in a way that shifts the search control. Keep previous selection if still visible or choose a valid fallback. With zero results hide stale evidence, show “No skills found” and a functional clear/reset action. Announce a short result count politely without reading the full panel.
5. Skills search is independent of the Projects search, URL search parameter, selected featured panel, gallery filters, terminal and hotkeys. Typing f must never flip the visiting card. Use safe React text. No network requests for browsing, typing or selection. Do not create a history entry per key or synchronize this text with project search.

## 6. Project navigation and return

Opening a linked project should use existing canonical ID handling, history, modal focus trap, lazy imports and scroll lock. Close and Escape should restore focus to the exact originating Skills action, preserve the query, selected category and skill, and keep the user at the same reading position. Preserve current browser Back/Forward conventions and cold-load ?project=<id> fallback to #main-content. If the opener is no longer mounted, use the nearest meaningful visible fallback. No forced navigation to Projects or clearing existing project filters.

Preserve any available split-screen Skills path without introducing Skills into a pane where it does not already exist. Do not break the Workbench or change selected projects merely by searching Skills.

## 7. Acceptance tests on a fresh local production build

Use existing browser tools, actual user interactions and independent assertions. No forced clicks. Inspect the final visual output after any fixes.

- Compare before/after skill inventories. Confirm every category and skill remains accessible, every linked ID resolves to one project and plain contexts have no project buttons. Verify at least one multi-project skill, one mixed context and one coursework-only skill.
- From Languages search “CrewAI”, narrow the category, inspect both matching projects where mapped, open each and verify the correct study. Close one with Escape and one with the close button. Confirm exact focus, scroll position and selection return. Test an additional project through keyboard navigation and one on a touch viewport. Check Back and Forward.
- Exercise Python, ChromaDB, a full linked project title, a course name, mixed case, whitespace, a punctuation-bearing skill, rapid typing, a no-match query, clear and Escape. Check no stale evidence or input focus loss. At 390 and 392 px measure search position before/after typing with adequate scroll room. Target less than 1 px displacement from control reflow. Check category counts crossing digit boundaries. Test a mobile selection near the bottom of the list.
- Verify /?section=skills cold load and header navigation, sticky offset, lazy recovery UI and unique IDs. Start with /?section=projects&search=rag, navigate to Skills and search independently. Returning to Projects must preserve its single PDF RAG result. Reset there to recover ten cards and the previous featured choice.
- Check 320×568, 390×844, 667×375, 768×1024, 1024×768, 1440×900 and 1920×1080. Include resizing between layouts with an active skill. Measure page and section overflow, inspect long names and ensure no cut-off evidence, overlapping borders or unreachable actions. Exercise both themes, all four accents, all three densities, reduced motion and emulated touch across representative cases. Check focus visibility and text contrast including the active control. Do not equate emulation with physical hardware testing.
- Verify all ten project records, nine dedicated repositories, five simulators and ten case studies remain intact. Smoke-test the existing Grid, Bento, List and split ratios, PDF RAG A/B/A, Resume Parser nested Escape, terminal skills command, Resume and visiting-card flip. Leave the previously reported 390 px back-face name truncation outside this step. Do not report it as fixed.
- Run the existing production build, TypeScript, alt-text and structured-data checks and confirm dev server health. Check Skills remains lazy and ProjectModal/ProjectSimulator are not fetched merely by browsing Skills. Separate local errors, intentional failure tests and external API errors. Diagnose failures before editing and repeat affected checks after final changes.

## 8. Deliver and stop

Return a concise report with files and rationale, before/after inventory, actual skill-to-project examples, search and focus measurements, viewports, build and regression results, and any remaining limitations. Distinguish PASS, FAIL, BLOCKED and NOT TESTED. Include inspected desktop and phone screenshots of default, CrewAI, coursework-only and empty states. Attach if supported. Otherwise provide exact local preview actions and state the attachment limitation once. Keep test evidence outside public assets. Do not claim deleted screenshots are available.

No redesign of other sections. No STEP 08 work. Do not commit, push, deploy or publish.
