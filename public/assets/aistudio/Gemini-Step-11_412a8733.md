# STEP 11 — Contact and recruiter outreach

STEP 10.1 is accepted. Execute STEP 11 only in Yogananth J’s current React, TypeScript and Vite portfolio. Read this whole specification and apply the permanent project instructions and Portfolio-Playbook.md where available. Inspect, implement, review real renders, verify behavior, repair confirmed defects and retest. Work locally. Stop before STEP 12. Do not install packages or reference systems, change external repositories, commit, push, publish or deploy. Do not send messages, open a real mail client during automation, submit a real inquiry or contact another person.

## 1. Desired result

A recruiter can get Yogananth’s address, open the existing resume or draft a role inquiry without searching through the page. A collaborator can personalize a message without losing existing work. A visitor with no configured mail app can still copy the entire draft and address. Every action must accurately describe what happened.

Preserve the current client-side mailto workflow. No delivery service, backend, new analytics, authentication, third-party forms, embedded chat or scheduling product. No fabricated response time, hiring status, salary, client history, availability calendar, phone number or new personal details.

## 2. Inspect before implementation

Inspect src/components/ContactSection.tsx, src/data/portfolioData.ts, the App.tsx Contact wrapper, existing onOpenResume callback, clipboard helpers, DigitalVisitingCard.tsx, header, footer, Quick Actions, URL handling, link enhancement, global keyboard shortcuts and tracking. Capture current desktop and phone baselines and list actual features before changing them. Preserve unrelated edits.

The reviewed GitHub version of YogananthJ/Portfolio.Dev used a lazy ContactSection with an App-owned #contact anchor, a dark closing panel, direct email/copy, LinkedIn, GitHub, resume, vCard and locally generated QR downloads. It also had three message templates and required name, email, subject and message inputs. Its handleApplyTemplate replaced both subject and message immediately, handleCopyEmail silently reset state when copying failed, and handleSubmit assigned a mailto URL. Verify the local version, which may be newer. Do not overwrite local progress with the GitHub version.

Keep the existing anchor, section order, section numbering convention, footer, lazy load/recovery and shared handlers. Prefer focused ContactSection edits, plus small typed helpers or a local subcomponent if warranted. Reuse the project’s existing dependencies. Do not move QR generation or the resume modal into the eager bundle. Avoid shared routing changes unless a real defect reproduces.

## 3. Visual design and copy

Use one clear invitation and two complementary areas within the existing closing section. Preserve the dark editorial surface, subtle grid, strong borders, bold display type, warm text, restrained hard shadows and existing accent preferences. Use accessible theme tokens or scoped variants on dark surfaces. Remove fixed red styling from contact controls where it overrides the selected palette. Avoid repetitive cards, decorative animations and competing primary buttons.

- Retain the section marker with a short “Contact” label. Use “Let’s work together” as the H2. Suggested introduction “I’m open to full-time roles and collaborations in AI applications, prompt engineering and full-stack development.” Check the local owner-provided availability text before using it. No response-time promise.
- On wide containers use roughly 42% for direct contact and 58% for the draft. Align the two blocks at the top. On narrow containers stack them in reading order, with the address and copy action available before any optional QR content. Use available container width and allow natural height.
- Make the full selectable email address the most prominent direct link. Use PERSONAL_INFO.email, expected mjyogananth@gmail.com. It should work as an ordinary mailto link without form validation. Use a separate visible “Copy email” button with a stable footprint. Show “View resume” using the existing real modal. Retain LinkedIn and GitHub links from canonical data with accessible names, new-tab indication and safe rel attributes. No placeholder links.
- Group “Save contact” options compactly. Keep the .vcf download readily discoverable. The QR image and “Download QR” may use a native “Show contact QR” disclosure so the mobile form is not pushed far down. Provide clear text explaining the QR contains the public contact details. Keep the same contact available without scanning.
- Give the form a clear “Draft an email” heading. Place “Review and send the draft in your email app.” before the fields. Use “Open email app” for the main action and “Copy draft” for the secondary action. Do not imply the site delivers mail. Do not display a success checkmark for a handoff that cannot be confirmed.
- Name and reply email can share one row when comfortably wide. Subject and message use the full width. Use permanent visible field labels, readable input text around 16 px on mobile, clear borders, sufficient line height, multiline message resizing and focus treatment. Let addresses and long messages wrap. No clipped names, horizontal document scroll or tiny mobile buttons. Aim for 44 px targets. Keep motion subtle and respect reduced motion.

