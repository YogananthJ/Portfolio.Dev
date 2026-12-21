# STEP 05A.1 — Verify that visitors can recover from a failed section load

Execute this focused check in the existing local React, TypeScript and Vite portfolio. STEP 05A delivered Restaurant Nerve Center. A later repair changed lazy loading for the entire app after SkillsSection.tsx failed to load. The last report showed the recovery UI but did not demonstrate the outcome of clicking both recovery actions. This file is the complete task. Use permanent instructions and Portfolio-Playbook.md if available.

**Goal** — Show that a visitor can reach Skills after a temporary failure and still use the portfolio during an outage. Verify the final app in development and a locally served production build. Inspect first. If the current behavior passes, leave the implementation alone. Repair only reproducible in-scope defects, then rerun the affected checks. Do not redesign the showcase, add packages, change external repositories, commit, push, publish, deploy or begin STEP 05B.

## 1. Establish what changed

Inspect src/utils/lazyWithRetry.tsx, src/App.tsx, src/components/errors/ErrorBoundary.tsx and SectionErrorBoundary.tsx, the actual lazy consumers, routing, preload logic, package scripts and existing tests. Preserve unrelated edits. Trace the Skills loader, how instances are retained or reset, the retry limit and delays, which errors qualify, what each button actually does and whether preload failures leave a section stuck. Treat a restart or proxy interruption as a possible cause unless logs identify it.

Use existing browser tooling and a healthy dev server. Build with the established production command and serve the output locally on a separate available port. Do not replace or restart the running dev server unnecessarily. No external hosting. In each mode start with a successful cold visit and record the actual module request that supplies Skills. Use the production asset path observed in that build. Do not intercept only the development .tsx path or assume a particular chunk name.

## 2. Test recovery through the visible interface

Use fresh isolated browser contexts. Install interception before navigation and before eager preloads. Limit it to the identified local asset. Verify the matching request really failed. Do not block the entry bundle or unrelated assets. If the build bundles Skills with another section, document the shared chunk and test the closest real lazy boundary. Record intercepted requests, actual network attempts, elapsed time, visible states and reloads separately. Do not change production code just to simulate failures.

Run these cases in both modes.

| Case | Procedure | Acceptance evidence |
| --- | --- | --- |
| Healthy baseline | Use header navigation to Skills and a direct Skills URL. | Real heading and skill controls render. Exercise one skill category. Navigation and scrolling work. |
| One failed request | Fail the first matching request only, then allow normal traffic. | Record whether the module recovers automatically, after Retry Section or after an explicit Reload Page. Treat a reload-only recovery as such. Verify actual usable Skills content. |
| Retry after service returns | Keep the request blocked until the section error UI appears. Restore the route without refreshing. Activate Retry Section by keyboard. | Skills renders or an actionable Reload Page appears. If needed, click it after restoring traffic and prove Skills is reachable and interactive. An error disappearing alone is insufficient. |
| Prolonged failure | Keep blocking through the retry budget. Exercise Retry and, in an isolated run, a single user-requested reload while offline for that asset. | Requests stop after a bounded interval. No unattended reloads, endless spinner, repeated crash loop or unhandled rejection. Show clear accessible instructions. Unaffected sections remain usable. |
| Reload after recovery | Reach the failure UI again, restore traffic and click Reload Page if offered. | Exactly one navigation for the click. The relevant section is reachable, the URL is sensible, appearance preferences survive and the user is not sent into another loop. Note any lost state. |
| Navigate away | Navigate to Projects while a Skills retry is pending. Return to Skills after traffic is restored. | No forced scroll or focus theft, stale error overlay, duplicate sections or broken navigation. |

A browser may reuse a failed import for a URL. A fresh React component identity does not by itself prove a fresh network fetch. Separate those observations. An explicit, working reload fallback is acceptable when same-document recovery cannot complete. If a button is absent by design, record what the visitor sees and exercise the available recovery path.

Check one other independently loaded feature, preferably the resume modal, on the local production preview. Fail its asset if separately addressable, restore it, recover and verify open, Escape, focus return and body scrolling. Confirm an individual preload failure leaves unaffected sibling sections functional. Inspect or use existing test facilities to verify unrelated component errors follow the normal error boundary and do not generate import retry loops. Label code inspection separately from browser testing.

## 3. Repair only demonstrated problems

Keep retries finite and specific to import failures. Avoid creating new lazy identities on ordinary renders, unbounded caches, arbitrary dynamic paths, repeated timestamp imports, automatic reload loops and global error suppression. Preserve existing routing, scroll offsets, focus and unrelated preferences. A visible recovery action must have a useful result. Keep failure messages short and understandable. Check keyboard activation, visible focus and announcement of errors. Use existing theme tokens. At 320 px and desktop verify action labels are reachable in both themes.

If a test capability is unavailable, try the existing alternative tools, finish independent checks and report the missing evidence. Do not report an intercepted error as an unexpected healthy-run failure. Do report unexpected errors during failure handling.

## 4. Targeted showcase regression on final code

- In the healthy production preview open Projects from the Hero. Switch Menu → Operations → AI copilot. Open Enlarge screenshot, use Actual size, pan or scroll and close with Escape. Confirm focus return. Open View project, verify Restaurant Nerve Center and close.
- At 390 and 1440 CSS pixels use Browse all projects, type the first character, clear, select a category and reset. Record focus and search input position. Confirm the feature hides and returns correctly, the input stays reachable and ten gallery cards return. Test Back/Forward and a deep link with an active search. Ensure a URL restoration does not unexpectedly scroll the user to another section.
- Check one split-screen preset and return. Confirm no feature in split mode and no duplicate featured panel on return. Preserve 10 projects, 9 dedicated repository records, 5 demos and 10 architecture entries. Smoke-test Skills, GitHub Activity, Experience, Contact, Terminal and Resume with all interception removed.
- Rerun existing build, type, lint, alt and structured-data checks. Verify the final build after any changes. Leave the existing dev server healthy.

## 5. Report and stop

Provide one compact development versus production table. For each case show actual target, failed requests, observed automatic retry behavior, button clicked, reload count, final visible result and status. Include concrete proof of a working skill interaction after recovery. Distinguish expected injected failures from unexpected errors. Include files changed and reasons or “No code changes needed”, showcase regression results, build checks and limitations. Use PASS, PARTIAL, FAIL, BLOCKED or NOT TESTED. Capture and inspect recovery and restored states locally. If attachment delivery is unavailable, say so once. Do not publish screenshots. Stop before STEP 05B.
