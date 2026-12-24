# STEP 06G — Projects section accuracy, design and regression audit

Execute only STEP 06G in Yogananth J’s current React, TypeScript and Vite portfolio. Read this whole file. Follow the existing permanent instructions and Portfolio-Playbook.md where available. The five compact STEP 06F notes are implemented. One reported regression result conflicts with the agreed specification. Resolve it first, then complete the audit below. No prior chat is required.

## 1. Scope and workflow

Inspect local files, existing tests, package scripts, current worktree and the actual rendered UI. Preserve unrelated work. Start with a fresh production build served locally, record baseline evidence, diagnose each discrepancy, make the smallest justified correction and retest against the final build. A clean audit may legitimately change zero application files. Do not stop after planning or make cosmetic changes just to produce a diff.

Do not install packages, reference repos or agents, run external project code, use real payments or model calls, edit external repositories, commit, push, deploy or publish. Do not begin STEP 07. Keep the existing visual identity and features. No new case studies, dashboards or global redesign. Avoid suppressing errors, weakening assertions or changing expected values to fit current output.

## 2. First priority — resolve the PDF RAG winner discrepancy

STEP 06F reported Keyword B “Searching by meaning”, Hybrid C “Document indexing”, + Reranker B “Searching by meaning”. Its reported ranks and scores correspond to the expected A/B/A sequence. A selector capturing the next row is one possible cause. Establish the cause with fresh evidence. Do not assume a bug in the application or the test.

Inspect src/utils/rrfCaseStudy.ts, src/components/PdfRagCaseStudy.tsx, ProjectModal.tsx and any relevant test code. This is the three-passage illustrative case study, separate from the five-entry PDF simulator and featured passage search. Leave src/utils/pdfRagSearch.ts and that search algorithm unchanged.

The STEP 06B reference fixture and expected output are authoritative here.

| ID | Passage title | BM25 rank | Vector rank | Rerank | Hybrid | + Reranker |
|---|---|---:|---:|---:|---:|---:|
| A | Keyword matching | 1 | 3 | 1 | 0.032266 | 0.048660 |
| B | Searching by meaning | 2 | 1 | 3 | 0.032522 | 0.048395 |
| C | Document indexing | absent | 2 | 2 | 0.016129 | 0.032258 |

- Independently calculate each present contribution as 1 / (60 + rank). Missing ranks contribute zero. Sum at full precision and round only for six-decimal display. Verify unavailable reranking preserves hybrid scores and ordering. Keyword uses BM25 order alone with C showing “No keyword match”.
- For each mode capture all three visible rows in stable A/B/C order. Enumerate row elements first. Read ID, title, ranks, score and visible “Top result” label within the same row. Do not infer winners from text following the label, use the next sibling, or assume the first visible row wins. Use existing semantic structure or test-only browser inspection. Avoid changes solely for selectors.
- Require exactly one visible top result per mode. Check alignment among the independent calculation, helper result, highlighted row, visible identity, explanation, expanded math and polite announcement on mode change. Check the initial Hybrid state without requiring an unsolicited initial speech announcement.
- Expected winners are Keyword A “Keyword matching”, Hybrid B “Searching by meaning”, + Reranker A “Keyword matching”. Confirm with screenshots of all three modes at desktop and the narrowest layout. Record actual row evidence including one short DOM excerpt per winning row. Repeat the sequence with the disclosure open.
- If only the measurement was wrong, correct the test and leave the working product alone. If the deleted STEP 06F script cannot be recovered, report the old result as unreproduced when fresh tests agree. Do not invent a historical root cause. If the product is wrong, reproduce the defect, fix the smallest faulty mapping, rendering or calculation and retest. Never hardcode the winner. Preserve state independence from the simulator, lifecycle trace, URL and scroll. Reopen at Hybrid with the disclosure closed.
- Retain a focused regression assertion if existing project test conventions support it. Otherwise supply a compact reusable browser assertion in the report using actual selectors from the current build. No new testing framework.

## 3. Event Management wording and source links

The source below was inspected at revision 98fae681f446db40d158f6a70b57973e0f15e9c7. Treat implementation evidence separately from production guarantees.

https://github.com/YogananthJ/Event_Management_Website/blob/98fae681f446db40d158f6a70b57973e0f15e9c7/app/api/stripe/webhook/route.ts#L12-L49

- Lines 12–18 read the Stripe signature, call stripe.webhooks.constructEvent and return HTTP 400 on verification failure. Lines 21–25 handle checkout.session.completed and identify the payment. Lines 33–49 use a database session and withTransaction, check for a prior booking by stripePaymentId, skip an existing booking and otherwise create a paid booking and save the event.
- Inspect event-platform in portfolioData.ts, ProjectModal.tsx, projectCaseNotes.ts and other user-visible copies. Signature verification and transaction usage are supported. Keep accurate wording. If “verified” implies independent production certification, use a direct description such as “The webhook checks Stripe’s signature and looks up the payment ID inside a database transaction before creating a paid booking.” The signature check occurs before the transaction.
- Do not imply that a Checkout session alone creates a paid booking, or claim guaranteed exactly-once delivery, proven concurrent safety or tested live payments. Keep the suggested concurrent duplicate-delivery test clearly prospective.
- Verify the five compact-note links against the pinned targets below. Check resolved path, SHA, fragment, accessible label, target and rel. Allow equivalent URL encoding and existing UTM parameters that preserve destinations. Check publicly accessible targets read-only where possible. Report live reachability separately from markup and source checks. Do not remove a valid link because a sandbox blocks it.

