# STEP 12 — Motion design and interaction polish

STEP 11.1 is accepted. Execute STEP 12 only in Yogananth J’s current React, TypeScript and Vite portfolio. Read this whole file and apply permanent instructions and Portfolio-Playbook.md where available. Inspect the current implementation, establish baselines, implement targeted visual refinements, review actual motion, repair confirmed defects and retest. Do not begin STEP 13, install packages or agents, commit, push, publish, deploy or edit external repositories.

## 1. Design intent

Give the portfolio a consistent tactile response. The visual signature is the existing strong type, flat color, borders and hard offset shadows. Use a small change in shadow or position for pressing a primary action, a crisp marker for selection and a short transition to orient someone opening a layer. Keep text, search tools and navigation immediately usable. Avoid a site-wide entrance sequence, animated background, new loader, sound, scroll hijacking, parallax, looping decorative motion or extra cursor trails. Keep the existing name cursor and visiting card identity.

This step should produce visible refinements where interactions differ or feel unclear. Do not animate every component or rewrite already successful interactions just to change files. No changes to portfolio facts, section order, URL conventions, data fetching, draft content, feature set or public assets.

## 2. Inspect before editing

Capture representative baseline interactions at desktop and phone widths. Inspect App.tsx, index.css, common/ScrollSectionReveal.tsx, YogananthCursor.jsx, DigitalVisitingCard.tsx, Hero, Header, shared buttons, ProjectShowcase, ProjectCard, FeaturedProjectShowcase, modal and drawer controls, Skills, Experience, GitHub activity and Contact. Check actual import sites and live DOM before deciding which motion is active.

Reference findings from YogananthJ/Portfolio.Dev revision 02a4882238ffc181de280c48e6ad839575972eed follow. The local app may be newer and is authoritative.

- StaggerContainer and RevealItem rendered plain wrappers. Preserve their immediately readable content. ScrollSectionReveal used a motion.div in normal mode and a div in reduced mode around ProjectShowcase. Switching wrapper component types can remount descendants. Test live preference changes for lost filter state, selection and focus. Prefer one stable wrapper if the issue reproduces.
- YogananthCursor observed pointer-capability changes but read reduced motion inside an effect. Verify a live preference change stops lag, springs and hover scaling. Inspect cleanup and pointer visibility on blur and touch.
- App used a 0.5 s opacity pulse when switching themes. Check for unnecessary page dimming, flashes or contrast loss. Prefer direct color changes without fading the whole document.
- src/utils/gsapAnimations.ts contained optional entrance, tilt, magnetic and stagger helpers. Verify whether each is actually used. Do not enable dormant effects, introduce another animation library, or let CSS, Motion and GSAP compete for the same transform. Leave unused code cleanup for another step.
- The hero CTA already provided a 150 ms, 2 px tactile interaction. Treat this as a reference for comparable buttons. The existing 3D visiting card is a deliberate exception with its own timing and pointer logic.

Record a short baseline inventory of the affected interactions, actual behavior and planned adjustment. Continue straight to implementation.

## 3. Shared timing and visual behavior

Prefer a few scoped CSS custom properties and existing motion helpers. Keep units explicit between CSS milliseconds and Motion seconds. Avoid a global universal transition, transition-all across geometry, perpetual will-change, broad !important resets and new application-wide providers unless genuinely required.

| Interaction | Normal mode target | Reduced motion |
|---|---|---|
| Press and release | 80–110 ms, compress shadow or move the inner face 1–2 px | Immediate static pressed styling |
| Hover, selected marker and chevron | 120–160 ms, local color or small visual change | Immediate end state |
| Popover, drawer or modal | 160–220 ms entry, 100–160 ms exit, at most 6 px of new travel for small layers | Immediate open and close |
| Copy or validation feedback | Immediate text with optional short icon change | Immediate text and icon |

These are design targets for ordinary controls. Retain justified specialist behavior, including intentional drawer direction and the existing card flip. Do not change demonstration timing, real network operations, readable confirmation dwell time or accessibility semantics to match an animation duration. Use a restrained ease-out such as cubic-bezier(0.22,1,0.36,1). Avoid bounce and overshoot for routine controls.

### A. Primary and secondary actions

Align equivalent actions in Hero, Projects, Skills, Experience and Contact with the existing hard-shadow press. Reserve the effect for actual controls. Keep target boxes stationary by moving an inner face or changing the shadow when appropriate. Prevent edge flicker, pointer misses and movement of adjacent controls. Hover-only effects belong to hover-capable fine pointers. Touch should activate once without sticky lift. Use a clear immediate focus-visible outline independent of hover or animation. Keep disabled controls visually quiet.

### B. Selection and disclosures

Keep category filters, layout switchers, case-study choices, Skills rows and calendar range controls stationary. Use fill, text, a square marker or border contrast to communicate selection, with a non-color cue. Reserve marker and border space. Titles, scores and aria-pressed values update immediately. Never delay interaction until an effect finishes.

Use a consistent small chevron turn on expandable controls where it improves clarity. Preserve native details/summary, keyboard behavior and the existing timeline accordion. Do not animate large heights or move the toolbar when filtering. Keep the active row visible when a larger panel closes above it. Avoid reanimating ten cards on every keystroke or replaying section entrances on Back/Forward.

### C. Overlays and inline feedback

