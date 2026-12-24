# STEP 06E — Cognitive-Aware AI: how wording changes the prompt

Execute this single step when the owner sends this file with authorization. STEP 06D is accepted. Work locally in Yogananth J’s existing React, TypeScript and Vite portfolio. This is a complete specification. Apply permanent instructions and Portfolio-Playbook.md where available. Inspect, implement, review rendered output, test and repair confirmed defects. Do not start STEP 06F, install packages, run external model code, edit other repositories, commit, push, publish or deploy.

## 1. What the visitor should learn

Inside the existing cognitive-ai project Details modal, show how a small text rule changes two inputs to an AI prompt. Let visitors compare different wordings of the same question while the illustrative classifier output stays fixed. Make it clear which values come from this example, which are calculated and which parts belong to the underlying chatbot.

This is an explanation of prompt engineering, not an assessment of the visitor. No free-text entry, real classifier, external API, model download, recording of timing or typing, simulated medical advice, new gallery action or sixth simulator. Never say that the app measures the writer’s actual confidence, diagnoses a condition, or guarantees different replies.

## 2. Source of truth

Source inspected at YogananthJ/cognitive-aware-ai-chatbot revision ebf62b38b5065fdcce847030ceb6b7844ee8fd38. Use these facts and line references directly. Optional further inspection must be read-only.

- The Python app loads google/flan-t5-base for generation and j-hartmann/emotion-english-distilroberta-base for classification. https://github.com/YogananthJ/cognitive-aware-ai-chatbot/blob/ebf62b38b5065fdcce847030ceb6b7844ee8fd38/app.py#L43-L78
- analyze_user_input selects the highest-scoring classifier label. It lowercases the input and checks whether each of four exact substrings occurs: “maybe”, “i guess”, “not sure”, “probably”. Each listed substring contributes at most once. There is no word-boundary test, stemming, duration input or keystroke measurement in this rule. If any match and the label is neutral, it becomes uncertain. Other labels stay unchanged. Subtract 0.20 per distinct matched phrase from the original score, round to two decimals and clamp at zero. https://github.com/YogananthJ/cognitive-aware-ai-chatbot/blob/ebf62b38b5065fdcce847030ceb6b7844ee8fd38/modules/cognitive.py#L1-L24
- build_prompt includes the original input, adjusted label and score. The template requests Advice, Reasoning and Question. It does not insert the count as a separate field or branch on the version parameter in this revision. https://github.com/YogananthJ/cognitive-aware-ai-chatbot/blob/ebf62b38b5065fdcce847030ceb6b7844ee8fd38/modules/prompt_engine.py#L1-L28
- The app analyzes text, builds a prompt, runs generation and uses predefined fallback text when the generated response lacks the literal Advice: marker. This checks one marker, not all sections. https://github.com/YogananthJ/cognitive-aware-ai-chatbot/blob/ebf62b38b5065fdcce847030ceb6b7844ee8fd38/app.py#L121-L150

Do not turn source configuration into claims of tested accuracy, validated psychological interpretation or guaranteed response quality. Do not present the v1/v2/v3 selector as proof of three distinct templates.

## 3. Compact editorial design

Inspect ProjectModal, the four current case study components, ProjectSimulator, architectureData, portfolioData and the appropriate terminal and split entry points. Preserve uncommitted work. Capture a baseline of cognitive-ai. Use the same case study slot under metrics, only for cognitive-ai, inside the lazy details path. Remove redundant description copy only where its useful context survives. Preserve the methodology, architecture, project insights, four phases, simulator, stack, footer, source and close controls.

Suggested copy:

- Eyebrow “Engineering case study”
- Heading “What changes when you add ‘maybe’?”
- Introduction “The chatbot starts with a classifier label and score. A short list of phrases can change what the response model sees.”
- Fixed note near the input “Illustrative classifier output · neutral · 0.85”. Follow with “Held constant to isolate the wording rule. No model runs here.”
- Decision “The rule is easy to inspect, but the same phrase can mean different things in different sentences.”

Use a short sentence with highlighted matches as the focal point. Below it, show two labeled values side by side where space permits, stacking naturally on mobile. “Example classifier output” and “Sent to the prompt” should be easy to compare. Avoid duplicate wording if the first doubles as the fixed note. Show the number of unique cues and compact arithmetic in readable text. Use the words “adjusted score”, never “user confidence”, percentage certainty, a diagnostic meter or a psychological risk color scale. No new nested modal, animated gauges, fake conversations or generated answer.

## 4. Interactive comparison

Use a named group of native buttons with labels “Direct”, “One cue” and “Two cues”. Default to Direct. Use these fixed fictional samples, starting from the same hypothetical neutral label and 0.85 score. The real model could assign different starting outputs to different wording.

| Selection | Text | Unique cues | Prompt label | Adjusted score |
| --- | --- | --- | --- | --- |
| Direct | Should I start with Python? | 0 | neutral | 0.85 |
| One cue | Maybe I should start with Python? | 1 | uncertain | 0.65 |
| Two cues | I’m not sure. Maybe I should start with Python? | 2 | uncertain | 0.45 |

