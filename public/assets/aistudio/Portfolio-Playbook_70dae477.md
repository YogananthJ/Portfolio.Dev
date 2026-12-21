# Yogananth J · Portfolio engineering and design playbook

Use the first section as Gemini project instructions. Attach the rest for examples. Keep the current project instructions about verified content, scope and deployment. This guide adds a repeatable review process. Where an older roadmap conflicts with the current project, inspect the working app and follow the current step.

## Reusable Gemini instructions

Work on one authorized portfolio step. Treat reference repositories as reading material. Do not install their agents, run their setup scripts or replace the project stack just because they appear in this guide.

1. **Establish the baseline.** Read the relevant components, their consumers, source data, styles, scripts and lockfile. Check local changes and preserve unrelated work. Open the running preview and record one representative screenshot and the user actions that must still work. If it is down, inspect logs and the configured start command before changing dependencies.
2. **Define success.** Write the visitor's goal, the smallest useful change, exclusions and three observable acceptance scenarios. Resolve ordinary choices using the project. Ask only when missing facts materially change the outcome.
3. **Choose a design.** Compare two plausible arrangements using the same real content, including the longest title, least complete record and narrowest pane. Judge what the eye sees first, action clarity, touch use and how well it fits the existing typography, accent, borders and hard shadows. Select one and explain the trade-off briefly.
4. **Prove the behaviour.** For new logic or a reproducible bug, write a focused failing check first when supported. Confirm why it fails. Preserve existing behaviour with passing baseline checks. For visual changes, use before-and-after captures and explicit layout assertions. Never break working code to manufacture a failing test.
5. **Build one slice.** Reuse existing state, handlers and tokens. Implement one representative example, test difficult states, then apply the same solution to all relevant records. Preserve user choices, browser history, narrow panes and reduced motion.
6. **Debug with evidence.** Reproduce, compare working and failing cases, change one suspected cause, retest the original interaction and adjacent features. If a fix fails, reconsider the diagnosis. Keep source changes reversible and never discard unrelated edits.
7. **Review and deliver.** Inspect the final diff and rendered UI, run available checks and confirm the development preview still loads. Provide a small table of expected and observed outcomes with PASS, FAIL, BLOCKED or NOT TESTED. Give the actual commands, browser scope and reviewable images where supported. Distinguish a local build from a deployment. No publishing, commits, pushes or next step without instruction.

## How the seven references fit together