## 4. Draft templates that protect visitor edits

Preserve the three existing intents with concise labels “Hiring”, “Collaboration” and “Networking”. Use ordinary type=button controls. They may populate a subject and a short editable starter. Start with a blank message and neutral subject or an explicitly indicated default. Avoid writing claims on behalf of a visitor. Suggested starters:

| Intent | Subject | Message after “Hi Yogananth,” and a blank line |
|---|---|---|
| Hiring | Engineering opportunity | I’d like to discuss an engineering role with you. Here are the role and team details. |
| Collaboration | Project collaboration | I’d like to explore a project with you. Here’s what I have in mind. |
| Networking | Connecting about your work | I’d like to connect and ask about your work. |

Polish these drafts if needed. No fabricated employer, unfilled bracket placeholders or automatic sending. Keep the text short and easy to replace.

- Preserve visitor name and reply email during every template action. If subject and message are empty or match an untouched previous starter, applying a different starter can be immediate. Selecting the current unchanged starter is harmless.
- If either field contains visitor edits, never overwrite it silently. Show an inline confirmation with “Replace draft” and “Keep my draft”. Keep both original values intact until the visitor confirms. Cancelling or pressing Escape returns focus to the initiating template. Changing a pending choice must never apply the wrong starter. Keep labels and selection state honest after manual edits.
- Keep the draft intact after copy, mailto handoff, resume open/close, preference changes and viewport resize. No automatic field clearing or persistent storage of personal data. Do not add reset unless existing behavior requires it. If retained, guard destructive clearing of edited content.

## 5. Form behavior, accessibility and privacy

Use one validated form path for opening the email app. Keep name, reply email, subject and message visibly required. Use appropriate input types, stable IDs, labels, name/email autocomplete, trim whitespace for validation and preserve punctuation, Unicode and message line breaks. Support international names, plus-addressed emails and ordinary punctuation. Reject blank required fields and invalid emails without overrestrictive patterns. Keep subject and recipient headers single-line. Do not use visitor text as the recipient, CC, BCC or raw mail headers.

Show specific field errors near their fields, associate aria-invalid and aria-describedby correctly, and focus the first invalid field without hiding it behind the sticky header. Avoid duplicate error announcements. Allow correction without clearing valid inputs. Escape within a pending confirmation should dismiss that confirmation only. Verify f and other global shortcuts do not steal normal typing or interfere with editing.

Use the canonical recipient and encode the subject and complete message body exactly once. Include the visitor name and reply address as plain text in the body so the recipient sees them. Keep multiline text intact. Verify +, &, #, %, ?, apostrophes, emoji and Tamil round-trip through decoding. Do not let tracking helpers append UTM text to mailto, blob or data URLs.

After a valid user gesture request a mailto handoff once. Provide honest guidance such as “If your email app didn’t open, copy the draft and paste it into your inbox’s compose window.” Keep the draft visible. No “Sent”, “Delivered”, automatic retry or unverified claim that another application opened. If the encoded draft exceeds a conservative local handoff budget, recommend Copy draft, explain the reason and preserve all text. Document the chosen budget as an app precaution, not a universal mail-client limit. Never silently truncate.

Copy draft should also work for an unfinished nonempty draft, independent of mailto validation and length. Copy a useful plain-text version with recipient, current subject, message and any supplied sender details. Do not include placeholder values, blank boilerplate or “undefined”. An empty draft should receive helpful feedback. Provide success feedback only after the clipboard operation resolves. Handle permission denial, missing Clipboard API and failed writes for both copy controls. Offer selectable address text and a read-only selectable draft fallback with clear manual copy guidance. Use an accessible polite status, reserve enough space to avoid layout jumps, clean up timers and ignore stale completions during rapid clicks. Never erase the draft.

Draft contents stay in component memory until deliberate copy or email handoff. Do not leak typed data to application URLs, query parameters, hashes, storage, analytics, network requests, QR payloads, export files or logs. Check existing global input tracking and avoid introducing any new telemetry. Keep tests synthetic and local.

