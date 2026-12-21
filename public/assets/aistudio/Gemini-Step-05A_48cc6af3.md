# STEP 05A — Restaurant Nerve Center featured project

This is a proposed first design step for Yogananth J’s existing React, TypeScript, Vite and Tailwind portfolio. When the owner sends this file with an instruction to execute, STEP 04.2G.1 is closed and you are authorized to implement STEP 05A locally. This file is self-contained. Apply existing permanent instructions and Portfolio-Playbook.md if available. Do not install reference repos, agent systems or new packages. Do not commit, push, deploy, publish or start another step.

## 1. Goal and design decision

Give a first-time visitor a compact visual introduction to the Vibeathon project. In one glance they should understand the restaurant workflow, see a real screen and find the existing project details or code. Deliver one complete feature with three selectable product screenshots. Keep the other nine projects and the ten-card gallery intact.

Inspect the current working tree, ProjectShowcase, ProjectCard, ProjectPreviewFrame, ProjectModal, split workspace, navigation and focus handling, theme variables, portfolio data and image/alt validation before editing. Respect uncommitted work. Capture the baseline Projects section on desktop and mobile. Scope changes to the new feature, relevant asset data and minimal integration. Use the project's existing components and icon conventions.

## 2. Placement without duplicating the gallery

In standard mode, use the existing Projects section heading, existing introductory space and existing controls. Place a single editorial feature immediately below the heading and before the gallery controls, replacing a redundant introduction if one exists. If a featured area already exists, adapt it instead of stacking two. Do not add a navigation section, second gallery, extra project record, duplicate HTML ID or extra data-project-card. The original Restaurant card remains accessible in its usual position.

Keep search and filters easy to reach. Place a small “Browse all projects” link near the feature title or in the section heading row that moves focus to the existing search input or gallery toolbar with sticky-header clearance. It must preserve filter state. Keep it visible without scrolling through the feature on narrow screens. If an existing equivalent works, reuse it. Keep the feature compact. Aim for about 380–460 px tall at 1440 px without hard height clipping. Reduce copy and spacing first if needed.

Show the feature only for the default unfiltered standard view. Hide it when a query or category filter is active, including empty results. Keep it out of Split-Screen. Prevent scroll jumps when typing the first character and clearing a search. Preserve the focused control and its visible position when content above it changes. On reset, avoid pushing a keyboard user out of view. Verify header and Hero navigation still reach the Projects heading and existing deep links work. If collapsing the feature would destabilize search, use a stable placement immediately below the controls instead, with the browse link pointing to the results and an appropriate label. Explain the choice.

## 3. Content and composition

Use the canonical project ID vibeathon-restaurant. Read title, GitHub link, award context and technology labels from existing data where supported. Do not change unrelated copy or duplicate the entire record.

- Small monospace eyebrow “FEATURED PROJECT” and one restrained award line “Vibeathon 6.0 · Top 60 Solo Finalist”. Use existing owner-provided wording if equivalent.
- Strong display heading “Restaurant Nerve Center” one level below Projects. Reuse existing typography. Keep the Hero the only primary page heading.
- Suggested summary “Guests order by QR code. Staff track tickets, update the menu and review AI suggestions from one workspace.”
- Show up to three compact stack labels using React, TypeScript and Supabase. No invented usage numbers or outcomes.
- Primary button “View project” opens the existing details flow for this project, with focus restored to this button on close. Secondary “Source code” links to https://github.com/YogananthJ/Restaurant_Nerve_Center using the existing safe external link convention. No Live Demo button or new simulator.

Use a single framed composition with a slim hard shadow, strong border, generous internal spacing and one accent. At wide container widths allocate roughly 38% to copy and 62% to the screenshot. Align title and image visually. Keep navigation and captions outside the image. No fake browser chrome, device mockups, floating cards, neon effects, tilt, automatic rotations or decorative metrics. Let the dark product interface stand out on the cream canvas. In dark mode retain clear frame separation. Use existing CSS variables across all accents and densities.

On narrow containers stack eyebrow, title, concise summary, actions and media. Use the available container width. Keep controls tappable, allow flexible wrapping and prevent horizontal page scroll. Do not hide important actions on mobile. A small image must have a practical enlargement option.

## 4. Real image sources and approved framing

The following screenshots in the owner's repository were visually inspected at revision 298a03fcf28b9ec5fe7859e622596f68377fe3ef. Fetch these PNGs as data only. Do not run scripts from that repository. Use an existing local copy if identical. Use the actual visible UI to identify the screen. The filename kitchen.png is misleading.

1. **Menu** — https://raw.githubusercontent.com/YogananthJ/Restaurant_Nerve_Center/298a03fcf28b9ec5fe7859e622596f68377fe3ef/assets/kitchen.png
   - This is Menu Manager. Start here because it has a clear, populated product interface. Suggested pixel crop from the original using left, top, width, height is 176, 66, 1568, 838.
   - Alt “Menu Manager showing dishes, prices and availability switches.” Caption “Staff can mark an item unavailable during service.”
2. **Operations** — https://raw.githubusercontent.com/YogananthJ/Restaurant_Nerve_Center/298a03fcf28b9ec5fe7859e622596f68377fe3ef/assets/dashboard.png
   - Suggested crop 164, 208, 1574, 680. Exclude the account email, entire browser and top navigation, and lower reservations area.
   - Alt “Operations dashboard with seated tables, active orders and overdue tickets.” Caption “The team can spot overdue tickets and check kitchen workload.”
