export type ContactTemplateId = 'hiring' | 'collaboration' | 'networking';

export interface ContactTemplate {
  id: ContactTemplateId;
  label: string;
  subject: string;
  message: string;
}

export const CONTACT_TEMPLATES: readonly ContactTemplate[] = [
  {
    id: 'hiring',
    label: 'Hiring',
    subject: 'Engineering opportunity',
    message:
      'Hi Yogananth,\n\nI’d like to discuss an engineering role with you. Here are the role and team details.',
  },
  {
    id: 'collaboration',
    label: 'Collaboration',
    subject: 'Project collaboration',
    message:
      'Hi Yogananth,\n\nI’d like to explore a project with you. Here’s what I have in mind.',
  },
  {
    id: 'networking',
    label: 'Networking',
    subject: 'Connecting about your work',
    message:
      'Hi Yogananth,\n\nI’d like to connect and ask about your work.',
  },
];

/**
 * Conservative local precaution for mailto: handoff URL length.
 * This is NOT a universal email-client limit; some browsers and desktop/mobile
 * mail apps truncate or reject longer URIs. Over this budget we preserve the
 * full text and recommend Copy draft instead of silently truncating.
 */
export const MAX_MAILTO_URI_LENGTH = 1800;

export function getContactTemplateById(
  id: ContactTemplateId | null | undefined
): ContactTemplate | undefined {
  if (!id) return undefined;
  return CONTACT_TEMPLATES.find((tmpl) => tmpl.id === id);
}

/**
 * Returns the template ID only when both subject and message still match that
 * starter verbatim (so selection indicators remain honest after manual edits).
 */
export function getMatchingTemplateId(
  subject: string,
  message: string
): ContactTemplateId | null {
  const match = CONTACT_TEMPLATES.find(
    (tmpl) => subject === tmpl.subject && message === tmpl.message
  );
  return match ? match.id : null;
}

/**
 * True when both fields are empty/whitespace or still match an untouched starter.
 */
export function isSubjectMessageSafeToReplace(
  subject: string,
  message: string
): boolean {
  if (subject.trim() === '' && message.trim() === '') {
    return true;
  }
  return getMatchingTemplateId(subject, message) !== null;
}

/**
 * Keeps single-line mail headers free of CR/LF injection characters.
 */
export function sanitizeSingleLineHeader(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

/**
 * Practical email validation supporting plus-addressing, subdomains, and
 * internationalized local/domain characters without overrestrictive rules.
 */
export function isValidEmailAddress(rawValue: string): boolean {
  const trimmed = rawValue.trim();
  if (!trimmed) return false;
  if (/[\s\r\n<>]/.test(trimmed)) return false;

  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0 || atIndex !== trimmed.lastIndexOf('@')) return false;

  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  if (!local || !domain) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) return false;

  const labels = domain.split('.');
  if (labels.length < 2) return false;
  const tld = labels[labels.length - 1];
  if (tld.length < 2) return false;
  if (labels.some((label) => !label || label.startsWith('-') || label.endsWith('-'))) {
    return false;
  }

  return true;
}

