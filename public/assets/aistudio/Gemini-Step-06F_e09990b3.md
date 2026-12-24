# STEP 06F — Five short engineering case studies

Execute only STEP 06F in Yogananth J’s current React, TypeScript and Vite portfolio. STEP 06E is accepted. Read this entire file and apply permanent project instructions and Portfolio-Playbook.md where available. Inspect the working tree, implement, review the rendered design, test, fix confirmed defects within scope and retest. No approval pause after planning. Stop before STEP 06G. Do not install packages or agent systems, change external projects, commit, push, publish or deploy.

## 1. Visitor experience

Complete coverage for all ten project Details dialogs. Keep the five existing interactive studies intact. Give the five remaining projects one shared compact component with five distinct engineering examples. A recruiter should understand one practical decision within a few seconds. A developer can expand one native disclosure to see the evidence, limitation and proposed improvement. Use the examples below as the factual basis. No new sandbox, fake activity, AI calls, uploads or live transactions.

## 2. Inspect and integrate

- Inspect src/components/ProjectModal.tsx and existing case studies, src/data/portfolioData.ts, ProjectSimulator.tsx, shared styles and modal focus handling. Check actual IDs and existing descriptions. Preserve user edits.
- Prefer a typed, local mapping in src/data/projectCaseNotes.ts and one src/components/ProjectCaseNote.tsx imported only by the lazy modal. Adapt names to conventions. Keep the five records out of eager gallery data. Use safe property lookup with a fallback for unknown IDs. Avoid a new dependency, global CSS or wholesale refactor.
- Render exactly one study per open modal below the metrics and before Architecture Overview. Keep the five existing dedicated components and their behavior. Key the new component by project ID so disclosure state resets on project change and on reopen. Omit a redundant description only for a mapped project whose essential context is preserved in the new introduction. Keep fallback content for unmapped projects.
- Preserve methodology, insights, all four trace phases, simulator where present, achievements, tech stack, links, close controls, focus handling, URL/history and scroll locking. No inline case study in gallery, featured panel, terminal output or compact split panes. Existing Details actions there should still open the full dialog.
- Keep the canonical project records, resume, credentials, gallery copy and metrics unchanged. Flag unrelated inconsistencies separately.

## 3. Shared layout

Use the existing case-study eyebrow, heading hierarchy, typography and tokens. Present one short question, one plain-language answer, then two labeled pieces of evidence in reading order. Use a compact paired layout when the container has room and stack naturally when narrow. Match the spacing of the existing studies. Use text and alignment to distinguish the examples. Avoid extra badges, decorative diagrams, tiny monospace paragraphs or control-like styling on static content.

Use one native details/summary per note, closed initially. Put the specific summary from each record below the comparison. In the expanded body give the caveat and one clearly proposed improvement or next question. Include the relevant source link(s) there except for Resume Parser. Keep the central answer and important limitations visible while collapsed. Aim for about 45–75 visible words per note. Adapt copy for clarity and fit without strengthening claims.

Use meaningful headings, a definition list or equivalent semantic markup for pairs, a visible disclosure marker and keyboard focus. Give the summary a comfortable touch target. No additional dialog, focus trap, artificial live region, forced scroll, fixed-height clipping or internal scroll pane. Respect reduced motion and all theme/density settings. Keep long identifiers readable at 320 px. No hidden overflow workaround.

## 4. Five records and evidence

These are the source references for this step. Use immutable URLs below. Link labels should name the artifact or code, open in a new tab with rel="noopener noreferrer", and retain the revision and any line fragments through the existing link handling. Do not invent notebook line anchors. No need to execute notebooks, download models, contact Stripe, or call GitHub during rendering. If a reference cannot be reached from your environment, report that separately from DOM link validation.

### resume-parser — What does the agent return?

Explain that one Resume Parser agent uses FileReadTool to read the file at {resume_path}. One sequential Parse Resume task asks for nine JSON fields. This is the expected output. The playground below uses local samples.