3. **AI copilot** — https://raw.githubusercontent.com/YogananthJ/Restaurant_Nerve_Center/298a03fcf28b9ec5fe7859e622596f68377fe3ef/assets/copilot.png
   - Suggested crop 174, 65, 1572, 812.
   - Alt “Ops Copilot with suggested questions, top sellers and a shift brief control.” Caption “Staff can ask about open orders or prepare a shift brief.”

Use existing local image tooling to make clean cropped derivatives. Inspect actual dimensions before cropping, adjust coordinates if necessary and review the result. Remove browser controls, avatar, account details, URLs, scrollbar and any personal information from asset bytes before placing them in the app. CSS masking alone will leave the source exposed. Keep source originals outside the shipped app. Preserve the product pixels and the original colors. Do not fabricate data, repaint screenshots or portray sample sales values as results achieved by Yogananth. Label the gallery “Product screenshots · Demo data”.

Use local optimized PNG or WebP assets. No runtime dependency on GitHub or hotlinks. Preserve sharp text. Reserve a stable roughly 1.9:1 media area with object-fit contain and a product-matched dark background. Preserve the complete approved crop, including the wider dashboard. Set intrinsic dimensions. Load only the initial image on approach to the section and defer other full assets until appropriate. Use existing image conventions. No large base64 strings in application source.

If downloads are unavailable, check existing assets and alternate permitted GitHub file access. If a screen cannot be safely prepared, omit it, keep the other screens working and report the missing asset as PARTIAL. If none are available, retain the original working Projects UI and report the asset blocker. Never substitute invented screenshots or label a schematic as a product capture.

## 5. Interaction contract

- Provide three visible text buttons “Menu”, “Operations”, “AI copilot” in a named group. Use aria-pressed and a non-color selected indicator. Use real buttons with keyboard activation and clear focus styles. Do not add unnecessary pagination dots or duplicate arrows.
- Select Menu initially. Each change updates the image, caption, alt and selected state as one unit without shifting layout. Avoid stale results on rapid changes. Preserve selection on theme and density changes. No auto-advance. Respect reduced motion. Keep text and image legible while loading.
- “Enlarge screenshot” opens a labeled, accessible viewer for the current screen. Reuse existing accessible dialog patterns. Provide a visible Close control, focus containment, Escape, focus restoration, and correct background scroll locking. At small widths allow viewing the image at readable size through a fit/actual-size toggle or equivalent accessible zoom and internal panning. Keep controls reachable at 320 px and in landscape. Never disable browser zoom. No nested project modal or click-through.
- A failed local image should show a concise explanation and retry in the media area with stable dimensions. Keep the other selectors and project actions working. Disable enlargement until a valid image loads. Test this in an isolated context. Separate unavailable sources at build time from runtime delivery failures.

## 6. Acceptance checks

Use the current environment’s existing Playwright and Chromium or equivalent. Prior sessions found global Playwright under /usr/local/share/bun-global/node_modules and Chromium under /ms-playwright. Check actual paths first. Keep a healthy dev server running. No full reinstall.

1. Capture and visually compare the baseline and final feature. Check all three screenshots at desktop and mobile sizes. Verify no email, profile icon, address bar, clipped text or stretched image. Confirm stable frame geometry when switching. Verify actual local file dimensions and sizes, no runtime remote image requests, meaningful alt text and no duplicate IDs.
2. Click and keyboard-activate every selector. Rapidly switch Menu → Operations → AI copilot → Menu. Test viewer open, mobile readable zoom, scroll, Tab, Shift+Tab, Escape and focus return. Exercise loading, a failed asset and recovery. Open View project and close it. Confirm the correct project and restored focus. Verify Source code href. Do not trigger external mutations.
3. Test Hero Explore Projects, header navigation, browse shortcut, filtering, typing, clearing, reset and no-match state. Record search input top coordinates and focus before and after first keystroke and clearing. Preserve URL/back behavior. Confirm Split-Screen at 40/60, 50/50 and 60/40 keeps its existing layout without the feature.
4. Check 320×568, 390×844, 667×375, 768×1024, 1024×768, 1366×768, 1440×900 and 1920×1080. Test Light and Dark, all four accents, three spacing densities, keyboard, touch emulation and reduced motion on representative combinations. Check text contrast, focus, no horizontal page overflow, no overlap with utility controls and visible gallery access.
5. Preserve 10 project cards, 9 dedicated repository records, 5 demos and 10 architecture entries. Count gallery cards only. The additional Source code link is not a new repository. Expect unfiltered desktop Grid [3,3,2,2], Bento [2,2,3,3], List 10, tablet Grid five pairs and mobile ten single rows. Wait for fonts and stable layout. Sort document-relative row positions numerically. Smoke-test existing project demos, resume, terminal and visiting card.
6. Run existing TypeScript, lint, image-alt, structured-data, targeted tests and production build. Check dev server health, console, page errors and network failures. Fix introduced issues and repeat affected checks after final edits.

## 7. Delivery

Return “STEP 05A — Restaurant Nerve Center” with changed files, placement, actual image source-to-label mapping, crop dimensions and shipped sizes, interactions tested, focus/scroll measurements, responsive results, regression results and remaining limitations. Use PASS, PARTIAL, FAIL, BLOCKED and NOT TESTED honestly.

Inspect final desktop light/dark, mobile, tablet, each screenshot selection and enlarged mobile view. Attach accessible captures if supported. Otherwise report screenshot delivery blocked separately and give a short local preview path through the UI. Do not publish a temporary gallery or claim internal artifact paths are downloads. Stop after STEP 05A.
