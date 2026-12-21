# STEP 04.2G.1 — Credential accuracy and final checks

Execute this small follow-up now in Yogananth J’s existing local portfolio. The main 04.2G audit has already run. This is the complete scope. Preserve permanent instructions and use Portfolio-Playbook.md if present. No earlier chat is needed. Do not repeat the entire audit or begin STEP 05. No commit, push, deployment, public uploads or publishing.

## 1. Correct the Hero and credential records

The owner’s two Anthropic PDFs were visually reviewed. Each says “Certificate of Completion” and names Yogananth J. The exact course titles are “Claude 101” and “Claude Code 101”. Neither page shows a completion date, credential ID, verification link or a professional developer certification. Use this evidence even if the PDFs are absent from your workspace. Do not infer dates or IDs from filenames.

The approved Hero copy has one explicit factual exception. In src/components/Hero.tsx replace “Certified Claude Developer” with “2 Anthropic courses completed”. Retain the existing Vibeathon 6.0 Top 60 Finalist wording, icon treatment, title, About section, visiting card and CTAs. Let credentials wrap cleanly without an orphan separator. Use the canonical course data for the count if practical.

Inspect the credentials in src/data/portfolioData.ts and all consumers. Search for equivalent certification claims, including hidden mobile content, accessible labels, tooltip text, timeline, skills, visiting card, terminal, Why Hire, resume JSX, print, ATS text, SEO and JSON-LD. Keep the two named courses distinct from a professional certification. Preserve genuine Claude skills.

Keep the existing owner-provided MongoDB credential separate. Verify the exact name, date, badge and destination if supporting material exists. Do not claim independent verification from a homepage. Do not fabricate or silently change the award. Flag any unresolved details. For all three records retain independently supported dates or issuer IDs. Where evidence is missing, omit unsupported public values. Internal keys such as ANTHROPIC-CLAUDE-101, ANTHROPIC-CLAUDE-CODE and MONGODB-CERT-DEV may remain internal. Never present a local identifier as an issuer-issued credential number.

## 2. Make every credential action accurate

Inspect what each button actually opens. Generic anthropic.com and mongodb.com homepages cannot verify individual credentials. Use “Verify credential” only for a supported direct verification destination. If an approved certificate PDF is already a public portfolio asset, “View certificate” can open it. Otherwise omit that action or retain a useful homepage link explicitly labeled “Visit issuer”. Do not guess certificate URLs, auto-publish private PDFs, leave empty controls or introduce placeholders. Ensure cards without links have no misleading hover, pointer, keyboard focus or blank action row. Preserve real expand/collapse controls and working links. Check every rendered credential action, including terminal and print links.

## 3. Check two specific audit findings

- GitHub Actions is an owner-reported general skill. The prior pass removed it from the resume. Check the original context and retain it as a general skill in the matching tools section of the resume and ATS output if it was removed solely because a particular project lacked evidence. Avoid assigning it to a specific project without evidence. Keep the two-page layout.
- The PDF RAG demo reported “Term Overlap 97%”. Inspect how that number is produced. If computed, explain the calculation in the report and verify it with two different sample queries and a no-match query. If it is a fixed decorative score, replace it with an actual matched-term count or omit the score. Preserve the predefined local corpus and its disclosure. Keep example project suggestions in CareerPilot separate from claims about CareerPilot’s own technology stack.

## 4. Verify the final state

Use existing local tools and Playwright if available. Do not reinstall dependencies. Reproduce each issue before editing. Make minimal changes. Rerun affected checks after final edits.

- Inspect the Hero, credential cards and keyboard focus at 320, 390, 768, 1024 and 1440 CSS pixels in Light and Dark. Include Dark + Forest Green. Check wrapping, separator placement, contrast, horizontal overflow and reachable controls. Test Hero buttons and the visiting card flip and return.
- Exercise the credential and skills terminal commands. Test supported architecture and casestudy commands for each of the ten project IDs where the prior report only documented project commands. Record any unsupported combinations. Check the visiting card vCard, PNG and PDF exports open correctly after changes.
- Compare clipboard and downloaded ATS text. Inspect a newly generated A4 PDF for correct wording, two readable pages, no clipping or split headings. Check the changed surfaces for inaccurate claims and false verification actions.
- Confirm 10 portfolio projects, 9 dedicated repository links, 5 demos and 10 architecture entries. Preserve existing layouts, navigation, themes, split screen and simulator behavior.
- Run existing type, lint, alt, structured-data and production build checks. Record browser and network issues separately. Leave the dev server healthy.
- Inspect final screenshots of Hero and credentials on desktop and mobile. Attach only if supported, otherwise state delivery blocked. Never publish evidence.

Report fresh findings with before/after wording, per-credential link destinations and labels, evidence for any visible dates or IDs, PDF RAG score logic, changed files and actual check results. Use PASS, PARTIAL, FAIL, BLOCKED or NOT TESTED. Clearly separate owner statements from independently verified credentials. Stop before STEP 05.