- Contact details — name, email, phone.
- Candidate background — skills, education, experience, certifications, projects, achievements.

Summary “What if a field is missing?” Explain that the prompt requests a structure but does not prove every field was found. A proposed next step is to validate the keys and distinguish missing information from a confirmed empty list. Do not imply this validation is deployed. The two groups are editorial and the nine keys stay top-level.

Evidence is the owner-supplied CrewAI Studio configuration. It specifies openai/gpt-4o-mini, delegation off and one agent with one task. Use a plain provenance line. No public source button, profile substitute, unavailable badge, invented URL, ATS scoring or matching claim. Avoid duplicating the existing interactive extraction demo.

### loan-approval — Why should the test set use the training scale?

Introduce the loan classification notebook. Explain that fitting a scaler twice can give the same input different meanings in training and evaluation.

- Notebook today — StandardScaler uses fit_transform on the training features and again on the test features.
- Proposed change — Fit on training features once. Apply transform to the test features using those same training statistics.

Summary “Why does the split matter?” Mention that the notebook also fills missing values before splitting. Propose splitting first and fitting imputation, encoding and scaling only on training data in a reusable pipeline. Keep this explicitly prospective. No score, simulated lending verdict, fairness guarantee or claim that performance improved.

Link “Inspect preprocessing in the loan notebook” to https://github.com/YogananthJ/loan_approval_prediction/blob/562751990cf5a291becb0968c9d5b98751ea508d/LoanApprovalPrediction/MlProject!.ipynb
Evidence locator for implementation review only — cells 14, 21 and 29 counting all cells from 1. Look for StandardScaler and X_test.

### food-calorie — Can a photo tell us the calories in a serving?

Explain that the notebook predicts a food category and looks up an approximate value per gram. A serving total also needs the food’s weight.

- Category lookup — The notebook lists pizza at about 2.5 calories per gram.
- Portion size — The image classifier does not weigh the slice. The serving total remains unknown.

Summary “What would a serving estimate need?” Use a clearly hypothetical example of a user entering 100 g, giving about 250 calories at that lookup rate. Explain that recipes vary. Weight entry is a proposed extension. Do not present the example as measured output or imply a nutrition assessment. No accuracy, portion detection, segmentation or macro claims.

Link “See the food lookup and prediction examples” to https://github.com/YogananthJ/Food-Recognition-And-Calorie-Estimation/blob/18476b912991821f5ab585e64745ba8332b640cb/Food-Recognition-And-Calorie-Estimation/FoodRecognitionAndCalorieEstimation.ipynb
Evidence locator — cells 9 and 56, counting all cells from 1. The lookup entry is an example, independent of whether a particular test image was classified correctly.

### event-platform — When does registration become a booking?

Explain the event registration flow. A paid checkout can start before a paid booking exists.

- Free event — The registration route creates a booking directly with payment status free.
- Paid event — Registration creates a Stripe Checkout session. The completion webhook looks up the payment identifier before creating a paid booking if one is absent.

Summary “What if Stripe sends the event twice?” Explain that the handler returns early if a booking with that payment identifier already exists. A useful next test would deliver duplicate events concurrently and verify only one booking persists. Do not guarantee exactly-once behavior, imply production payment verification or add real checkout controls.

Links
- “Read the registration route” — https://github.com/YogananthJ/Event_Management_Website/blob/98fae681f446db40d158f6a70b57973e0f15e9c7/app/api/events/%5Bid%5D/register/route.ts#L24-L37
- “Read the completion webhook” — https://github.com/YogananthJ/Event_Management_Website/blob/98fae681f446db40d158f6a70b57973e0f15e9c7/app/api/stripe/webhook/route.ts#L21-L44

### supply-chain — Which products deserve a delivery review?

Introduce the exported Power BI report. A product’s sales and its late-delivery rate answer different questions. Review them together to decide where to investigate.

- Sales by product — Which products account for more sales?
- Late-delivery rate by product — Which products are late more often relative to their deliveries?