## 6. Contact downloads and resume

- Preserve the real resume callback, Print/Save PDF, ATS download and copy behavior. Closing the resume should restore focus to the exact Contact trigger, retain the draft and unlock scrolling.
- Generate the QR locally with the installed library and the same canonical public vCard payload as the Contact download. Preserve the existing public name, address, social links and portfolio URL. Check escaping and CRLF formatting. Avoid fictional employers or exposing private information. Keep any intentional differences from the separate digital visiting card documented.
- Keep a high-contrast QR with adequate quiet space and a crisp downloadable PNG, independent of accent and theme. Provide meaningful alt text. If QR creation fails, keep .vcf, address and form functional. Avoid a broken image, infinite loader or nonfunctional download. Revoke temporary object URLs safely. Preserve the existing visiting-card exports.
- Use accurate download feedback such as “Download started”. Do not claim an address book was updated.

## 7. Verification against a fresh local production build

Use existing installed browser tools and actual visible controls. No forced clicks or direct handler calls for acceptance. Intercept mailto navigation in the test harness before any external protocol launch, or use a testable local adapter to capture the generated URI and separately verify browser validation and activation. Never send an email or reach an external recipient. Distinguish tested serialization from untested OS mail-client behavior.

1. Verify cold /#contact and /?section=contact, header, mobile navigation, Quick Actions and any existing footer shortcut. After fonts and layout settle measure the heading’s viewport top and bottom, actual visible header bottom and viewport height, then repeat one second later. Require the heading to be visible within the usable viewport. Account for end-of-document scroll clamping. Do not scroll to the target before measuring. Repeat with a delayed Contact chunk. Verify manual scrolling away is respected and Back/Forward still works. Preserve the STEP 10.1 corrections for /#credentials and /#education.
2. Test all three templates, edited subject only, edited body only, both edited, Keep, Escape, Replace and rapid switching. Confirm name and reply email survive. Test resume open/close with a unique unsent draft and confirm exact focus return and unchanged values.
3. Test blank and whitespace-only fields, malformed email, corrected input, valid plus address, Unicode, Tamil, line breaks, literal ampersands, percent signs, hash and question marks. Decode the captured URI, compare expected values and ensure exactly one recipient, one subject and one body with no unexpected parameters. Test an oversized draft and confirm full manual copy is possible. Use synthetic data only.
4. Test successful and denied clipboard paths for address and draft, including copy before completing all fields, repeated clicks and unavailable API. Read the clipboard where supported and compare actual contents. Check a unique synthetic marker never appears in page history URLs, storage, outgoing application requests or analytics. Separate intentional test interception from real failures.
5. Download and parse the real .vcf, inspect the PNG dimensions and image, and compare the encoded source payload with the .vcf. Decode the PNG if an installed decoder is available. Otherwise report pixel decoding as NOT TESTED. Simulate QR generation failure in isolation. Verify public link destinations and resume opening without messaging anyone.
6. Inspect 320×568, 390×844, 667×375, 768×1024, 1024×768, 1440×900 and 1920×1080. Cover all four accents, both themes, three densities, keyboard-only navigation, touch emulation and reduced motion. Check focus visibility, readable error states, text contrast, no page overflow, full address visibility, QR clearance, sticky controls, footer clearance and no duplicate IDs. Inspect actual screenshots for desktop, phone, validation, replace confirmation, copy fallback and expanded QR. Do not expose real visitor information.
7. Smoke-test Skills → CrewAI → project → Back/Forward, Projects search stability at 390 and 392 px, terminal, credentials shortcuts, visiting card flip, GitHub dashboard and split-screen exit. Verify lazy isolation, dev server health, production build, TypeScript, image-alt and structured-data scripts. Retest affected flows after final changes.

## 8. Delivery and stopping point

Report files changed, before/after behavior, navigation measurements, actual template and mailto checks, privacy and failure cases, verified downloads, build and regression evidence and remaining limitations. Label PASS, FAIL, BLOCKED and NOT TESTED accurately. Attach accessible final captures if supported. Otherwise give the exact preview route and inspection actions once. Keep evidence outside public assets. No repeated old completion reports. Stop after STEP 11.
