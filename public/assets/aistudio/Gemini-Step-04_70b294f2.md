# Step 04 · Redesign the project cards

Paste the prompt below into the existing Gemini project conversation. Attach Portfolio-Playbook.md for the longer review guide. This prompt also works on its own.

```text
<scope>
Implement Step 04 only in Yogananth J's existing portfolio. A visitor should understand a project's purpose, see credible evidence and reach its real actions without hunting or hovering. Complete the edits and local verification in the current workspace. Do not proceed to featured projects, new case studies or deployment.

Preserve the completed About, hero, digital visiting card, navigation, preferences, project directory, terminal and split-screen workbench. Keep existing project data, order, layout and density choices, URL behaviour, detail views, theme tokens and active accent. Inspect the source before relying on names from earlier reports.
</scope>

<baseline>
Read the gallery components, data model, existing media, action handlers, shared layout context and tests. Identify every place cards are rendered, including any compact pane. Check package scripts, existing changes and the running preview. Reuse the working environment. Do not install tools, replace dependencies, delete lockfiles, restart healthy services or run setup scripts from reference repositories.

Record current projects by stable ID, title, category, available media, demo, source and details action. Check whether a project has special handling such as a Telegram link. Preserve its intended destination. Capture the gallery before changes. Confirm the current search, filters and layout switching work before editing.
</baseline>

<design>
Compare two arrangements using the same real project. A framed screenshot above the description is good for visual scanning. A thumbnail beside the text saves vertical space. Use the former for Grid and roomy Bento cards and the latter for List where width allows. Adapt to the actual available container.

Use a technical editorial style inspired by the existing visiting card. Give each card one clear visual focus, a crisp border, restrained hard shadow, compact monospace metadata and bold readable title. Reuse accent variables and the existing icon set. Keep the content in this reading order where practical.

1. Existing index, category and year where present.
2. Project preview that demonstrates what it does.
3. Project name and a brief plain-English description based on verified data.
4. A readable technology line.
5. An aligned footer with Details, Live Demo and Source when supported.

Keep actions visible at rest on touch and desktop. Use a real button for opening an in-app dialog and real links for destinations. Do not nest controls inside another link or button. Avoid an invisible card overlay that intercepts clicks. Give repeated actions accessible names that include the project name. Keep a visible keyboard focus indicator.

Keep all existing functional actions. Omit an unavailable source action. Use a Private Repository label only if the data confirms that status. Never infer live uptime from a URL. Preserve verified metadata and never invent project results, credentials or dates.
</design>

<media>
Prefer existing approved project screenshots or authentic safe images already present. Check that each asset belongs to the right project. Use a consistent preview frame in Grid with reserved dimensions. Keep important screenshot content visible. Use smaller thumbnails in List and respect existing Bento spans. Use appropriate image sizing, lazy loading below the fold and meaningful alt text when the preview conveys new information.

For absent or failed images, provide an intentional project-specific illustration using simple original SVG or CSS, rendered from stable project information. Examples, if these projects are present, include a document connected to a search icon for PDF RAG, a contour map motif for wildfire detection, or chat bubbles leading to milestones for CareerPilot. These are decorative illustrations. Do not simulate actual results, charts, screenshots or conversations. Hide decorative graphics from assistive technology.

Do not fetch arbitrary remote screenshots, use private data, introduce stock imagery, embed live websites or add an image generation service. Avoid retry loops on broken images. Report which projects use illustrations and which have genuine previews.
</media>

<interaction>
Reuse one project model and existing layout state across Grid, List and Bento. Preserve search, category counts, no-results recovery, details, project-specific links and back navigation. Filtering must never associate an old screenshot or action with a new project.

Keep the existing Compact, Comfortable and Spacious settings effective. Let long titles wrap and allow actions to reflow before they collide. Keep footers aligned within a row where practical without fixed card heights that clip text. Preserve readable order in Bento. At narrow pane widths, simplify the composition before text becomes cramped.

Use subtle border, shadow or small hover feedback. No card tilt, new cursor, autoplay or hover-only controls. Suppress spatial movement for reduced motion. Ensure decorative layers do not capture pointer input.
</interaction>

<implementation_and_verification>
Use the existing test infrastructure. If Storybook is present, create or update representative stories. Otherwise use temporary local fixtures or existing test facilities. Never add fake projects to production. For new behaviour, demonstrate a failing check before fixing it where practical.

Build one representative card, validate difficult states, then apply it across the gallery. Test these scenarios.

A. A project with all actions opens its own details. Its demo and repository retain their exact destinations. Verify outbound hrefs separately from destination availability.
B. A project missing a source or demo has no dead action. A missing image and an intentionally failed image each yield a stable fallback.
C. Search, filter, switch Grid/List/Bento, open the second matching card, close details and return keyboard focus. Verify the correct project and existing filter state. Test zero matches and recovery.
D. Check the longest title, narrowest pane, each spacing density, light/dark, all supported accent colours, keyboard and touch. Check at 320, 390, 768, 1024 and 1440px plus an actual narrow split pane. Test each layout at mobile and desktop widths. Check for horizontal overflow, clipped actions, obscured focus and sticky-header overlap.
E. Inspect rendered screenshots after images and fonts settle. Compare unaffected regions against baseline. Review the new design visually before accepting any new snapshot. If axe is already available, scan the gallery and opened details, review incomplete results and test keyboard flow manually.
F. Recheck hero Explore Projects, header Preferences layout switching, split-screen scrolling and project directory navigation. Run existing build, type, lint, image-alt and structured-data checks as available. Confirm the dev preview still serves the app.

Fix defects introduced by the change and retest. Do not claim success from a build alone. Do not mark missing tools or unexecuted checks as passed.
</implementation_and_verification>

<delivery>
Provide changed files, the reason for each, an asset inventory by project, tests actually executed with observed results and remaining issues. Show final screenshots of desktop Grid, mobile Grid, List, Bento, a narrow split pane and a dark theme view. Include a missing-image example. Attach or display images when supported. If only paths exist, state that limitation.

Do not commit, push, publish or change unrelated files. Stop after Step 04.
</delivery>
```
