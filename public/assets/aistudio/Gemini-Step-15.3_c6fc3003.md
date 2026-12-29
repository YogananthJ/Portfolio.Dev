# STEP 15.3 — Resolve two test discrepancies and check offline recovery

Execute this bounded local task in Yogananth J’s portfolio. Read fully. Follow existing permanent instructions and Portfolio-Playbook.md where available. Preserve the STEP 15.2 timeout, cleanup and debounce fixes, scroll compensation, lazy loading, release filter and all original assets. Do not repeat the full audit or start STEP 16.

Use a fresh production build served statically on loopback with SPA fallback. Use installed tools, real UI actions and browser Back/Forward. Block real analytics, Firestore writes and external submissions. No forced clicks, synthetic history entries, direct handler calls, new packages, public test files, commit, push, deployment or publication. Start with verification. Zero production edits is valid. If a defect is confirmed, repair it narrowly, rebuild and rerun affected checks.

## 1. Verify browser history against the actual destination

The last run reported zero dialogs on Back AND Forward without recording destination URLs. A cold Skills entry may lack an earlier in-app history entry. Inspect the URL sync logic, including replaceState and hash precedence, before drawing conclusions.

- Start at /?section=projects&search=rag. Verify one PDF RAG card. Navigate via the actual Skills link to create a prior in-app entry. Search CrewAI, select CrewAI and use View project for CareerPilot AI Agent. Confirm the visible modal and project=careerpilot-ai. Do not close it.
- Use real Back and Forward twice. At each point wait for navigation and lazy rendering, then sample again one second later. Record the full local path, search and hash, visible project dialog count and title, focus and scroll lock. Avoid treating a null automation navigation response as proof that same-document navigation failed.
- Back to the Projects entry should show zero project dialogs, one filtered card and usable scrolling. Forward to the CareerPilot URL should show exactly one CareerPilot dialog. Escape should restore the exact Skills opener and preserve CrewAI and rag. Repeat at 1440×900 and 390×844 using available navigation.
- Separately reproduce direct /?section=skills entry. Document whether a prior portfolio entry exists. If Forward has no valid destination, label that case inapplicable. If the project URL was unexpectedly lost, trace writes to history. Preserve established routing conventions. Do not change app behavior just to meet a count.

## 2. Identify the winning PDF RAG passages

Open PDF RAG Intelligent Assistant Details and scope all assertions to the case study headed “Which passage should the chatbot use?” Inspect PdfRagCaseStudy.tsx and the pure fixture/helper in rrfCaseStudy.ts. Keep the separate sample search simulator outside the locator.

| Selected mode | Expected winning passage | Supporting check |
| --- | --- | --- |
| Keyword | A | BM25 rank 1 |
| Hybrid | B | RRF 0.032522 |
| + Reranker | A | RRF 0.048660 |

Activate all three modes in that order. For each, verify the selected control, exactly one visible Top result marker, the enclosing passage identity, its rank or score, and agreement with the accessible status. Record all three rows. Use the actual fixture identity, never the row index or a generic score match. A sample search percentage such as 97% is unrelated. Do not relabel passages or change scoring to make assertions pass. Investigate any mismatch between the fixture, rendered winner and status.

## 3. Offline fallback and landmark check

- Start online at Home with the app loaded and the offline chunk uncached. Disconnect via browser emulation. Follow the offline banner. Inspect whether the fallback gives an intelligible recovery action. Restore connectivity and use the visible action if needed. Verify usable Home or Offline recovery without a persistent error, reload loop or stuck controls. A failed uncached fetch is expected. Do not promise offline cold-start support, add a service worker or eagerly load the whole error module.
- Inspect the actual rendered landmarks on /offline, another error view and Home. If ErrorPageLayout creates a nested main, retain the outer main and its skip-link target, replace only the redundant inner landmark with an appropriate container, and preserve any standalone rendering requiring its own main. Verify one exposed main, correct heading and reachable keyboard controls. Confirm Retry Connection remains reusable after timeout and a subsequent static 404 restores Home. Inspect fallback and restored views at 390px and desktop.

## 4. Finish

Run existing lint and build checks. Verify internal artifacts remain excluded from dist/ and source assets remain intact. Keep captures private and inspect before cleanup. Return the history table, three passage results, offline recovery and landmark evidence, changed files or zero edits, and final local verdict. Flag any unresolved result honestly. No additional full-site audit, deployment or STEP 16.