export interface ContactDraftFields {
  recipient: string;
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type MailtoBuildResult =
  | { ok: true; uri: string; length: number }
  | { ok: false; reason: 'too_long'; length: number; maxLength: number };

/**
 * Builds a single-encoded mailto: URI using the canonical recipient only.
 * Visitor-supplied fields are never used as recipient, CC, BCC, or raw headers.
 */
export function buildContactMailto(
  fields: ContactDraftFields,
  maxLength: number = MAX_MAILTO_URI_LENGTH
): MailtoBuildResult {
  const recipient = sanitizeSingleLineHeader(fields.recipient);
  const safeName = sanitizeSingleLineHeader(fields.name);
  const safeEmail = sanitizeSingleLineHeader(fields.email);
  const safeSubject = sanitizeSingleLineHeader(fields.subject);
  const normalizedMessage = fields.message.replace(/\r\n/g, '\n').trim();

  const body = `${normalizedMessage}\n\n— From: ${safeName} (${safeEmail})`;
  const uri = `mailto:${recipient}?subject=${encodeURIComponent(safeSubject)}&body=${encodeURIComponent(body)}`;

  if (uri.length > maxLength) {
    return {
      ok: false,
      reason: 'too_long',
      length: uri.length,
      maxLength,
    };
  }

  return { ok: true, uri, length: uri.length };
}

/**
 * Formats any non-empty draft as plain text for copying without validation
 * errors, length truncation, placeholders, or "undefined" values.
 * Returns an empty string when no visitor fields have content.
 */
export function buildPlainTextDraft(fields: ContactDraftFields): string {
  const recipient = sanitizeSingleLineHeader(fields.recipient);
  const safeName = sanitizeSingleLineHeader(fields.name);
  const safeEmail = sanitizeSingleLineHeader(fields.email);
  const safeSubject = sanitizeSingleLineHeader(fields.subject);
  const normalizedMessage = fields.message.replace(/\r\n/g, '\n').trim();

  if (!safeName && !safeEmail && !safeSubject && !normalizedMessage) {
    return '';
  }

  const lines: string[] = [`To: ${recipient}`];

  if (safeSubject) {
    lines.push(`Subject: ${safeSubject}`);
  }

  if (safeName && safeEmail) {
    lines.push(`From: ${safeName} (${safeEmail})`);
  } else if (safeName) {
    lines.push(`From: ${safeName}`);
  } else if (safeEmail) {
    lines.push(`From: ${safeEmail}`);
  }

  if (normalizedMessage) {
    lines.push('', normalizedMessage);
  }

  return lines.join('\n');
}

/**
 * Escapes text values for RFC 2426 / vCard 3.0 properties.
 */
export function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

export interface ContactVCardInfo {
  name: string;
  role: string;
  email: string;
  portfolioUrl: string;
  linkedin: string;
  github: string;
  location: string;
}

/**
 * Builds the canonical public vCard 3.0 payload shared by both the .vcf
 * download and the Contact QR code. Intentionally omits pseudo-employer ORG
 * values (unlike the separate decorative digital visiting card export).
 */
export function buildContactVCard(info: ContactVCardInfo): string {
  const nameParts = info.name.trim().split(/\s+/).filter(Boolean);
  const familyName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
  const givenName = nameParts.length > 1 ? nameParts.slice(0, -1).join(' ') : info.name.trim();

  const locationParts = info.location
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  const region = locationParts.length >= 2 ? locationParts[0] : info.location.trim();
  const country = locationParts.length >= 2 ? locationParts.slice(1).join(', ') : '';

  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCardValue(familyName)};${escapeVCardValue(givenName)};;;`,
    `FN:${escapeVCardValue(info.name.trim())}`,
    `TITLE:${escapeVCardValue(info.role.trim())}`,
    `EMAIL;TYPE=INTERNET,PREF:${sanitizeSingleLineHeader(info.email)}`,
    `URL:${sanitizeSingleLineHeader(info.portfolioUrl)}`,
    `URL;TYPE=LINKEDIN:${sanitizeSingleLineHeader(info.linkedin)}`,
    `URL;TYPE=GITHUB:${sanitizeSingleLineHeader(info.github)}`,
    `ADR;TYPE=WORK:;;;;${escapeVCardValue(region)};;${escapeVCardValue(country)}`,
    'END:VCARD',
  ].join('\r\n');
}

export type ClipboardCopyResult =
  | { ok: true }
  | { ok: false; reason: 'unavailable' | 'denied' };

/**
 * Safe Clipboard API wrapper that reports success only after writeText resolves.
 */
export async function copyTextToClipboard(text: string): Promise<ClipboardCopyResult> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof navigator.clipboard.writeText !== 'function'
  ) {
    return { ok: false, reason: 'unavailable' };
  }

  try {
    await navigator.clipboard.writeText(text);
    return { ok: true };
  } catch {
    return { ok: false, reason: 'denied' };
  }
}