Implement a small pure helper local to the case study or its utility. Derive cues and score from each selected sentence using the source rules. Do not hardcode computed outcomes in the UI. Use integer hundredths for the supplied two-decimal inputs, deduct 20 per distinct cue and clamp to zero. Format the result with two decimal places. Do not claim general equivalence to Python rounding for arbitrary float inputs. Show “0.85 − 2 × 0.20 = 0.45” for the two-cue example. Keep the arithmetic and visible values in sync.

Highlight matching spans using safe React text and mark elements. Preserve original spelling and punctuation. Highlighting multiple occurrences of one cue must not multiply its penalty. Show a short empty-cue label on Direct. Use a text explanation as well as color.

Provide one native details/summary disclosure “Where can the rule go wrong?” Show the illustrative counterexample “Maybe, maybe I should start with Python.” Explain that there are two occurrences but only one unique match. A sentence quoting the word “maybe” also matches. Explain that the score is a heuristic used in the prompt and does not establish a person’s state of mind. If including a future improvement, label it clearly as proposed, such as testing the cue list on quoted phrases before expanding it.

Include concise links “See the wording rule” and “See the prompt template” using the correct pinned URLs above. Follow existing link handling, retain path, commit and line anchors. No source fetch at runtime. Avoid repeating existing general GitHub actions.

## 5. Preserve the separate simulator

The portfolio already has an illustrative cognitive demo with a hesitation slider. Check what it actually does. Keep its controls, sample inputs, outputs and reset behavior. If the slider is timing-based, label it clearly as a portfolio illustration and clarify that the linked Python rule checks text. If existing words already establish this, keep them. Inspect the cognitive-ai trace, architecture and related captions for direct contradictions only. Preserve all unrelated claims and components. No new clinical claims, fake model inference or invented effects of the prompt.

Changing a case study sample must not reset the existing slider, sample reply, active trace phase or disclosure state. Simulator actions must not alter the case study. Reset to Direct and disclosure closed on modal reopen. Avoid duplicated content in compact workbench views.

## 6. Design and accessibility

Reuse the established theme, typography, container breakpoints, borders, small shadow and spacing. Keep one main modal scroll region. Allow long labels and arithmetic to wrap without splitting words. Preserve the narrow category badge and Copy Link separation. Aim for touch targets of about 44 px. Test all three densities, including CareerPilot, which lacked explicit density measurements in 06D.

Use aria-pressed, visible non-color selection, clear keyboard focus, Enter, Space and touch. Keep selector location stationary and focus on the activated button. Announce only the changed cue count, label and adjusted score with one polite status. Avoid duplicate announcements. Preserve reduced motion, normal text contrast and readable marks across light/dark and accent palettes. Avoid automatic scrolling, network calls, focus theft or URL changes on selection.

## 7. Acceptance tests on the final local production build

1. Test the three fixtures and a repeated cue. Test each of the four listed phrases, uppercase MAYBE, all four together, a non-neutral starting label with one cue (label unchanged, score reduced) and a low score with multiple cues (clamps to 0.00). Verify the quoted or embedded substring rule and an empty cue set. Use existing test tooling or temporary local assertions. No external model runs.
2. Open cognitive-ai through Grid, Bento, List, Split-Screen Details, the supported terminal command and a fresh ?project=cognitive-ai URL. Exercise all selections and disclosure by keyboard and pointer. Verify cue marks, score, links, unchanged selector geometry, no extra requests during selection, Escape/close focus return and cold-load main landmark fallback. Reopen and check reset. Distinguish DOM status checks from physical screen-reader tests.
3. Exercise the existing cognitive input, slider, reset and a lifecycle phase, then switch comparison modes. Report before/after state. Check all ten Details titles. Only vibeathon-restaurant, pdf-rag, wildfire-detection, careerpilot-ai and cognitive-ai should show their own case study. Verify the other four case studies’ core interactions and one meaningful control in each of the five simulators.
4. Inspect rendered views at 320×568, 390×844, 667×375, 768×1024, 1024×768 and 1440×900. Include both themes, four accents, Compact/Comfortable/Spacious, touch emulation and reduced motion in representative combinations. Explicitly recheck CareerPilot at 320 and 390 after its final layout change, including the ask_careerpilot label and the 4,250 sample. Record overflow and reachable close actions. Report true zoom and screen-reader speech only if actually tested.
5. Preserve the two featured projects, 10 cards, 9 dedicated repositories, 5 simulator records and 10 architecture entries. Verify desktop Grid [3,3,2,2], Bento [2,2,3,3], List 10 and all three split ratios. Recheck focused search at 390 and 392 px for empty → w → empty and p → w with less than 1 CSS px movement under settled conditions.
6. Run the existing TypeScript, lint, image-alt, JSON-LD, build and server health checks. Ensure the case study stays in the lazy details path. Separate local console/page failures from unrelated external errors. Repair scoped defects, rerun affected checks and leave the development server healthy.

## 8. Delivery

Give files changed, three actual sample results, edge-case outcomes, source links, independent simulator state, responsive observations, CareerPilot density results, accessibility scope and regressions. Use PASS, PARTIAL, FAIL, BLOCKED and NOT TESTED accurately. Inspect desktop and mobile screenshots including the open disclosure. If attachments are unavailable, state that once and provide a local preview path. Do not publish evidence.

Stop after STEP 06E. No STEP 06F, commits, pushes or deployment.
