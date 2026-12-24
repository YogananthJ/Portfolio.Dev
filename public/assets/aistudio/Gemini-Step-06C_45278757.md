# STEP 06C — Wildfire Detection engineering case study

Execute this step when the owner sends this file with authorization. STEP 06B is closed. Work in Yogananth J’s existing local React, TypeScript and Vite portfolio. This is the complete specification. Apply permanent instructions and Portfolio-Playbook.md where available. Inspect, implement, visually review and test. Preserve unrelated work. Do not start STEP 06D, install packages, change the external wildfire application, commit, push, publish or deploy.

## 1. What the visitor should learn

Add one compact, interactive explanation inside the existing **wildfire-detection** project Details modal. Explain what happens between selecting an image or video and seeing a result, including what the application can display when the inference service fails. The decision worth explaining is the separation between a Flask web interface and a separate inference service. Keep the experience understandable for a recruiter and technically defensible in an interview.

This is a silent, local walkthrough of the source code. Do not add a real file picker, camera access, external inference request, actual alarm, audio, emergency contact, notification, production status indicator or live monitoring. Do not add another simulator, a second modal or a portfolio route.

## 2. Verified source evidence

The following files were read at YogananthJ/Wildfire_Detection commit 74ecc49699c874f58bd44658154ab5d226bf941f. Use these facts directly. Read-only reinspection is optional. Never access the configured inference hosts. Use the Flask-rendered templates/index.html for the visible results.

