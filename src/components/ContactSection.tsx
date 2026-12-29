import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';
import {
  Send,
  Github,
  Linkedin,
  Copy,
  Check,
  ArrowUpRight,
  FileText,
  QrCode,
  Download,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';
import {
  CONTACT_TEMPLATES,
  ContactTemplateId,
  MAX_MAILTO_URI_LENGTH,
  getContactTemplateById,
  getMatchingTemplateId,
  isSubjectMessageSafeToReplace,
  isValidEmailAddress,
  buildContactMailto,
  buildPlainTextDraft,
  buildContactVCard,
  copyTextToClipboard,
} from '../utils/contactDraft';

interface ContactSectionProps {
  onOpenResume?: () => void;
}

type ContactFieldErrors = {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
};

type CopyEmailStatus =
  | { state: 'idle' }
  | { state: 'copied' }
  | { state: 'error'; message: string };

type DraftNotice =
  | { kind: 'idle' }
  | { kind: 'handoff'; message: string }
  | { kind: 'copied'; message: string }
  | { kind: 'empty'; message: string }
  | { kind: 'copy_error'; message: string }
  | { kind: 'too_long'; message: string };

type QrStatus = 'idle' | 'loading' | 'ready' | 'error';

const PORTFOLIO_URL = 'https://iam-mjyogananth.pages.dev';

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenResume }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [pendingTemplateId, setPendingTemplateId] = useState<ContactTemplateId | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [invalidSummary, setInvalidSummary] = useState<string | null>(null);

  const [copyEmailStatus, setCopyEmailStatus] = useState<CopyEmailStatus>({ state: 'idle' });
  const [draftNotice, setDraftNotice] = useState<DraftNotice>({ kind: 'idle' });
  const [manualCopyText, setManualCopyText] = useState<string | null>(null);

  const [vcardNotice, setVcardNotice] = useState<string>('');
  const [qrExpanded, setQrExpanded] = useState(false);
  const [qrStatus, setQrStatus] = useState<QrStatus>('idle');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrDownloadNotice, setQrDownloadNotice] = useState<string>('');

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const subjectInputRef = useRef<HTMLInputElement | null>(null);
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null);
  const templateButtonRefs = useRef<Record<ContactTemplateId, HTMLButtonElement | null>>({
    hiring: null,
    collaboration: null,
    networking: null,
  });
  const initiatingTemplateRef = useRef<ContactTemplateId | null>(null);
  const manualCopyTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const copyEmailSeqRef = useRef(0);
  const copyDraftSeqRef = useRef(0);
  const copyEmailTimerRef = useRef<number | null>(null);
  const copyDraftTimerRef = useRef<number | null>(null);
  const vcardTimerRef = useRef<number | null>(null);
  const qrTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const activeTemplateId = useMemo(
    () => getMatchingTemplateId(subject, message),
    [subject, message]
  );

  const pendingTemplate = useMemo(
    () => getContactTemplateById(pendingTemplateId),
    [pendingTemplateId]
  );

  const vcardPayload = useMemo(
    () =>
      buildContactVCard({
        name: PERSONAL_INFO.name,
        role: PERSONAL_INFO.role,
        email: PERSONAL_INFO.email,
        portfolioUrl: PORTFOLIO_URL,
        linkedin: PERSONAL_INFO.linkedin,
        github: PERSONAL_INFO.github,
        location: PERSONAL_INFO.location,
      }),
    []
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyEmailTimerRef.current !== null) window.clearTimeout(copyEmailTimerRef.current);
      if (copyDraftTimerRef.current !== null) window.clearTimeout(copyDraftTimerRef.current);
      if (vcardTimerRef.current !== null) window.clearTimeout(vcardTimerRef.current);
      if (qrTimerRef.current !== null) window.clearTimeout(qrTimerRef.current);
    };
  }, []);

  // Generate QR lazily when the native disclosure is opened for the first time
  useEffect(() => {
    if (!qrExpanded || qrDataUrl) return;

    let cancelled = false;
    setQrStatus('loading');

    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(vcardPayload, {
          width: 320,
          margin: 4,
          color: {
            dark: '#121212',
            light: '#FFFFFF',
          },
          errorCorrectionLevel: 'M',
        })
      )
      .then((url) => {
        if (cancelled || !mountedRef.current) return;
        if (typeof url === 'string' && url.startsWith('data:image/')) {
          setQrDataUrl(url);
          setQrStatus('ready');
        } else {
          setQrStatus('error');
        }
      })
      .catch(() => {
        if (cancelled || !mountedRef.current) return;
        setQrStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [qrExpanded, qrDataUrl, vcardPayload]);

  const clearFieldError = useCallback((field: keyof ContactFieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setInvalidSummary(null);
  }, []);

  const applyTemplateNow = useCallback((templateId: ContactTemplateId) => {
    const tmpl = getContactTemplateById(templateId);
    if (!tmpl) return;
    setSubject(tmpl.subject);
    setMessage(tmpl.message);
    setPendingTemplateId(null);
    initiatingTemplateRef.current = null;
    setFieldErrors((prev) => {
      if (!prev.subject && !prev.message) return prev;
      const next = { ...prev };
      delete next.subject;
      delete next.message;
      return next;
    });
    setInvalidSummary(null);
    setDraftNotice((prev) => (prev.kind === 'too_long' || prev.kind === 'empty' ? { kind: 'idle' } : prev));
  }, []);

  const handleTemplateClick = (templateId: ContactTemplateId) => {
    const target = getContactTemplateById(templateId);
    if (!target) return;

    // Selecting the current unchanged starter is a harmless no-op
    if (activeTemplateId === templateId) {
      setPendingTemplateId(null);
      return;
    }

    if (isSubjectMessageSafeToReplace(subject, message)) {
      applyTemplateNow(templateId);
      return;
    }

    // Subject or message contains visitor edits — require inline confirmation
    initiatingTemplateRef.current = templateId;
    setPendingTemplateId(templateId);
  };

  const handleCancelPendingTemplate = useCallback(() => {
    const restoreId = initiatingTemplateRef.current ?? pendingTemplateId;
    setPendingTemplateId(null);
    initiatingTemplateRef.current = null;
    if (restoreId) {
      window.requestAnimationFrame(() => {
        templateButtonRefs.current[restoreId]?.focus();
      });
    }
  }, [pendingTemplateId]);

  const handleConfirmPendingTemplate = () => {
    if (!pendingTemplateId) return;
    const chosenId = pendingTemplateId;
    applyTemplateNow(chosenId);
    window.requestAnimationFrame(() => {
      messageInputRef.current?.focus();
    });
  };

  const handleConfirmationKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      handleCancelPendingTemplate();
    }
  };

  const handleCopyEmail = async () => {
    const seq = ++copyEmailSeqRef.current;
    if (copyEmailTimerRef.current !== null) {
      window.clearTimeout(copyEmailTimerRef.current);
      copyEmailTimerRef.current = null;
    }

    const result = await copyTextToClipboard(PERSONAL_INFO.email);
    if (!mountedRef.current || seq !== copyEmailSeqRef.current) return;

    if (result.ok) {
      setCopyEmailStatus({ state: 'copied' });
      copyEmailTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current || seq !== copyEmailSeqRef.current) return;
        setCopyEmailStatus({ state: 'idle' });
      }, 3000);
      return;
    }

    setCopyEmailStatus({
      state: 'error',
      message:
        result.reason === 'unavailable'
          ? 'Automatic copy isn’t available here. Select the email address above and press Ctrl+C or Cmd+C.'
          : 'Couldn’t copy automatically. Select the email address above and press Ctrl+C or Cmd+C.',
    });
  };

  const handleCopyDraft = async () => {
    const seq = ++copyDraftSeqRef.current;
    if (copyDraftTimerRef.current !== null) {
      window.clearTimeout(copyDraftTimerRef.current);
      copyDraftTimerRef.current = null;
    }

    const plainText = buildPlainTextDraft({
      recipient: PERSONAL_INFO.email,
      name,
      email,
      subject,
      message,
    });

    if (!plainText) {
      setManualCopyText(null);
      setDraftNotice({
        kind: 'empty',
        message: 'Add a subject, message, or sender details before copying a draft.',
      });
      return;
    }

    const result = await copyTextToClipboard(plainText);
    if (!mountedRef.current || seq !== copyDraftSeqRef.current) return;

    if (result.ok) {
      setManualCopyText(null);
      setDraftNotice({
        kind: 'copied',
        message: 'Draft copied to clipboard.',
      });
      copyDraftTimerRef.current = window.setTimeout(() => {
        if (!mountedRef.current || seq !== copyDraftSeqRef.current) return;
        setDraftNotice((prev) => (prev.kind === 'copied' ? { kind: 'idle' } : prev));
      }, 3500);
      return;
    }

    setManualCopyText(plainText);
    setDraftNotice({
      kind: 'copy_error',
      message:
        result.reason === 'unavailable'
          ? 'Automatic copy isn’t available here. Select the draft below and press Ctrl+C or Cmd+C.'
          : 'Couldn’t copy automatically. Select the draft below and press Ctrl+C or Cmd+C.',
    });
    window.requestAnimationFrame(() => {
      manualCopyTextareaRef.current?.focus();
      manualCopyTextareaRef.current?.select();
    });
  };

  const handleDownloadVCard = () => {
    try {
      const blob = new Blob([vcardPayload], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Yogananth_J.vcf';
      document.body.appendChild(link);
      link.click();
      window.setTimeout(() => {
        if (link.parentNode) link.parentNode.removeChild(link);
        URL.revokeObjectURL(url);
      }, 1500);

      setVcardNotice('Download started (Yogananth_J.vcf).');
      if (vcardTimerRef.current !== null) window.clearTimeout(vcardTimerRef.current);
      vcardTimerRef.current = window.setTimeout(() => {
        if (mountedRef.current) setVcardNotice('');
      }, 3500);
    } catch {
      setVcardNotice('Could not start .vcf download in this browser.');
    }
  };

  const handleDownloadQrPng = () => {
    if (qrStatus !== 'ready' || !qrDataUrl) return;
    try {
      const link = document.createElement('a');
      link.href = qrDataUrl;
      link.download = 'Yogananth_J_Contact_QR.png';
      document.body.appendChild(link);
      link.click();
      window.setTimeout(() => {
        if (link.parentNode) link.parentNode.removeChild(link);
      }, 500);

      setQrDownloadNotice('Download started (Yogananth_J_Contact_QR.png).');
      if (qrTimerRef.current !== null) window.clearTimeout(qrTimerRef.current);
      qrTimerRef.current = window.setTimeout(() => {
        if (mountedRef.current) setQrDownloadNotice('');
      }, 3500);
    } catch {
      setQrDownloadNotice('Could not start QR image download in this browser.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    const nextFieldErrors: ContactFieldErrors = {};
    if (!trimmedName) {
      nextFieldErrors.name = 'Enter your name.';
    }
    if (!trimmedEmail) {
      nextFieldErrors.email = 'Enter your reply email address.';
    } else if (!isValidEmailAddress(trimmedEmail)) {
      nextFieldErrors.email = 'Enter a valid email address, such as name@example.com.';
    }
    if (!trimmedSubject) {
      nextFieldErrors.subject = 'Enter a subject line.';
    }
    if (!trimmedMessage) {
      nextFieldErrors.message = 'Write a brief message.';
    }

    const errorKeys = Object.keys(nextFieldErrors) as Array<keyof ContactFieldErrors>;
    if (errorKeys.length > 0) {
      setFieldErrors(nextFieldErrors);
      setInvalidSummary(
        errorKeys.length === 1
          ? null
          : `Please fix the ${errorKeys.length} highlighted fields below.`
      );
      setDraftNotice({ kind: 'idle' });

      if (nextFieldErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextFieldErrors.email) {
        emailInputRef.current?.focus();
      } else if (nextFieldErrors.subject) {
        subjectInputRef.current?.focus();
      } else if (nextFieldErrors.message) {
        messageInputRef.current?.focus();
      }
      return;
    }

    setFieldErrors({});
    setInvalidSummary(null);

    const mailtoResult = buildContactMailto(
      {
        recipient: PERSONAL_INFO.email,
        name: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message,
      },
      MAX_MAILTO_URI_LENGTH
    );

    if (!mailtoResult.ok) {
      const plainText = buildPlainTextDraft({
        recipient: PERSONAL_INFO.email,
        name: trimmedName,
        email: trimmedEmail,
        subject: trimmedSubject,
        message,
      });
      setManualCopyText(plainText);
      setDraftNotice({
        kind: 'too_long',
        message: `This draft is too long for a reliable email-app link (${mailtoResult.length} encoded characters; this app limits handoff links to ${mailtoResult.maxLength} characters as a precaution). Your full text is preserved — use Copy draft instead.`,
      });
      return;
    }

    setManualCopyText(null);

    // Trigger a single mailto: handoff via a temporary anchor click so browsers
    // honor the user gesture without mutating page state or history.
    const handoffLink = document.createElement('a');
    handoffLink.href = mailtoResult.uri;
    handoffLink.style.display = 'none';
    document.body.appendChild(handoffLink);
    handoffLink.click();
    window.setTimeout(() => {
      if (handoffLink.parentNode) handoffLink.parentNode.removeChild(handoffLink);
    }, 0);

    setDraftNotice({
      kind: 'handoff',
      message:
        'Your email app was asked to open this draft. If your email app didn’t open, copy the draft and paste it into your inbox’s compose window.',
    });
  };

  return (
    <section
      aria-labelledby="contact-heading"
      className="contact-dark-surface py-16 sm:py-24 pb-24 sm:pb-24 bg-[#121212] text-[#F5F2EB] border-b-2 border-[#121212] relative paper-grid-dark"
    >
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-white/15 mb-10 sm:mb-12">
          <div>
            <div className="text-xs font-mono font-bold tracking-widest text-[var(--contact-accent-text)] uppercase mb-2">
              05 — Contact
            </div>
            <h2
              id="contact-heading"
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white scroll-mt-24"
            >
              Let’s work together
            </h2>
          </div>
          <p className="max-w-lg text-sm sm:text-base text-white/80 leading-relaxed">
            I’m open to full-time roles and collaborations in AI applications, prompt engineering and full-stack development.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] gap-8 xl:gap-12 items-start">
          {/* Left Column (42%): Direct Contact & Compact Save Contact */}
          <div className="space-y-6 min-w-0">
            <div className="border-t-2 border-[var(--contact-accent-border)] pt-6 space-y-6">
              {/* Primary Email Address & Copy Control */}
              <div className="space-y-3">
                <div className="text-xs font-mono font-bold uppercase tracking-wider text-white/70">
                  Direct email
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <a
                    href={`mailto:${PERSONAL_INFO.email}`}
                    className="font-mono text-lg sm:text-xl font-bold text-white hover:text-[var(--contact-accent-text)] underline underline-offset-4 decoration-white/30 hover:decoration-[var(--contact-accent-text)] break-all select-text transition-colors"
                  >
                    {PERSONAL_INFO.email}
                  </a>
                  <button
                    onClick={handleCopyEmail}
                    type="button"
                    className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[144px] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white border border-white/25 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copyEmailStatus.state === 'copied' ? (
                      <>
                        <Check className="w-4 h-4 text-[var(--contact-accent-text)]" aria-hidden="true" />
                        <span>Email copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy email</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Reserved status region to avoid layout jumps */}
                <div
                  role="status"
                  aria-live="polite"
                  className="min-h-[1.25rem] text-xs font-mono leading-snug"
                >
                  {copyEmailStatus.state === 'copied' && (
                    <span className="text-[var(--contact-accent-text)]">
                      {PERSONAL_INFO.email} copied to clipboard.
                    </span>
                  )}
                  {copyEmailStatus.state === 'error' && (
                    <span className="text-rose-200 flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{copyEmailStatus.message}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs font-mono text-white/75">
                  {PERSONAL_INFO.availability} · {PERSONAL_INFO.location}
                </p>
              </div>

              {/* Primary Direct Actions */}
              <div className="space-y-2.5 pt-2 border-t border-white/10">
                {onOpenResume && (
                  <button
                    onClick={onOpenResume}
                    type="button"
                    className="w-full min-h-[48px] flex items-center justify-between gap-3 px-4 py-3 bg-[var(--contact-accent-soft)] hover:bg-white/15 border border-[var(--contact-accent-border)] text-white transition-colors cursor-pointer text-left"
                  >
                    <span className="flex items-center gap-3">
                      <FileText
                        className="w-4 h-4 shrink-0 text-[var(--contact-accent-text)]"
                        aria-hidden="true"
                      />
                      <span className="font-mono text-sm font-bold">View resume</span>
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 shrink-0 text-[var(--contact-accent-text)]"
                      aria-hidden="true"
                    />
                  </button>
                )}

                <a
                  href={PERSONAL_INFO.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile (opens in a new tab)"
                  className="w-full min-h-[48px] flex items-center justify-between gap-3 px-4 py-3 bg-[#1A1A1C] hover:bg-white/10 border border-white/15 text-white transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Linkedin className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
                    <span className="font-mono text-sm font-bold">LinkedIn</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs font-mono text-white/65">
                    <span>New tab</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </span>
                </a>

                <a
                  href={PERSONAL_INFO.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub repositories (opens in a new tab)"
                  className="w-full min-h-[48px] flex items-center justify-between gap-3 px-4 py-3 bg-[#1A1A1C] hover:bg-white/10 border border-white/15 text-white transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Github className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
                    <span className="font-mono text-sm font-bold">GitHub</span>
                  </span>
                  <span className="flex items-center gap-1 text-xs font-mono text-white/65">
                    <span>New tab</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </span>
                </a>
              </div>

              {/* Compact Save Contact Group */}
              <div className="pt-5 border-t border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                      Save contact
                    </div>
                    <p className="text-xs text-white/70 mt-0.5">
                      Public details only — vCard 3.0 file.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadVCard}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Save contact (.vcf)</span>
                  </button>
                </div>

                {vcardNotice && (
                  <p role="status" aria-live="polite" className="text-xs font-mono text-[var(--contact-accent-text)]">
                    {vcardNotice}
                  </p>
                )}

                <details
                  className="bg-[#1A1A1C] border border-white/15"
                  open={qrExpanded}
                  onToggle={(e) => setQrExpanded(e.currentTarget.open)}
                >
                  <summary className="min-h-[44px] px-4 py-3 flex items-center justify-between gap-2 font-mono text-xs font-bold uppercase tracking-wider text-white cursor-pointer select-none list-none hover:bg-white/5 transition-colors">
                    <span className="flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-[var(--contact-accent-text)]" aria-hidden="true" />
                      <span>Show contact QR</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-white/70 transition-transform motion-reduce:transition-none ${
                        qrExpanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </summary>

                  <div className="px-4 pb-4 pt-3 border-t border-white/10 space-y-4">
                    <p className="text-xs text-white/75 leading-relaxed">
                      This QR code contains the same public contact details listed above (name, role, email, portfolio URL, LinkedIn, GitHub, and location). You can reach out without scanning.
                    </p>

                    <div className="flex flex-col sm:flex-row items-start gap-4">
                      {qrStatus === 'ready' && qrDataUrl ? (
                        <div className="p-2.5 bg-white border-2 border-white shrink-0">
                          <img
                            src={qrDataUrl}
                            alt={`QR code containing ${PERSONAL_INFO.name}’s public contact details including email, portfolio, LinkedIn, GitHub, and location`}
                            width={160}
                            height={160}
                            className="w-36 h-36 sm:w-40 sm:h-40 block"
                          />
                        </div>
                      ) : qrStatus === 'error' ? (
                        <div
                          role="alert"
                          className="p-3 bg-rose-500/10 border border-rose-400/40 text-xs font-mono text-rose-200 leading-relaxed"
                        >
                          QR preview could not be generated in this browser. Use Save contact (.vcf) or the email address above instead.
                        </div>
                      ) : (
                        <div className="w-36 h-36 sm:w-40 sm:h-40 bg-white/10 border border-white/20 flex items-center justify-center text-xs font-mono text-white/75 text-center p-3 shrink-0">
                          Preparing QR code…
                        </div>
                      )}

                      {qrStatus === 'ready' && (
                        <div className="space-y-2.5">
                          <button
                            type="button"
                            onClick={handleDownloadQrPng}
                            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4" aria-hidden="true" />
                            <span>Download QR</span>
                          </button>
                          {qrDownloadNotice && (
                            <p
                              role="status"
                              aria-live="polite"
                              className="text-xs font-mono text-[var(--contact-accent-text)]"
                            >
                              {qrDownloadNotice}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>

          {/* Right Column (58%): Draft an Email Composer */}
          <div className="min-w-0 bg-[#1C1C1E] border-2 border-white/25 p-5 sm:p-8 shadow-[6px_6px_0px_0px_var(--contact-accent-solid)]">
            <div className="mb-6 space-y-2">
              <h3 className="font-display text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                Draft an email
              </h3>
              <p className="text-sm text-white/80">
                Review and send the draft in your email app.
              </p>
              <p className="text-xs font-mono text-white/70">
                All fields marked{' '}
                <span className="text-[var(--contact-accent-text)] font-bold" aria-hidden="true">
                  *
                </span>{' '}
                are required.
              </p>

              {/* Starter templates */}
              <div className="pt-2">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-white/65 mb-2">
                  Optional starter
                </div>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Email draft starters">
                  {CONTACT_TEMPLATES.map((tmpl) => {
                    const isActive = activeTemplateId === tmpl.id;
                    return (
                      <button
                        key={tmpl.id}
                        ref={(el) => {
                          templateButtonRefs.current[tmpl.id] = el;
                        }}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleTemplateClick(tmpl.id)}
                        className={`min-h-[44px] px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[var(--contact-accent-soft)] border-[var(--contact-accent-border)] text-[var(--contact-accent-text)]'
                            : 'bg-[#121212] hover:bg-white/10 border-white/25 text-white/90 hover:text-white'
                        }`}
                      >
                        {tmpl.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Inline replace confirmation protecting visitor edits */}
              {pendingTemplate && (
                <div
                  role="region"
                  aria-label="Confirm replacing draft"
                  onKeyDown={handleConfirmationKeyDown}
                  className="mt-3 p-4 bg-[#121212] border-2 border-[var(--contact-accent-border)] space-y-3"
                >
                  <p className="text-xs font-mono text-white leading-relaxed">
                    Replace your current subject and message with the “{pendingTemplate.label}” starter? Your name and email stay as entered.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmPendingTemplate}
                      className="min-h-[44px] px-4 py-2 bg-[var(--contact-accent-solid)] hover:bg-[var(--contact-accent-solid-hover)] text-white text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Replace draft
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelPendingTemplate}
                      className="min-h-[44px] px-4 py-2 bg-white/10 hover:bg-white/20 text-white border border-white/25 text-xs font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Keep my draft
                    </button>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4 font-mono">
              {invalidSummary && (
                <div
                  role="alert"
                  className="p-3 bg-rose-500/15 border border-rose-400/50 text-rose-200 font-bold text-xs"
                >
                  {invalidSummary}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs text-white/85 uppercase font-bold mb-1.5"
                  >
                    Your name{' '}
                    <span className="text-[var(--contact-accent-text)]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearFieldError('name');
                    }}
                    placeholder="Maya Chen"
                    className={`w-full min-h-[44px] px-3 py-2.5 bg-[#121212] border text-base sm:text-sm text-white placeholder:text-white/40 scroll-mt-28 ${
                      fieldErrors.name ? 'border-rose-400' : 'border-white/25'
                    }`}
                  />
                  {fieldErrors.name && (
                    <p id="contact-name-error" className="mt-1.5 text-xs text-rose-200 leading-snug">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs text-white/85 uppercase font-bold mb-1.5"
                  >
                    Reply email{' '}
                    <span className="text-[var(--contact-accent-text)]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    ref={emailInputRef}
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    required
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    placeholder="maya@company.com"
                    className={`w-full min-h-[44px] px-3 py-2.5 bg-[#121212] border text-base sm:text-sm text-white placeholder:text-white/40 scroll-mt-28 break-all ${
                      fieldErrors.email ? 'border-rose-400' : 'border-white/25'
                    }`}
                  />
                  {fieldErrors.email && (
                    <p id="contact-email-error" className="mt-1.5 text-xs text-rose-200 leading-snug">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs text-white/85 uppercase font-bold mb-1.5"
                >
                  Subject{' '}
                  <span className="text-[var(--contact-accent-text)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  ref={subjectInputRef}
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  aria-invalid={Boolean(fieldErrors.subject)}
                  aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    clearFieldError('subject');
                    setDraftNotice((prev) => (prev.kind === 'too_long' ? { kind: 'idle' } : prev));
                  }}
                  placeholder="Role or topic"
                  className={`w-full min-h-[44px] px-3 py-2.5 bg-[#121212] border text-base sm:text-sm text-white placeholder:text-white/40 scroll-mt-28 ${
                    fieldErrors.subject ? 'border-rose-400' : 'border-white/25'
                  }`}
                />
                {fieldErrors.subject && (
                  <p id="contact-subject-error" className="mt-1.5 text-xs text-rose-200 leading-snug">
                    {fieldErrors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs text-white/85 uppercase font-bold mb-1.5"
                >
                  Message{' '}
                  <span className="text-[var(--contact-accent-text)]" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  ref={messageInputRef}
                  id="contact-message"
                  name="message"
                  required
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearFieldError('message');
                    setDraftNotice((prev) => (prev.kind === 'too_long' ? { kind: 'idle' } : prev));
                  }}
                  placeholder="Share details about the role, project, or question."
                  className={`w-full p-3 bg-[#121212] border text-base sm:text-sm text-white placeholder:text-white/40 leading-relaxed resize-y break-words scroll-mt-28 ${
                    fieldErrors.message ? 'border-rose-400' : 'border-white/25'
                  }`}
                />
                {fieldErrors.message && (
                  <p id="contact-message-error" className="mt-1.5 text-xs text-rose-200 leading-snug">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white bg-[var(--contact-accent-solid)] hover:bg-[var(--contact-accent-solid-hover)] transition-[background-color,box-shadow,translate,transform] duration-[95ms] ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[2px_2px_0px_0px_#ffffff] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none motion-reduce:transition-none motion-reduce:active:translate-x-0 motion-reduce:active:translate-y-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Open email app</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyDraft}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white bg-white/10 hover:bg-white/20 border border-white/25 transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy draft</span>
                </button>
              </div>

              {/* Reserved polite status area for handoff, copy, empty, or length feedback */}
              <div
                role="status"
                aria-live="polite"
                className="min-h-[3.25rem] pt-1 text-xs leading-relaxed"
              >
                {draftNotice.kind === 'handoff' && (
                  <p className="text-white/85 border-l-2 border-[var(--contact-accent-border)] pl-3">
                    {draftNotice.message}
                  </p>
                )}
                {draftNotice.kind === 'copied' && (
                  <p className="text-[var(--contact-accent-text)] font-bold">
                    {draftNotice.message}
                  </p>
                )}
                {draftNotice.kind === 'empty' && (
                  <p className="text-white/80">{draftNotice.message}</p>
                )}
                {draftNotice.kind === 'copy_error' && (
                  <p className="text-rose-200 flex items-start gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{draftNotice.message}</span>
                  </p>
                )}
                {draftNotice.kind === 'too_long' && (
                  <p className="text-rose-200 flex items-start gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{draftNotice.message}</span>
                  </p>
                )}
              </div>

              {/* Read-only selectable fallback when clipboard fails or draft exceeds handoff budget */}
              {manualCopyText !== null && (
                <div className="p-4 bg-[#121212] border border-white/25 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="contact-manual-copy"
                      className="text-xs font-bold uppercase tracking-wider text-white"
                    >
                      Manual copy draft
                    </label>
                    <button
                      type="button"
                      onClick={() => setManualCopyText(null)}
                      className="min-h-[44px] px-3 py-1 text-xs text-white/80 hover:text-white border border-white/20 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      Hide copy box
                    </button>
                  </div>
                  <textarea
                    ref={manualCopyTextareaRef}
                    id="contact-manual-copy"
                    readOnly
                    rows={6}
                    value={manualCopyText}
                    onFocus={(e) => e.currentTarget.select()}
                    className="w-full p-3 bg-[#1A1A1C] border border-white/20 text-base sm:text-xs text-white leading-relaxed resize-y break-words"
                  />
                </div>
              )}

              <p className="text-xs text-white/65 pt-1 border-t border-white/10">
                Drafts stay in this tab only and are never saved or sent by this site.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