Review ProjectModal, resume, terminal, mobile drawer, Quick Actions, nested JSON output and featured screenshot viewer. Preserve scroll lock, inert state, accessible names, focus trap and exact opener restoration. Ensure repeated Escape, rapid close/reopen and switching projects cannot strand a backdrop, swallow the next click or leave two active copies. No state transition may depend solely on transitionend or animationend. Avoid transforming ancestors of sticky or fixed content.

Keep feedback text for Copy email, Copy draft, Copy JSON, validation and download actions clear and stationary. No focus theft, accidental double live announcements or fake success. Preserve the template confirmation, full fallback text and unsent draft. Keep print and exported images in their final stable state.

## 4. Reduced motion and runtime changes

Honor prefers-reduced-motion at initial render and when changed while the page is open. Preserve any stricter existing in-app setting. Use a reactive existing mechanism if it works. If needed, subscribe to the media query once per relevant scope with proper cleanup. Verify behavior in the actual browser instead of assuming a hook updates live.

When reduced motion is active, suppress nonessential translation, zoom, tilt, springs, shimmer, ping, pulse, streaks, count-up and smooth scrolling. Show real values immediately. Keep functional indicators and feedback visible. Switch the visiting card between faces directly without breaking hit testing. The name cursor may track the pointer immediately without lag or yield to the native cursor if necessary. Never hide both. Do not stop a pending request or leave a simulator frozen. If preference changes mid-effect, settle cleanly and preserve state. Returning to normal must not replay completed entrances.

Preserve STEP 10.1 lazy anchor alignment and the Projects toolbar’s instant layout compensation. An instantaneous corrective scroll to maintain the same screen position is different from decorative smooth scrolling. Do not remove it.

## 5. Mandatory browser checks

Use the installed browser tooling, real controls and a fresh local production build. Keep fixtures local, do not send emails, open an OS mail client or call external services unnecessarily. Do not use forced clicks or invoke app handlers directly. Compare before and after with computed styles, frame samples and visual inspection. A screenshot of only the final frame cannot prove timing.

1. At 1440×900, sample a primary action at rest, hover, press and release. Record target bounds, visual displacement or shadow, timing and focus. Repeat on a stationary selector and a disclosure. Verify rapid entry/exit, keyboard activation, disabled behavior and touch at 390×844. Check that noninteractive panels do not look clickable.
2. Test normal → reduce → normal without reloading using browser media emulation. With PDF RAG and Context limits selected in Featured, type rag in Projects and keep the input focused. Verify query, focus, caret, visible result, gallery mode and URL survive both flips. Clear and verify Featured restores the selected project and sample. Repeat with one open project dialog and a nondefault case-study choice. Confirm no unexpected unmount, focus loss or duplicate ID.
3. Repeat the preference switch with a partially edited Contact message, a Skills selection and an expanded journey or credential disclosure. Confirm no lost draft, unexpected clipboard write, navigation or external handoff. Test reduced motion from a cold load separately. Check pointer movement in the overview, mouse leaving the page, keyboard use and touch. Check the visiting card five normal flip/SHOW PHOTO cycles plus a reduced-motion round trip. Preserve F shortcut guards inside input and textarea.
4. Exercise a Project dialog, Resume, terminal, mobile drawer and the Resume Parser nested JSON dialog. Escape closes the topmost layer only. Reopen quickly and check for stale overlays, locked scrolling, lost focus and page errors. Verify PDF RAG Keyword → Hybrid → + Reranker remains A → B → A. Verify reduced-motion Resume Parser completes and Reset cancels pending work.
5. At 390×844 and 392×844 measure Projects search while empty → rag → clear, empty → w and p → w. With a stable viewport sample input.getBoundingClientRect().top across frames and after settling. Record scrollY separately. Target under 1 px visible drift with focus retained. STEP 11.1 measured 0.07–0.18 px even when document Y changed by hundreds of pixels. Never use document Y alone as a failure criterion.
6. Check direct /#credentials, /#education and /#contact landing after fonts and lazy sections settle and again after one second. Require heading top at or below the visible header bottom and heading bottom inside the viewport. Check manual scroll-away, Skills → CrewAI → project → Back/Forward and workbench exit. Ensure no page content waits for an observer or stays transparent after fast scrolling.
7. Inspect 320×568, 390×844, 667×375, 768×1024, 1024×768, 1440×900 and 1920×1080 across representative states. Exercise both themes, all four accents and all three densities. Verify no new clipping, flash, horizontal page overflow or transient unreadable controls. Check print preview and PNG export if shared styles touch exported elements.
8. Use getAnimations(), computed styles, requestAnimationFrame samples or an equivalent local trace to inspect at least one normal and reduced interaction. Include one interrupted transition. Check active loops and listener cleanup after leaving the relevant component. Do not claim a frame rate from headless screenshots. Run existing build, TypeScript, image-alt and structured-data checks. Verify dev server health and lazy chunk isolation. Resolve confirmed regressions and test the final build.

## 6. Delivery

Report changed files, before/after interaction measurements, normal and reduced results, live-toggle state retention, mobile search drift, overlay/focus checks, build results and limitations. Include a small table of what you intentionally left unchanged and why. Inspect real frames at rest, during interaction and settled. Attach private captures or a short silent recording if supported. Otherwise give the exact local preview steps and report attachment limitations once. Keep test media outside public assets. Distinguish emulated input from real hardware and label unexecuted checks honestly. No repeated old reports. Stop before STEP 13.