- Form accepts an upload via POST /upload. See https://github.com/YogananthJ/Wildfire_Detection/blob/74ecc49699c874f58bd44658154ab5d226bf941f/templates/index.html#L469-L479
- Flask reads the file field, rejects missing or unsupported input with HTTP 400 and chooses a service endpoint using the declared MIME prefix. For image/* it forwards a multipart field named image. For video/* it forwards video. This is routing based on the declared type, not proof of file contents. See https://github.com/YogananthJ/Wildfire_Detection/blob/74ecc49699c874f58bd44658154ab5d226bf941f/app.py#L15-L29
- The web app forwards the file, uses requests.post with timeout=180, checks the upstream response and reads JSON. result is text with a missing-result fallback. annotated_image is optional. The exception path supplies error text and no image to the template. The timeout parameter is not a measured latency or guaranteed total duration. See https://github.com/YogananthJ/Wildfire_Detection/blob/74ecc49699c874f58bd44658154ab5d226bf941f/app.py#L31-L41
- The template shows text and conditionally renders a base64 JPEG. It checks for the case-sensitive substrings Fire or Smoke in result_text before inserting the looping audio element and Stop Alarm button. Browser playback is not guaranteed. This check is independent of the presence of an image. See https://github.com/YogananthJ/Wildfire_Detection/blob/74ecc49699c874f58bd44658154ab5d226bf941f/templates/index.html#L488-L509

These files establish the web application’s integration behavior. They do not establish which model is currently loaded remotely, how many video frames are inspected, inference performance or deployment reliability. Do not present training metrics, frame counts, satellite coverage, live detection, SMS alerts or emergency response as facts. Preserve existing accurate research notes separately. Never transfer a historical classifier accuracy to an object detector. Do not change research or conference status.

## 3. Integration and presentation

Inspect ProjectModal, RestaurantCaseStudy, PdfRagCaseStudy, ProjectSimulator, project data, architecture, modal focus management and the gallery entry points. Take a baseline of the wildfire Details experience. Follow the existing case study placement after metrics. Reuse established patterns and CSS tokens. Keep it in the lazy details path and restrict it to wildfire-detection. Replace a redundant paragraph only if its useful content is retained. Preserve the full project title, existing summary context, architecture, evaluation and methodology, insights, four-phase lifecycle trace, tags, source links, other actions and close controls.

Keep the existing illustrative raster threshold simulator intact. It explains visual thresholding on sample data. The new walkthrough explains request handling. Introduce each with a distinct purpose. Keep the simulator’s existing disclosure, controls, outputs and state independent. Preserve existing Restaurant and PDF RAG cases. No gallery redesign or compact pane duplication.

Suggested public copy, adapted as needed for the available space:

- Eyebrow “Engineering case study”
- Heading “What happens after you upload a file?”
- Introduction “Flask checks the file type and sends it to an image or video service. The service returns a message and can also send back an annotated image.”
- Decision “Keeping inference separate lets the web interface handle both file types. It also makes results dependent on the external service.”
- Persistent caption “Illustrative request flow · No upload or live detection”

Use one small three-stage visual with a stable reading order — Input, Flask routing, Result. Use simple line icons and text. A horizontal path may stack vertically inside a narrow container. Highlight only the part that changes. Distinguish failure with text and an icon, never color alone. Do not draw a pretend model output, speedometer, fake confidence score or an animated fire overlay.

## 4. Three selectable scenarios

Use one named group of native buttons labeled Image, Video and Service error. Default to Image. Each changes a local explanation, result and pinned source link together. Keep the control group stationary and the main point readable without opening a disclosure. The examples below are teaching fixtures. Do not call them captured inference results.

| Selection | Input and routing | Result | Source link |
| --- | --- | --- | --- |
| Image | Example JPEG → POST /upload → image service, field image | Example reply includes a message and an annotated image. The page can show both. | “See image routing” → app.py#L15-L29 |
| Video | Example MP4 → POST /upload → video service, field video | Example reply includes a message only. The page still shows it. A video request can also return an annotated image. | “See video routing” → app.py#L21-L29 |
| Service error | Example valid JPEG reaches the forwarding step. The external request times out. | Flask renders an error message without an image. No detection result is available. | “See error handling” → app.py#L31-L41 |

Clarify in a short shared line that either successful route may return an optional image. Do not imply that images always have annotations or videos never do. Distinguish a failed service call from a valid response with no image. Never label a failed request “safe” or “no fire”. The public source sends error text to the template. Do not claim it returns HTTP 400 for this upstream failure.

Add one native details/summary disclosure, “Why the wording matters”. Explain the following in plain language:

“The current template looks for the words ‘Fire’ or ‘Smoke’ with those capital letters. Even ‘No Fire detected’ contains ‘Fire’, so that example would match the rule.”

Show this as a hypothetical string comparison, not an observed model output or live alert. Follow with a clearly marked proposed improvement: “Use a separate result status for fire, smoke, both, neither or an error. Let the message explain the status.” This improvement is not implemented in the source. Include the pinned template link with accessible text “See the alert condition”. No audio element or fake alert UI in the portfolio.

## 5. Interaction and accessibility

- Keep selection local and reset to Image with disclosure closed after reopening. Do not reset unrelated trace or simulator state when changing scenarios. Do not change gallery search, URL or scroll on selection.
- Use aria-pressed, a visible non-color indicator, clear focus styling, Enter/Space, pointer and touch. Announce the changed outcome once using a short polite status. Keep focus on the activated button. Use a native keyboard-accessible disclosure.
- Keep the established neo-brutalist typography, spacing, border treatment and colors. Avoid a second scroll region, truncated buttons or long code strings breaking the modal. Allow the controls and text to wrap at the 320 px viewport. Prefer 44 px touch targets. Respect reduced motion. Keep the architecture and simulator reachable. Use descriptive source links, preserve pinned commit and fragments, and follow existing safe external link conventions.

## 6. Focused carry-forward check

STEP 06B recorded 24 HTTP 403 responses for the PDF-RAG-Chatbot repository across its runs. The count alone does not establish a retry loop, a quota cause or 24 requests in one page. Use Playwright routing in a fresh isolated context to return a controlled rate-limit response for that one repository endpoint before opening the PDF modal. Do not intentionally consume GitHub quota.

Count requests in the same document across three open/close cycles, including a change of PDF case-study mode. Record request count, fallback behavior, lack of fabricated statistics and whether retries stop. Keep fresh contexts and reloads separate. Verify the PDF terminal case-study command launches the PDF project using the supported alias. Do not redesign caching, change the unrelated GitHub integration or claim the original 403 cause without evidence. Report any reproducible issue separately for the GitHub step. Run normal smoke tests without interception afterward.

## 7. Verification on final code

Use existing local automation and a fresh production preview. Check the actual UI rather than directly invoking React handlers.

1. Open Wildfire from Grid, Bento, List, supported terminal and split Details paths, and from a fresh ?project=wildfire-detection URL. Confirm correct title, exactly one case study and Image by default. Test all three outcomes, correct field names, source hrefs, keyboard and touch activation, disclosure, no audio and no action-triggered inference or upload request. Record unexpected requests separately from unrelated page analytics.
2. Exercise the original threshold slider and switch scenarios. Confirm its value and visible result survive. Switch lifecycle phases independently. Close with Escape and the close button. Check opener focus, body scroll restoration and the main landmark fallback on cold load. Reopen and check reset.
3. Verify all ten project Details titles. Only Restaurant, PDF RAG and Wildfire should render their respective case studies. Verify Restaurant Approved/Dismissed/Item missing and PDF Keyword → Hybrid → + Reranker winners A → B → A. Exercise all five simulators with real controls.
4. Inspect the rendered case study at 320×568, 390×844, 667×375, 768×1024, 1024×768 and 1440×900. Cover light/dark, representative combinations of all four accents and three densities, keyboard, touch, reduced motion and 200% zoom if supported. Report emulated reflow separately. Look for clipping, nested scrolling, jumping selectors, unreachable links, duplicate IDs and focus loss.
5. Preserve feature switching and gallery search stability at 390 and 1440 px. Verify the desktop Grid [3,3,2,2], Bento [2,2,3,3], List 10, three split ratios and canonical counts of 10 projects, 9 dedicated repository records, 5 simulators and 10 architecture entries. Confirm modal code is not eagerly loaded with the gallery.
6. Run existing type, lint, alt, structured data, targeted tests and production build checks. Inspect runtime errors and local dev server health. Repair confirmed scoped defects, repeat affected checks and leave the dev server available.

## 8. Report and stop

Give files changed, before/after placement, actual scenario outcomes and source links, keyboard/focus and network observations, proof of simulator independence, PDF 403 test by document, responsive measurements, visual review, regression results and build health. Distinguish code inspection, simulated conditions, browser results and untested external inference. Use PASS, PARTIAL, FAIL, BLOCKED or NOT TESTED. Inspect screenshots of each scenario plus the open disclosure on mobile and desktop. If attachments are unavailable, state that once and give a short UI preview path. Do not publish evidence.

Stop after STEP 06C. Do not begin STEP 06D or deploy.
