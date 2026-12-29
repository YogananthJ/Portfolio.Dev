# STEP 15.1 — Verify the final local release candidate

Read this entire task before starting. Apply permanent project instructions and Portfolio-Playbook.md where available. Work in Yogananth J’s current portfolio workspace. Complete the checks and any justified repairs in this run. This step is self-contained. Stop before STEP 16.

## 1. Preserve the candidate and establish the test environment

The previous local report described two matching 59-file builds, 36 internal attachments excluded from 58 public files, 11 required assets and 11 older images retained. These are comparison points. Recount because the workspace can change. Preserve the build filter in vite.config.ts and the GitHub export spacing fix. Preserve all original files, including older images and attachments. Never modify public/ for tests. Keep private evidence out of public/, dist/, git and reports. No imports of reference repositories, package installs, commit, push, deployment, publishing, external submissions, live analytics or real visitor increments. No hosting changes or new backend.

Record existing user changes. Build with the installed project tools. Serve the actual dist/ on loopback only, without server.ts or a proxy that makes development APIs available. Use fresh browser contexts, instrument requests before navigation and intercept all external traffic locally. Record selected test routes, response status, content type and request counts. Separate simulated failures from application errors. Never use forced clicks, direct handler calls or app-state manipulation. Test fixtures and controlled browser permissions are allowed.

Start with verification. If a defect is reproducible, isolate its cause, make the smallest scoped repair, rebuild and rerun affected checks and final smoke tests. Fix test selectors or timing where necessary. Zero production edits is a valid outcome. Do not add test-only UI or weaken checks to obtain a pass.

## 2. Determine whether the visitor API is actually used

STEP 15 reported apiHits = 0 for every visitor fixture. This cannot demonstrate response handling.

- Trace /api/visitors from source to actual mounted consumer. Identify flags, lazy loading, user actions, storage, runtime conditions and any alternate URL. Check normal static production behavior first. Use genuine navigation to the footer if required. Do not enable a dormant feature for the test.
- If there is no reachable production consumer, give source path and condition plus observed network evidence. Mark the response matrix NOT APPLICABLE and retract the earlier resilience claim. Leave it dormant. If reachability is unresolved, report BLOCKED.
- If reachable, intercept the exact URL and method before initial load. Use separate clean contexts for valid JSON matching the actual contract, HTTP 404, HTML shell with 200, malformed JSON and timeout. Demonstrate each handler ran with a positive count, check the visible outcome or intentional absence, bounded attempts, no invented count and continued navigation. Do not call a real counter. If the app makes no request in a purported response test, that test cannot pass.

## 3. Reconcile the GitHub dashboard, export and static fallback

Use local deterministic fixtures tied to the app’s current UTC window. Use a clean profile and the expected schemas. Record provider attempts, successful payloads and cache state. Use a reported total consistent with the sum of daily entries. Do not mix coverage periods.

1. Supply seven distinct public events and a calendar totaling exactly 23 contributions in the selected year. Include explicit zeros. Navigate to the actual dashboard and wait for observable loading completion and settled values. Locate the visible metric by its label and read the value from that card. Record its exact text, accessible context and selected period. Check initial six events and expand to seven if that is the current design. Distinguish rendered event count from annual contributions.
2. Compare the same period across the visible dashboard, calendar data, export preview, parsed JSON download and rendered light A4 report. Confirm 23 contributions and seven events wherever each is represented. A matching substring elsewhere, 364 cells or a screenshot of another metric cannot establish this. Explain the prior has23=false result if reproducible. If the old test is unavailable, state that its cause is unknown and report fresh assertions.
3. Exercise the actual /api/github-contributions path on the static build. Test a missing endpoint returning 404 and an SPA shell returning HTML 200. Check the configured fallback when allowed with valid data and with failure. With all calendar sources unavailable and fresh storage, preserve the seven events, show unavailable calendar data with no invented annual total, and verify export semantics. Repeat after a valid cache with a failed refresh. Confirm saved timestamps and data remain honest.
4. Verify rate-limit behavior with one controlled quota response and one ordinary failure. Confirm bounded requests, no bypass of provider cooldown, usable page and recovery when allowed. Use the existing clock controls if available. Leave remote GitHub untouched.

## 4. Inspect the missing visuals before cleanup

Capture and actually open each final screenshot. Keep one test-run directory until all inspection and reporting are complete. Never run cleanup concurrently with capture or review.