Summary “How would you investigate a delay?” Point readers to page 1 for product views, page 2 for sales associated with late deliveries and page 3 for shipping status. Explain that these views describe patterns. Checking order-level dates would be a next step to investigate causes. Avoid claiming that sales were lost, predicting delays, naming an unverified top product or embedding a live dashboard.

Link “Open the three-page Power BI report on GitHub” to https://github.com/YogananthJ/Global_Supply_Chain_Analysis/blob/183ad575d99ea224e6f36a6b1634076ef708f02c/Global_supply_chain_analysis/GLOBAL%20SUPPLY%20CHAIN_DA.pdf
Use the encoded PDF path as given. No private dashboard URL.

## 5. Functional acceptance

Use existing test tools. Inspect available scripts and browser tooling before assuming anything is missing. Use a fresh local production build for final checks. Retain unrelated workspace files.

1. Open all ten Details dialogs. Record the project ID, study heading and count. Each has exactly one matching study. The five previous IDs are vibeathon-restaurant, pdf-rag, wildfire-detection, careerpilot-ai and cognitive-ai. Confirm ten records, nine dedicated repository links, five simulators, ten architecture entries and four trace phases per project. Verify the new records stay outside the initial gallery bundle.
2. In each new study, use keyboard and pointer to open and close the disclosure. Check focus, visible marker, natural scroll reachability, links, content, no duplicate IDs, no requests caused by toggling, and closed state after reopening. Check that switching trace phases and expanding a note preserve each other’s state. Native Escape should still close the parent modal when no child dialog is open.
3. Verify all five new cold-load URLs using ?project=<id>. Check URL cleanup and focus to #main-content on close without an opener. Exercise Grid, Bento, List, Split-Screen Details and an existing terminal route across the set. Check focus returns to the real opener where available.
4. On Resume Parser run a sample, expand JSON, press Escape once, verify return to Expand JSON with the project dialog still open. Check the note leaves candidate, output, download, copy and reset working. Confirm no repo link or repo request for resume-parser. Check the other four new notes expose exactly the five pinned links above within the notes.
5. Exercise the existing studies. Check Restaurant approval and dismissal, PDF RAG winners A/B/A, Wildfire service error caption “Inference request timed out”, CareerPilot 4,250 split into 1,900 / 1,900 / 450 and Cognitive examples 0.85 / 0.65 / 0.45. Exercise one meaningful control in each of the five existing simulators.
6. Confirm desktop Grid [3,3,2,2], Bento [2,2,3,3], List 10 and all three split ratios. Sort rows by numeric document positions after fonts settle. Recheck search at 390 and 392 px for empty → w → empty and p → w. Preserve focus, chip rows and toolbar offset, with input movement under 1 px. Verify the selected featured panel returns on clear.

## 6. Design review and delivery

- Check all five new studies open and closed at 320×568, 390×844, 768×1024 and 1440×900. Include 667×375 landscape and 1024×768 for the longest note. Check page, modal and component overflow, readable wrapping, footer reachability and close control clearance. Test light/dark, all four accents and three densities across representative cases, touch emulation and reduced motion.
- Inspect actual final screenshots of each new note, including narrow expanded content, desktop paired layout and dark mode. Repair visual defects and recapture after the final edit. Attach accessible images if supported. If blocked, give exact local preview routes and state the delivery limit once. Do not add screenshot files to public assets or expose the preview externally.
- Run the existing production build, TypeScript, image alt audit and JSON-LD validation. Check dev server health on the configured port. Separate application errors, intentional test failures and external cancellations. If a check fails, diagnose and rerun it. Never mark an unexecuted check PASS.
- Return a short fresh report with changed files, five-row evidence and behavior table, measured layout results, prior-feature regressions, build results and remaining limitations. Separate locally observed behavior from source inspection. No invented results, copied reports or manual testing handoff for checks you can run yourself. Stop after STEP 06F.