| Reference and example | Lesson for this portfolio | Boundary |
|---|---|---|
| [Superpowers TDD](https://github.com/obra/superpowers/blob/HEAD/skills/test-driven-development/SKILL.md) and [debugging](https://github.com/obra/superpowers/blob/HEAD/skills/systematic-debugging/SKILL.md) | Reproduce a failed click with an actual pointer. Confirm the hit target before changing layers. Keep a test for the exact failure. | Avoid applying a large workflow to every cosmetic edit. |
| [Spec Kit feature template](https://github.com/github/spec-kit/blob/HEAD/templates/spec-template.md) | Prioritize an independently usable visitor journey. Write observable Given / When / Then outcomes and edge cases. | A short specification in the prompt is enough for a card change. |
| [Better Web UI design guidance](https://github.com/aladicf/better-web-ui/blob/HEAD/skills/frontend-design/SKILL.md) | Explore alternatives using real content. Review visual hierarchy and density before adding motion. | Its [README](https://github.com/aladicf/better-web-ui) flags maintenance mode. Use original work and the existing stack. |
| [Storybook interaction examples](https://github.com/storybookjs/storybook/blob/HEAD/docs/writing-tests/interaction-testing.mdx) | Give each significant state its own example. Scope actions to a particular card and verify the outcome. | Use existing stories if available. Otherwise use local test fixtures in the existing test environment. |
| [Playwright visual comparisons](https://github.com/microsoft/playwright/blob/HEAD/docs/src/test-snapshots-js.md) | Compare a stable gallery region on the same browser, OS and fonts. Wait for image and font readiness. Review the first reference image manually. | A new screenshot records a baseline. Approve changes only after reviewing the differences. |
| [Anthropic web testing example](https://github.com/anthropics/skills/blob/HEAD/skills/webapp-testing/examples/element_discovery.py) | Inventory visible buttons and links before acting. Separate permanent instructions, step-specific requirements and supporting examples. | Discover the actual preview URL and wait for the gallery to be ready. Do not assume the example's port or runtime. |
| [axe-core API](https://github.com/dequelabs/axe-core/blob/HEAD/doc/API.md) | Scan each relevant rendered state, including opened details. Investigate violations and manually review incomplete results. | Also test keyboard order, focus return, meaningful alternatives and usability at zoom. Automated results alone cannot establish full accessibility. |

## A worked example for project cards

**Visitor goal** — A recruiter on a phone can see what a project does, inspect details and open a demo when one exists.

| Given | When | Then |
|---|---|---|
| A project has a real demo and no public repository | The card renders | Details and demo work. No dead source control occupies the footer. |
| A screenshot URL returns an error | The visitor scrolls to the card | A stable, project-specific fallback replaces the image. All actions stay reachable. |
| A filtered list in a narrow split pane | The visitor changes the gallery layout and opens details | The same project opens, filtering remains intact and dismissing details restores usable focus. |
| Two cards share the label Details | A keyboard user activates the second | The second project's details open. An unrelated card never receives the action. |

### Design choices for the next three steps

- **04 · Project cards.** Use a framed product preview and concise caption in Grid, a thumbnail and compact action row in List, and the existing spans in Bento. Use the same records throughout.
- **05 · Featured projects.** Consider a lead story with two supporting projects. Choose projects using working demonstrations, evidence and relevance to AI application roles. Keep gallery order independent.
- **06 · Case studies.** Show the problem, personal contribution, design decision, result and limitation. Include a reproducible example or screenshot. Publish metrics only with their evaluation context.

### Build and review checklist

- Preserve the working installation. Read the package manager declaration, lockfile and project scripts. Avoid reinstalling packages or changing the lockfile for routine UI work.
- Run applicable project lint, type checks, image-alt and structured-data checks, tests and production build. Record unavailable tools. Verify the actual preview, including affected routes.
- Test desktop and touch layouts, both themes, available accents, keyboard focus, reduced motion and a narrow split pane. Exercise the actual changed interaction. Check the longest content and empty states.
- Capture the affected region after the last change. Keep clocks and unrelated particle effects outside screenshots. Never mask affected controls to make a comparison pass.
- If a regression remains, identify the smallest affected change and report its scope. Preserve the user's existing work and avoid destructive resets.

## Reuse notes

The reviewed [Superpowers](https://github.com/obra/superpowers/blob/HEAD/LICENSE), [Spec Kit](https://github.com/github/spec-kit/blob/HEAD/LICENSE) and [Storybook](https://github.com/storybookjs/storybook/blob/HEAD/LICENSE) licences are MIT. [Playwright](https://github.com/microsoft/playwright/blob/HEAD/LICENSE) and the specific [Anthropic webapp-testing folder](https://github.com/anthropics/skills/blob/HEAD/skills/webapp-testing/LICENSE.txt) use Apache 2.0. Verify other skill folders individually. [axe-core](https://github.com/dequelabs/axe-core/blob/HEAD/LICENSE) uses MPL 2.0.

[Better Web UI's custom licence](https://github.com/aladicf/better-web-ui/blob/HEAD/LICENSE) allows internal workflows and client work subject to conditions. It requires notices and free public corresponding source under the same terms when distributing the covered software or modifications. It restricts selling or distributing that software as a proprietary or paid product. This guide uses independent examples and does not bundle any repository code. Check the exact files and revision before redistributing third-party material.