Link “Inspect preprocessing in the loan notebook” to https://github.com/YogananthJ/loan_approval_prediction/blob/562751990cf5a291becb0968c9d5b98751ea508d/LoanApprovalPrediction/MlProject!.ipynb
Link “See the food lookup and prediction examples” to https://github.com/YogananthJ/Food-Recognition-And-Calorie-Estimation/blob/18476b912991821f5ab585e64745ba8332b640cb/Food-Recognition-And-Calorie-Estimation/FoodRecognitionAndCalorieEstimation.ipynb
- “Read the registration route” — https://github.com/YogananthJ/Event_Management_Website/blob/98fae681f446db40d158f6a70b57973e0f15e9c7/app/api/events/%5Bid%5D/register/route.ts#L24-L37
- “Read the completion webhook” — https://github.com/YogananthJ/Event_Management_Website/blob/98fae681f446db40d158f6a70b57973e0f15e9c7/app/api/stripe/webhook/route.ts#L21-L44
Link “Open the three-page Power BI report on GitHub” to https://github.com/YogananthJ/Global_Supply_Chain_Analysis/blob/183ad575d99ea224e6f36a6b1634076ef708f02c/Global_supply_chain_analysis/GLOBAL%20SUPPLY%20CHAIN_DA.pdf

## 4. Audit all ten dialogs

Open each modal from the gallery and from a fresh ?project=<id> URL. Include a table with one row per ID. Verify exactly one correct case study below metrics, four trace phases, architecture, methodology, insights, footer and expected simulator presence. No duplicate IDs or stale content. Close by Escape and the close control across the set. Confirm focus returns to the opener or #main-content after a cold load, URL clears the project parameter, scrolling unlocks and state resets on reopen.

| Project | Required behavior or accuracy |
|---|---|
| vibeathon-restaurant | Approved, Dismissed and Item missing. Menu update described conditionally on success. |
| pdf-rag | Section 2 plus separate local search for ChromaDB, no match and reset. |
| wildfire-detection | Verify all scenarios, including “Inference request timed out”. Keep illustrative raster demo distinct from real inference. |
| careerpilot-ai | 1,900 → [1900], 1,901 → [1900,1], 4,250 → [1900,1900,450]. Failed and timed-out runs show no parts. |
| cognitive-ai | Direct, One cue, Two cues yield 0.85, 0.65, 0.45. Repeated “maybe” counts once. Timing slider remains independent. |
| resume-parser | One sequential agent and one task, nine expected keys. No dedicated source or repo request. Run both samples, verify JSON copy and download, nested Escape, focus restoration and reset. |
| loan-approval | Notebook refits the scaler on test data. Training-only fit is a proposal. |
| food-calorie | Category lookup per gram. Weight entry and 100 g example are hypothetical. |
| event-platform | Free registration versus paid completion as above. |
| supply-chain | Power BI product sales and late-delivery comparison. Avoid causal or predictive claims. |

For all five compact notes check disclosure with pointer, Enter and Space, focus retention, independence from trace changes and reset on close/reopen. Exercise an actual interaction in each of the five simulators. Confirm 10 unique projects, 9 dedicated repos, 10 architecture entries and 5 simulators. Verify studies and simulator stay out of the initial gallery load. Record unexpected requests during local example interaction separately from background telemetry.

## 5. Gallery, navigation and visual acceptance

- Recheck Featured Restaurant image switching, enlarge and Escape, PDF RAG sample switching and “terms in full entry”. Switching projects and filtering then clearing should restore previous selections. Verify both View project actions open the right study.
- Check Grid [3,3,2,2], Bento [2,2,3,3], List 10, tablet Grid five pairs and mobile Grid ten singles with all filters cleared. Wait for fonts and layout, numerically sort document-relative row positions, then compare visual and DOM order.
- At 390 and 392 px test empty → w → empty and p → w. Record focus, category rows and search offset. Input movement must stay under 1 px with no row changes. Verify no-match reset, ?section=projects&search=rag, Back/Forward and deliberate manual scrolling after navigation settles.
- Verify split ratios 40/60, 50/50, 60/40, retained selection, pane widths, reachable Details, no inline study or featured banner in split and clean exit. Exercise a terminal project launch, resume open/close and visiting-card flip.
- Inspect every study at 320×568 and 1440×900, including expanded content. Test representative longest cases at 390×844, 667×375, 768×1024 and 1024×768. Check both themes, all four accents, all three densities, reduced motion and touch emulation across representative cases. Include a dark mobile expanded disclosure.
- Check visible keyboard focus, logical tab order, disclosure markers, readable contrast, wrapping, non-color selection cues, controls and footer reachability. Measure page, dialog and study overflow separately. Inspect actual images for clipping and overlap. Preserve established spacing and typography. Avoid overflow hiding, shrinking copy to illegibility or extra nested scroll regions.
- Capture final evidence for PDF modes, event note, mobile search and split layout. Attach screenshots if supported. Otherwise offer a user-accessible private workspace file or ZIP only if genuinely available. If delivery is blocked, state that once and give exact local preview routes. Keep evidence out of public assets. Do not claim a deleted file or a localhost URL is an attachment.

## 6. Completion criteria

Run the existing production build, TypeScript, image alt and structured data checks. Check local dev server health on its configured port. Separate local application errors, external API failures and cancellations. Recheck affected cases after final edits. Use installed tooling only. Do not describe emulated screens as physical hardware or DOM checks as screen-reader speech testing.

Return a concise fresh report with the PDF winner table and supporting evidence first, Event Management conclusion, changed files and reasons or zero changes, ten-project results, measured layout and navigation checks, build results, accessible evidence and limitations. Use PASS, FAIL, BLOCKED and NOT TESTED honestly. An unresolved PDF contradiction prevents a full pass. Do not repeat older completion reports. Stop before STEP 07.