- GitHub export with unavailable metrics at 1440×900 and 390×844. Inspect word wrapping, inner padding, focus, border clearance and contrast.
- Persistent simulator chunk failure at 390×844 and 667×375. Discover the emitted chunk dynamically. Intercept only that chunk. Confirm the modal and case study remain usable, Close stays clear and no automatic document reload occurs. Scroll within the modal to the actual Reload Page button. Capture the warning and reachable action at both sizes. Restore traffic, activate via Enter, verify one main-frame reload and interact with a recovered simulator control.
- Across the journeys below also inspect 320×568, 768×1024 and 1920×1080. Cover light and dark, alternate accents, three densities, focus visibility and reduced motion. Record page and component overflow and reachable controls. Verify the actual social image crop and derived icons visually.

If private attachments are supported, provide owner-accessible final screenshots. Otherwise state the limitation once and provide reproduction routes and visible states. Do not create public evidence pages. Clean only your own temporary files after inspection.

## 5. Complete the missing release-build journeys

Use the same final candidate. Report concise observed evidence for each group. Earlier reports are expectations only.

- Home — keyboard skip link, SHOW PHOTO round trip, Download menu Escape focus return, F enabled and disabled with persistence and suppressed in inputs, dialogs and menus. Exercise desktop and mobile navigation, theme and density persistence, Back to Top and live reduced-motion change without losing state.
- Routes — verify /?section=projects&search=rag, /?section=skills, /#experience, /#education, /#credentials, /#contact and /?project=pdf-rag. Without pre-scrolling, measure actual heading bounds against header bottom and viewport bottom after lazy settlement and one second later. Distinguish section wrapper from heading. Check delayed Experience loading, manual scroll cancellation and real Back/Forward.
- Projects — verify ten matching modal titles, nine dedicated repo records, one correct case study per project and at least one genuine interaction in each of five simulators. Confirm Grid [3,3,2,2], Bento [2,2,3,3] in numeric visual row order, List ten, PDF RAG A/B/A by passage ID, Resume Parser nested Escape, featured selection restoration, workbench 40/60, 50/50, 60/40 and real exit. Launch a project from Terminal and verify focus return. At 390 and 392 px measure focused search viewport top during typing rag and clearing, with under 1 px drift. Record scrollY separately.
- Skills and journey — 39 skills in seven categories, CrewAI → project → browser Back/Forward with no stale dialog or scroll lock. Confirm four dated milestones, three education entries, two Anthropic course completions and owner-reported MongoDB certification across the relevant UI and terminal.
- Contact and exports — use synthetic inputs. Keep edited drafts on starter cancellation and Resume close. Test denied clipboard fallback, QR display, vCard download and single-encoded mailto round trip with navigation intercepted. Verify a unique draft marker stays out of network traffic, history, storage, logs and unrelated exports. Check ATS clipboard equals downloaded text. Render and inspect both A4 resume pages, visiting-card PNG and PDF and the isolated one-page light GitHub report. A file signature alone does not demonstrate legibility.
- Metadata and links — verify social and canonical consistency in built HTML, same-origin targets after lazy loading, meaningful outbound labels and preservation of GitHub line fragments and mailto/blob/data URLs. Do not claim live reachability.

## 6. Confirm build hygiene and close the review

Run build, lint, TypeScript, image alt, structured data and local sitemap checks. Record separate dev-server health. Compare the final release output against an independent clean output using installed Vite with a custom outDir. Compare relative paths and content digests. Explain any differences. Confirm required assets remain byte-identical to originals, no internal attachments or private evidence are emitted and public/ is unchanged. A fallback HTML response is not the requested file. Do not expose internal contents. Confirm cold home retains one portrait request and no unexpected early API or heavy lazy chunk loads.

Return one short report with changed files, exact test conditions, visitor applicability, GitHub reconciliation table, screenshots actually opened, journey evidence, build reconciliation and remaining limits. Use PASS, FAIL, BLOCKED, NOT TESTED and justified NOT APPLICABLE. If any critical local check remains unresolved, return HOLD with the precise gap. Otherwise return READY FOR OWNER REVIEW — LOCAL ONLY. Identify physical-device, screen-reader, native zoom, external service and live deployment limitations separately. No formal accessibility certification or deployment claim. Stop here.
