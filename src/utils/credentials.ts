import { CertificationItem } from '../types/portfolio';

export const ISSUER_LINK_CLARIFICATION = "Issuer links open the organization's website.";

export function getCredentialClassificationLabel(kind: CertificationItem['kind']): string {
  return kind === 'certification' ? 'Certification' : 'Course completion';
}

export function getCredentialEvidenceLabel(kind: CertificationItem['kind']): string {
  return kind === 'certification' ? 'Owner-reported' : 'Certificate of Completion';
}

export function formatCredentialCountSummary(items: readonly CertificationItem[]): string {
  const courseCount = items.filter((item) => item.kind === 'course').length;
  const certCount = items.filter((item) => item.kind === 'certification').length;

  const parts: string[] = [];
  if (courseCount > 0) {
    parts.push(`${courseCount} ${courseCount === 1 ? 'course' : 'courses'}`);
  }
  if (certCount > 0) {
    parts.push(`${certCount} ${certCount === 1 ? 'certification' : 'certifications'}`);
  }

  return parts.join(' · ');
}

export function getSafeCredentialIssuerUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function getCredentialIssuerLinkAriaLabel(item: Pick<CertificationItem, 'title' | 'issuer' | 'credentialUrlLabel'>): string {
  const label = item.credentialUrlLabel || 'Visit issuer';
  return `${label}: ${item.issuer} website for ${item.title} (opens in a new tab)`;
}
