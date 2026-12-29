import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Linkedin, 
  Github, 
  MapPin, 
  Cpu, 
  ExternalLink, 
  Check, 
  Copy, 
  Sparkles, 
  Download, 
  FileText, 
  Image as ImageIcon, 
  Contact, 
  ChevronDown, 
  CheckCircle2, 
  QrCode as QrIcon, 
  Loader2, 
  Share2,
  ShieldCheck,
  CheckCircle,
  RotateCw
} from 'lucide-react';
import { soundFX } from '../utils/soundEffects';
import { trackVisitingCardExport } from '../utils/ga4';
import { useLazyImage } from '../hooks/useLazyImage';
import { useLayout } from '../context/LayoutContext';

interface DigitalVisitingCardProps {
  className?: string;
}

export const DigitalVisitingCard: React.FC<DigitalVisitingCardProps> = ({ className = '' }) => {
  const { cardShortcutEnabled } = useLayout();
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState<boolean>(false);
  const [exportingType, setExportingType] = useState<'pdf' | 'png' | 'vcf' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  // 3D Tilt & Moving White Glow Hover State
  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const frontFaceRef = useRef<HTMLDivElement | null>(null);
  const backFaceRef = useRef<HTMLDivElement | null>(null);
  const showPhotoButtonRef = useRef<HTMLButtonElement | null>(null);
  const downloadButtonRef = useRef<HTMLButtonElement | null>(null);
  const downloadMenuOpenRef = useRef<boolean>(downloadMenuOpen);
  const pendingFocusSideRef = useRef<'front' | 'back' | null>(null);
  const isFlippedRef = useRef<boolean>(isFlipped);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [normalizedPos, setNormalizedPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const frontAvatar = useLazyImage<HTMLDivElement>({
    rootMargin: '50px 0px',
    threshold: 0.01,
  });
  const backAvatar = useLazyImage<HTMLDivElement>({
    rootMargin: '50px 0px',
    threshold: 0.01,
    enabled: isFlipped,
  });

  useEffect(() => {
    isFlippedRef.current = isFlipped;
    const frontEl = frontFaceRef.current as (HTMLDivElement & { inert: boolean }) | null;
    const backEl = backFaceRef.current as (HTMLDivElement & { inert: boolean }) | null;
    if (frontEl) {
      frontEl.inert = isFlipped;
    }
    if (backEl) {
      backEl.inert = !isFlipped;
    }

    const pendingSide = pendingFocusSideRef.current;
    if (pendingSide) {
      pendingFocusSideRef.current = null;
      const raf = window.requestAnimationFrame(() => {
        if (pendingSide === 'back') {
          showPhotoButtonRef.current?.focus({ preventScroll: true });
        } else {
          frontFaceRef.current?.focus({ preventScroll: true });
        }
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [isFlipped]);

  // Respect user's reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const isMousePointer = (e: React.PointerEvent<HTMLDivElement>) => e.pointerType === 'mouse';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !isMousePointer(e)) return;
    const rect = cardContainerRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Normalized position (-1 to 1) from the center of the card
    const pointerX = (e.clientX - rect.left) / rect.width;
    const pointerY = (e.clientY - rect.top) / rect.height;

    const normX = Math.max(-1, Math.min(1, (pointerX - 0.5) * 2));
    const normY = Math.max(-1, Math.min(1, (pointerY - 0.5) * 2));

    // Dynamic, clearly visible 3D Tilt: rotateY max ±4.0deg, rotateX max ±3.2deg
    const tiltY = Number((normX * 4.0).toFixed(2));
    const tiltX = Number((-normY * 3.2).toFixed(2));

    setTilt({ x: tiltX, y: tiltY });
    setNormalizedPos({ x: normX, y: normY });
    if (!isHovered) setIsHovered(true);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !isMousePointer(e)) return;
    setIsHovered(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMousePointer(e)) {
      setIsHovered(false);
      setTilt({ x: 0, y: 0 });
      setNormalizedPos({ x: 0, y: 0 });
    }
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
    setNormalizedPos({ x: 0, y: 0 });
  };

  // Moving white glow pixel translations (opposite direction of mouse pointer, GPU accelerated)
  const glowShiftXFront = -normalizedPos.x * 70;
  const glowShiftYFront = -normalizedPos.y * 70;

  // On back face rotated 180deg around Y, local X is mirrored, so local X moves with + to be opposite in screen space
  const glowShiftXBack = normalizedPos.x * 110;
  const glowShiftYBack = -normalizedPos.y * 75;

  // Dynamically generate QR Code only when card flips or when exporting
  useEffect(() => {
    if (!isFlipped || qrCodeUrl) return;
    let isMounted = true;
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL('https://iam-mjyogananth.pages.dev', {
          width: 240,
          margin: 1,
          color: {
            dark: '#FFFFFF',
            light: '#0D111A'
          },
          errorCorrectionLevel: 'M'
        })
      )
      .then((url) => {
        if (isMounted) setQrCodeUrl(url);
      })
      .catch((err) => {
        console.error('Failed to generate visiting card QR code:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [isFlipped, qrCodeUrl]);

  // Shared Flip Toggle Handler: Toggles state in both directions
  const handleToggleFlip = (shouldMoveFocus = true) => {
    if (shouldMoveFocus) {
      pendingFocusSideRef.current = isFlippedRef.current ? 'front' : 'back';
    }
    setIsFlipped((prev) => !prev);
    setDownloadMenuOpen(false);
    try {
      soundFX?.playClick?.(650, 0.04);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    downloadMenuOpenRef.current = downloadMenuOpen;
  }, [downloadMenuOpen]);

  // Keyboard shortcut: Press 'f' or 'F' to toggle card flip (respects Preferences toggle, inputs, composition, and open dialogs)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!cardShortcutEnabled || e.isComposing) return;
      if (downloadMenuOpenRef.current) return;
      if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const activeEl = document.activeElement as HTMLElement | null;
        const activeTag = activeEl?.tagName?.toLowerCase();
        if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;
        if (activeEl?.isContentEditable) return;
        if (document.querySelector('[role="dialog"]')) return;
        const focusInsideCard = Boolean(
          activeEl && cardContainerRef.current?.contains(activeEl)
        );
        handleToggleFlip(focusInsideCard);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cardShortcutEnabled]);

  // Close download dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setDownloadMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && downloadMenuOpenRef.current) {
        event.stopPropagation();
        setDownloadMenuOpen(false);
        window.requestAnimationFrame(() => {
          downloadButtonRef.current?.focus({ preventScroll: true });
        });
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Show Toast Feedback
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 2800);
  };

  // Copy Email to Clipboard (stops card flip propagation)
  const handleCopyEmail = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText('mjyogananth@gmail.com');
      setCopiedEmail(true);
      showToast('Email copied: mjyogananth@gmail.com');
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
      showToast('Copy unavailable — mjyogananth@gmail.com');
    }
  };

  // Copy Portfolio Link to Clipboard (stops card flip propagation)
  const handleCopyPortfolioLink = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await navigator.clipboard.writeText('https://iam-mjyogananth.pages.dev');
      setCopiedLink(true);
      showToast('Portfolio link copied: https://iam-mjyogananth.pages.dev');
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
      showToast('Copy unavailable — iam-mjyogananth.pages.dev');
    }
  };

  // Share Link via Web Share API with clipboard fallback (stops card flip propagation)
  const handleShareLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareData = {
      title: 'Yogananth J — Digital Visiting Card',
      text: 'Connect with Yogananth J — AI Engineer & Full-Stack Developer',
      url: 'https://iam-mjyogananth.pages.dev'
    };

    if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        showToast('Shared successfully!');
        return;
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          handleCopyPortfolioLink(e);
        }
        return;
      }
    }
    handleCopyPortfolioLink(e);
  };

  // Export as RFC 6350 / vCard 3.0 (.vcf) (stops card flip propagation)
  const handleDownloadVCard = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      setExportingType('vcf');
      setDownloadMenuOpen(false);

      const vcardContent = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:J;Yogananth;;;',
        'FN:Yogananth J',
        'ORG:AI & Automation Engineering',
        'TITLE:AI Engineer · Full-Stack Developer · Automation Specialist',
        'EMAIL;TYPE=INTERNET,WORK,PREF:mjyogananth@gmail.com',
        'URL;TYPE=PORTFOLIO:https://iam-mjyogananth.pages.dev',
        'URL;TYPE=LINKEDIN:https://www.linkedin.com/in/yogananth-j-653400307/',
        'URL;TYPE=GITHUB:https://github.com/YogananthJ',
        'ADR;TYPE=WORK:;;Gobichettipalayam;Erode;Tamil Nadu;;India',
        'NOTE:B.Tech in Artificial Intelligence and Machine Learning | Specializing in AI Agent Workflows, Hybrid Vector RAG, and Modern Full-Stack Platforms.',
        'REV:2026-11-04T05:40:00Z',
        'END:VCARD'
      ].join('\r\n');

      const blob = new Blob([vcardContent], { type: 'text/vcard;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'YogananthJ.vcf');
      document.body.appendChild(link);
      link.click();

      // Revoke asynchronously so browser download stream initiates cleanly
      setTimeout(() => {
        if (link.parentNode) link.parentNode.removeChild(link);
        URL.revokeObjectURL(url);
      }, 2500);

      showToast('Saved vCard (YogananthJ.vcf)');
      trackVisitingCardExport('vcf');
      try {
        soundFX?.playChime?.();
      } catch {
        // ignore
      }
    } catch (err) {
      console.error('vCard export failed:', err);
      showToast('Failed to export contact file');
    } finally {
      setExportingType(null);
    }
  };

  // Dynamically generate card canvas on-demand (zero persistent fixed elements in DOM)
  const generateCardCanvas = async (): Promise<HTMLCanvasElement> => {
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    let qr = qrCodeUrl;
    if (!qr) {
      try {
        const { default: QRCode } = await import('qrcode');
        qr = await QRCode.toDataURL('https://iam-mjyogananth.pages.dev', {
          width: 240,
          margin: 1,
          color: { dark: '#FFFFFF', light: '#0D111A' },
          errorCorrectionLevel: 'M'
        });
        setQrCodeUrl(qr);
      } catch {
        qr = '';
      }
    }

    const wrapper = document.createElement('div');
    wrapper.style.position = 'fixed';
    wrapper.style.left = '-9999px';
    wrapper.style.top = '0';
    wrapper.style.width = '700px';
    wrapper.style.height = '400px';
    wrapper.style.pointerEvents = 'none';
    wrapper.style.zIndex = '-99999';

    let avatarSrc = '/assets/aistudio/avatar_portrait_640.png';
    if (typeof window !== 'undefined') {
      try {
        const loadedAvatar = await new Promise<string | null>((resolve) => {
          const preImg = new Image();
          preImg.crossOrigin = 'anonymous';
          preImg.onload = () => {
            try {
              const c = document.createElement('canvas');
              c.width = preImg.naturalWidth || preImg.width;
              c.height = preImg.naturalHeight || preImg.height;
              const cx = c.getContext('2d');
              if (cx) {
                cx.drawImage(preImg, 0, 0);
                resolve(c.toDataURL('image/png'));
                return;
              }
            } catch {
              // ignore
            }
            resolve(null);
          };
          preImg.onerror = () => resolve(null);
          preImg.src = '/assets/aistudio/avatar_portrait_640.png';
        });
        if (loadedAvatar) avatarSrc = loadedAvatar;
      } catch {
        // Fallback to direct path
      }
    }

    // 700x400 landscape template perfectly matching 3.5" x 2.0" business card ratio (1.75:1)
    // Spacious two-column layout: Left column (360px), Right column (272px) so text never clips or truncates
    wrapper.innerHTML = `
      <div style="width: 700px; height: 400px; box-sizing: border-box; padding: 24px; background-color: #0B0E17; color: #ffffff; display: flex; flex-direction: column; justify-content: space-between; border: 2.5px solid #F43F5E; border-radius: 10px; position: relative; overflow: hidden; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;">
        <div style="position: absolute; inset: 0; background-image: radial-gradient(#ffffff18 1px, transparent 1px); background-size: 14px 14px; pointer-events: none;"></div>
        <div style="position: absolute; top: -60px; right: -60px; width: 180px; height: 180px; background: rgba(225, 29, 72, 0.2); border-radius: 9999px; filter: blur(40px); pointer-events: none;"></div>
        <div style="position: absolute; bottom: -60px; left: -60px; width: 180px; height: 180px; background: rgba(236, 72, 153, 0.15); border-radius: 9999px; filter: blur(40px); pointer-events: none;"></div>

        <!-- Top Header Bar -->
        <div style="position: relative; z-index: 10; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.15); padding-bottom: 10px;">
          <div style="display: flex; align-items: center; gap: 8px; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.06em; color: #ffffff;">
            <span style="display: inline-block; width: 8px; height: 8px; border-radius: 9999px; background-color: #F43F5E;"></span>
            <span>DIGITAL VISITING CARD · 2026</span>
          </div>
          <div style="font-size: 11px; color: #FB7185; font-weight: bold; letter-spacing: 0.05em;">
            ID: YJ-AIML-882
          </div>
        </div>

        <!-- Main Body: Two Columns (Left: 360px identity; Right: 272px contact channels) -->
        <div style="position: relative; z-index: 10; display: flex; justify-content: space-between; flex: 1; align-items: center; padding: 12px 0;">
          <!-- Left Column (Identity & Education) -->
          <div style="width: 360px; display: flex; flex-direction: column; justify-content: center; gap: 12px;">
            <div style="display: flex; align-items: center; gap: 14px;">
              <div style="width: 88px; height: 88px; border-radius: 8px; border: 2.5px solid #F43F5E; background: #ffffff; padding: 3px; flex-shrink: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.5);">
                <img src="${avatarSrc}" crossOrigin="anonymous" alt="Yogananth J portrait illustration" style="width: 100%; height: 100%; object-fit: contain; object-position: bottom; display: block;" />
              </div>
              <div style="min-width: 0; flex: 1;">
                <div style="font-size: 24px; font-weight: 900; color: #ffffff; letter-spacing: -0.02em; line-height: 1.15; font-family: system-ui, -apple-system, sans-serif;">
                  Yogananth J
                </div>
                <div style="font-size: 11.5px; font-weight: bold; color: #FB7185; text-transform: uppercase; margin-top: 4px; letter-spacing: 0.03em;">
                  AI Engineer · Full-Stack Developer
                </div>
                <div style="font-size: 10px; color: rgba(255,255,255,0.9); margin-top: 6px; border-left: 2px solid #F43F5E; padding-left: 8px; line-height: 1.35;">
                  B.Tech in Artificial Intelligence and Machine Learning
                </div>
              </div>
            </div>

            <!-- Open to Opportunities Badge (Perfect Centered Flex Layout with Dot) -->
            <div style="display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 4px 12px; height: 26px; box-sizing: border-box; background: rgba(16, 185, 129, 0.12); border: 1.5px solid rgba(16, 185, 129, 0.35); border-radius: 4px; width: fit-content;">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 9999px; background-color: #34D399; flex-shrink: 0;"></span>
              <span style="font-size: 9px; font-weight: 700; color: #6EE7B7; text-transform: uppercase; letter-spacing: 0.05em; line-height: 1; display: inline-flex; align-items: center;">Open to Opportunities</span>
            </div>
          </div>

          <!-- Right Column (Contact Channels & Portfolio QR Code) -->
          <div style="width: 272px; display: flex; flex-direction: column; justify-content: center; gap: 7px; border-left: 1px solid rgba(255,255,255,0.18); padding-left: 18px; font-size: 10px; box-sizing: border-box;">
            <!-- Email -->
            <div style="color: rgba(255,255,255,0.95); display: flex; align-items: center; gap: 8px; white-space: nowrap; font-size: 10.5px;">
              <span style="color: #F43F5E; font-size: 12px; font-weight: bold; width: 14px; text-align: center;">✉</span>
              <span style="letter-spacing: 0.01em;">mjyogananth@gmail.com</span>
            </div>

            <!-- LinkedIn -->
            <div style="color: rgba(255,255,255,0.95); display: flex; align-items: center; gap: 8px; white-space: nowrap; font-size: 10.5px;">
              <span style="color: #38BDF8; font-size: 11px; font-weight: bold; width: 14px; text-align: center;">in</span>
              <span style="letter-spacing: 0.01em;">linkedin.com/in/yogananth-j</span>
            </div>

            <!-- GitHub -->
            <div style="color: rgba(255,255,255,0.95); display: flex; align-items: center; gap: 8px; white-space: nowrap; font-size: 10.5px;">
              <span style="color: #FFFFFF; font-size: 11px; font-weight: bold; width: 14px; text-align: center;">⌨</span>
              <span style="letter-spacing: 0.01em;">github.com/YogananthJ</span>
            </div>

            <!-- Location -->
            <div style="color: rgba(255,255,255,0.7); display: flex; align-items: center; gap: 8px; white-space: nowrap; font-size: 9.5px; margin-top: 1px;">
              <span style="color: #F43F5E; font-size: 11px; width: 14px; text-align: center;">📍</span>
              <span>Gobichettipalayam, Erode, TN</span>
            </div>

            <!-- QR Code Block -->
            <div style="display: flex; align-items: center; gap: 10px; margin-top: 6px; padding: 4px 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 4px; width: fit-content;">
              <div style="padding: 2.5px; background: #ffffff; border-radius: 3px; display: flex; align-items: center; justify-content: center;">
                ${qr ? `<img src="${qr}" crossOrigin="anonymous" alt="Portfolio QR Code" style="width: 38px; height: 38px; display: block;" />` : ''}
              </div>
              <div style="display: flex; flex-direction: column;">
                <span style="font-size: 8px; font-weight: bold; color: #ffffff; letter-spacing: 0.05em;">SCAN PORTFOLIO</span>
                <span style="font-size: 7.5px; color: #FB7185;">iam-mjyogananth.pages.dev</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom Footer Bar -->
        <div style="position: relative; z-index: 10; display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 10px; font-size: 9px; color: rgba(255,255,255,0.65);">
          <span>RFC 6350 COMPLIANT · AI &amp; AUTOMATION SPECIALIST</span>
          <span style="color: #FB7185; font-weight: bold;">iam-mjyogananth.pages.dev</span>
        </div>
      </div>
    `;

    document.body.appendChild(wrapper);

    // 1. Ensure all internal images (Avatar and QR) are completely loaded
    const images = Array.from(wrapper.querySelectorAll('img'));
    await Promise.all(
      images.map(
        (img) =>
          new Promise((resolve) => {
            if (img.complete && img.naturalWidth > 0) {
              resolve(true);
            } else {
              img.onload = () => resolve(true);
              img.onerror = () => resolve(false);
            }
          })
      )
    );

    // 2. Introduce a deliberate browser rendering flush delay (100ms) to ensure layout recalculation and font rendering complete
    await new Promise((resolve) => setTimeout(resolve, 100));

    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(wrapper.firstElementChild as HTMLElement, {
        scale: 2.5, // 1750 x 1000 pixels (crisp 300+ DPI razor-sharp output)
        backgroundColor: '#0B0E17',
        useCORS: true,
        allowTaint: true,
        logging: false,
        width: 700,
        height: 400,
      });
      return canvas;
    } finally {
      if (wrapper.parentNode) {
        wrapper.parentNode.removeChild(wrapper);
      }
    }
  };

  // Export as Standard Business Card PDF (3.5" × 2" format with embedded clickable links)
  const handleDownloadPDF = async () => {
    try {
      setExportingType('pdf');
      setDownloadMenuOpen(false);

      const [cardCanvas, jspdfModule] = await Promise.all([
        generateCardCanvas(),
        import('jspdf'),
      ]);

      const PDFConstructor =
        typeof jspdfModule.jsPDF === 'function'
          ? jspdfModule.jsPDF
          : (jspdfModule as { default?: typeof jspdfModule.jsPDF }).default || (jspdfModule as any);
      const pdf = new PDFConstructor({
        orientation: 'landscape',
        unit: 'in',
        format: [3.5, 2.0]
      });

      const imgData = cardCanvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, 3.5, 2.0, undefined, 'FAST');

      // Embedded PDF Hyperlinks (calibrated to the 3.5" × 2.0" card layout)
      pdf.link(0.12, 0.35, 1.80, 0.90, { url: 'https://iam-mjyogananth.pages.dev' });
      pdf.link(2.02, 0.38, 1.36, 0.18, { url: 'mailto:mjyogananth@gmail.com' });
      pdf.link(2.02, 0.58, 1.36, 0.18, { url: 'https://www.linkedin.com/in/yogananth-j-653400307/' });
      pdf.link(2.02, 0.78, 1.36, 0.18, { url: 'https://github.com/YogananthJ' });
      pdf.link(2.02, 1.10, 1.36, 0.45, { url: 'https://iam-mjyogananth.pages.dev' });
      pdf.link(2.10, 1.76, 1.28, 0.18, { url: 'https://iam-mjyogananth.pages.dev' });

      pdf.save('YogananthJ_Digital_VCard.pdf');
      showToast('Downloaded PDF (YogananthJ_Digital_VCard.pdf)');
      trackVisitingCardExport('pdf');
      try {
        soundFX?.playChime?.();
      } catch {
        // ignore
      }
    } catch (err) {
      console.error('PDF export failed:', err);
      showToast('Failed to export PDF');
    } finally {
      setExportingType(null);
    }
  };


  // Export as High-Resolution 300 DPI PNG
  const handleDownloadPNG = async () => {
    try {
      setExportingType('png');
      setDownloadMenuOpen(false);

      const canvas = await generateCardCanvas();

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'YogananthJ_Digital_VCard.png';
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (link.parentNode) link.parentNode.removeChild(link);
      }, 2000);

      showToast('Downloaded PNG (YogananthJ_Digital_VCard.png)');
      trackVisitingCardExport('png');
      try {
        soundFX?.playChime?.();
      } catch {
        // ignore
      }
    } catch (err) {
      console.error('PNG export failed:', err);
      showToast('Failed to export PNG');
    } finally {
      setExportingType(null);
    }
  };

  return (
    <div className={`flex flex-col items-center select-none w-full max-w-full sm:max-w-[540px] mx-auto lg:mr-0 ${className}`}>
      {/* ========================================================================= */}
      {/* UNIFIED PERSPECTIVE FLIP CARD CONTAINER WITH SUBTLE 3D TILT               */}
      {/* Smooth mouse-driven 3D tilt (max ±2.5° Y, ±2.0° X) with ease-out return   */}
      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* 1. PERSPECTIVE VIEWPORT (Establishes 3D perspective context for tilt)     */}
      {/* Captures all mouse movement across the full card envelope                  */}
      {/* ========================================================================= */}
      <div 
        ref={cardContainerRef}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerLeave}
        className="relative w-full max-w-full sm:max-w-[540px] h-[310px] sm:h-[325px] md:h-[335px]"
        style={{ 
          perspective: '1000px',
        }}
      >
        {/* ========================================================================= */}
        {/* 2. 3D TILT STAGE (Tilts smoothly in 3D perspective based on mouse cursor) */}
        {/* Uses transformStyle: preserve-3d so both front & back faces tilt in 3D    */}
        {/* pointer-events-none prevents stage wrapper from intercepting hit-tests    */}
        {/* ========================================================================= */}
        <div
          className="w-full h-full relative pointer-events-none"
          style={{
            transformStyle: 'preserve-3d',
            transform: isHovered && !prefersReducedMotion
              ? `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.018, 1.018, 1.018)`
              : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
            transition: prefersReducedMotion
              ? 'none'
              : isHovered
                ? 'transform 80ms ease-out'
                : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
            willChange: prefersReducedMotion ? 'auto' : 'transform',
          }}
        >
          {/* ========================================================================= */}
          {/* 3. FLIP STAGE (Flips 180° between Photo Cover and Rectangular V-Card)     */}
          {/* pointer-events-none ensures Flip Stage never swallows pointer hit-testing */}
          {/* ========================================================================= */}
          <div
            className={`w-full h-full relative pointer-events-none ${
              prefersReducedMotion ? 'transition-none duration-0' : 'transition-transform duration-700 ease-out'
            }`}
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
          {/* ===================================================================== */}
          {/* FRONT FACE: SQUARE PHOTO COVER (1:1 Clean White Photo Card)           */}
          {/* Entire surface is clickable -> Flips smoothly to the rectangular card */}
          {/* ===================================================================== */}
          <div
            ref={frontFaceRef}
            onClick={() => handleToggleFlip(true)}
            className={`absolute inset-0 w-full h-full flex items-center justify-center group/front ${
              isFlipped ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
            }`}
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(0deg) translateZ(1px)',
              pointerEvents: isFlipped ? 'none' : 'auto',
            }}
            title="Click photo to flip and reveal the digital visiting card"
            role="button"
            aria-pressed={isFlipped}
            aria-hidden={isFlipped}
            aria-label="Click to flip digital visiting card to view contact details"
            tabIndex={isFlipped ? -1 : 0}
            onKeyDown={(e) => {
              if (e.target !== e.currentTarget) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggleFlip(true);
              }
            }}
          >
            {/* Square 1:1 Photo Cover Card Frame */}
            <div className="relative w-[270px] h-[270px] sm:w-[305px] sm:h-[305px] md:w-[320px] md:h-[320px] aspect-square">
              {/* Overlapping Top-Right Badge: "AI & WEB DEV" (pops outside top/right border) */}
              <div className="absolute -top-3.5 -right-2.5 z-30 pointer-events-none">
                <span className="inline-block bg-[#E11D48] text-white font-mono font-black text-[10px] sm:text-[11px] px-3 py-1 border-2 border-black tracking-widest uppercase shadow-[2.5px_2.5px_0px_#000000]">
                  AI &amp; WEB DEV
                </span>
              </div>

              {/* The Main Collectible Card Box */}
              <div 
                className="w-full h-full rounded-[4px] border-[3.5px] border-black relative flex flex-col justify-between overflow-hidden"
                style={{
                  backgroundColor: '#F3EFE6',
                  backgroundImage: 'linear-gradient(to right, rgba(0, 0, 0, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.06) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                  boxShadow: isHovered && !prefersReducedMotion
                    ? `${8 - normalizedPos.x * 4}px ${8 - normalizedPos.y * 4}px 0px #000000, 0 20px 38px -8px rgba(0, 0, 0, 0.5)`
                    : '8px 8px 0px #000000, 0 10px 20px -5px rgba(0, 0, 0, 0.3)',
                  transition: prefersReducedMotion
                    ? 'none'
                    : isHovered
                      ? 'box-shadow 80ms ease-out'
                      : 'box-shadow 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* TOP LEFT: "CLICK TO FLIP" Badge */}
                <div className="absolute top-3 left-3 z-20 pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 bg-[#2B2B2B] text-white font-mono font-bold text-[9px] sm:text-[10px] px-2.5 py-1 border border-black/40 tracking-wider uppercase rounded-xs shadow-md">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>CLICK TO FLIP</span>
                  </span>
                </div>

                {/* CENTER: Lazy-Loaded Character Illustration with Layout-Stable CSS Placeholder */}
                <div
                  ref={frontAvatar.containerRef}
                  className="relative z-10 w-full flex-1 flex items-end justify-center px-4 pt-8 pb-5 overflow-hidden pointer-events-none"
                >
                  {!frontAvatar.hasError && (
                    <div
                      data-testid="avatar-placeholder-front"
                      aria-hidden="true"
                      className={`absolute inset-x-4 top-8 bottom-5 flex items-end justify-center pointer-events-none transition-opacity duration-200 ${
                        frontAvatar.isLoaded ? 'opacity-0' : 'opacity-100'
                      }`}
                    >
                      <div className="avatar-placeholder-shimmer w-[78%] h-[88%] rounded-t-[44%] rounded-b-sm border border-black/15 bg-black/[0.06] flex flex-col items-center justify-end pt-5">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-black/[0.1] mb-2" />
                        <div className="w-[78%] h-[42%] rounded-t-[48%] bg-black/[0.1]" />
                      </div>
                    </div>
                  )}

                  {frontAvatar.hasError ? (
                    <div
                      className="w-36 h-36 sm:w-40 sm:h-40 rounded-lg border-2 border-black bg-[#141418] text-white flex flex-col items-center justify-center mb-4 shadow-md font-display"
                      role="img"
                      aria-label="Yogananth J — AI Engineer and Full-Stack Developer"
                    >
                      <span className="text-4xl font-black tracking-tight text-rose-500">YJ</span>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-400 mt-1">AI Engineer</span>
                    </div>
                  ) : (
                    frontAvatar.shouldLoad && (
                      <picture className="relative z-10 w-full h-full flex items-end justify-center">
                        <source srcSet="/assets/aistudio/avatar_portrait_640.webp" type="image/webp" />
                        <img
                          ref={frontAvatar.imgRef}
                          src="/assets/aistudio/avatar_portrait_640.png"
                          alt="Yogananth J — AI Engineer and Full-Stack Developer portrait illustration"
                          width={320}
                          height={320}
                          loading="eager"
                          fetchPriority="high"
                          onLoad={frontAvatar.handleLoad}
                          onError={frontAvatar.handleError}
                          className={`w-full h-full object-contain object-bottom select-none group-hover/front:scale-104 motion-reduce:group-hover/front:scale-100 motion-reduce:transition-none transition-[opacity,transform] duration-200 ${
                            frontAvatar.isLoaded ? 'opacity-100' : 'opacity-0'
                          }`}
                          decoding="async"
                        />
                      </picture>
                    )
                  )}
                </div>

                {/* BOTTOM: "OPEN TO OPPORTUNITIES" White Banner */}
                <div className="absolute bottom-3 left-3.5 right-3.5 sm:left-5 sm:right-5 z-20 pointer-events-none">
                  <div className="w-full bg-white text-black font-mono font-black text-[10px] sm:text-[11.5px] py-1.5 px-3 border-2 border-black tracking-widest text-center uppercase shadow-[2.5px_2.5px_0px_#000000]">
                    OPEN TO OPPORTUNITIES
                  </div>
                </div>

                {/* ================================================================= */}
                {/* SOFT BLURRED WHITE GLOW OVERLAY ABOVE CARD CONTENT (FRONT COVER)  */}
                {/* Moves opposite to cursor, strictly clipped within card boundaries */}
                {/* ================================================================= */}
                <div 
                  className="absolute inset-0 rounded-[4px] overflow-hidden pointer-events-none z-30"
                  aria-hidden="true"
                >
                  <div
                    className="absolute top-1/2 left-1/2 w-[280px] h-[280px] -mt-[140px] -ml-[140px] rounded-full blur-[40px] pointer-events-none"
                    style={{
                      background: 'radial-gradient(circle, rgba(255, 255, 255, 0.30) 0%, rgba(255, 255, 255, 0.10) 40%, rgba(255, 255, 255, 0.02) 65%, transparent 75%)',
                      mixBlendMode: 'screen',
                      transform: `translate3d(${glowShiftXFront}px, ${glowShiftYFront}px, 0)`,
                      opacity: isHovered && !prefersReducedMotion ? 1 : 0,
                      transition: prefersReducedMotion
                        ? 'none'
                        : isHovered
                          ? 'transform 80ms ease-out, opacity 250ms ease-out'
                          : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1), opacity 350ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* BACK FACE: HORIZONTAL RECTANGULAR V-CARD (Landscape ~1.65:1 ratio)    */}
          {/* Entire V-card is clickable -> Flips smoothly back to the photo cover  */}
          {/* All interactive controls use e.stopPropagation() to remain clickable  */}
          {/* ===================================================================== */}
          <div
            ref={backFaceRef}
            onClick={() => handleToggleFlip(true)}
            className={`absolute inset-0 w-full h-full rounded-xl border-2 border-rose-500/85 bg-[#0B0E17] text-white p-3.5 sm:p-4 md:p-4.5 flex flex-col justify-between group/back ${
              !isFlipped ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
            }`}
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg) translateZ(1px)',
              pointerEvents: !isFlipped ? 'none' : 'auto',
              boxShadow: isHovered && !prefersReducedMotion
                ? `${8 - normalizedPos.x * 4}px ${8 - normalizedPos.y * 4}px 0px 0px var(--border-color), 0 20px 38px -8px rgba(0, 0, 0, 0.75)`
                : '8px 8px 0px 0px var(--border-color), 0 10px 20px -5px rgba(0, 0, 0, 0.45)',
              transition: prefersReducedMotion
                ? 'none'
                : isHovered
                  ? 'box-shadow 80ms ease-out'
                  : 'box-shadow 450ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            title="Click background to flip back to photo cover"
            aria-hidden={!isFlipped}
          >
            {/* Ambient Background & Grid Texture (clipped inside inner container) */}
            <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
              <div className="absolute inset-0 bg-[radial-gradient(#ffffff12_1px,transparent_1px)] [background-size:12px_12px]" />
              <div className="absolute -top-12 -right-12 w-36 h-36 bg-rose-600/20 rounded-full blur-2xl" />
              <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-pink-600/15 rounded-full blur-2xl" />
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 1. COMPACT HEADER: Status Ping + ID + IN-CARD CONTROLS              */}
            {/* Elevated z-50 stacking context ensures dropdown overlays body       */}
            {/* ------------------------------------------------------------------- */}
            <div className="relative z-50 flex items-center justify-between gap-1.5 border-b border-white/10 pb-2 mb-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="flex h-2 w-2 relative shrink-0">
                  <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
                <span className="font-mono text-[8.5px] sm:text-[10px] font-bold uppercase tracking-wider text-white flex items-center gap-1 sm:gap-1.5 whitespace-nowrap min-w-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span className="hidden min-[380px]:inline">DIGITAL VISITING CARD</span>
                  <span className="min-[380px]:hidden">V-CARD</span>
                </span>
                <span className="hidden sm:inline px-1.5 py-0.2 rounded-xs bg-white/5 border border-white/10 font-mono text-[8px] text-white/60">
                  ID: YJ-AIML-882
                </span>
              </div>

              {/* Header Action Controls */}
              <div className="flex items-center gap-1.5">
                {/* Visual Flip Indicator (also triggers flip on click) */}
                <button
                  ref={showPhotoButtonRef}
                  type="button"
                  tabIndex={!isFlipped ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleFlip(true);
                  }}
                  className="relative z-10 flex items-center gap-1 px-2 py-1 bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white border border-rose-500/40 rounded-xs font-mono text-[8.5px] sm:text-[9.5px] font-bold uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Click to flip back to photo cover [Shortcut: F]"
                >
                  <RotateCw className="w-3 h-3" aria-hidden="true" />
                  <span>SHOW PHOTO</span>
                </button>

                {/* Download Button + 100% OPAQUE SOLID FLOATING MENU (#111318) */}
                <div 
                  className="relative z-50" 
                  ref={dropdownRef}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    ref={downloadButtonRef}
                    type="button"
                    tabIndex={!isFlipped ? -1 : 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDownloadMenuOpen((prev) => !prev);
                    }}
                    disabled={exportingType !== null}
                    aria-expanded={downloadMenuOpen}
                    aria-haspopup="menu"
                    className="flex items-center gap-1 px-2 py-1 bg-[#181B24] hover:bg-rose-500/25 text-white/90 hover:text-white border border-white/20 hover:border-rose-500/60 rounded-xs font-mono text-[8.5px] sm:text-[9.5px] font-bold uppercase transition-all cursor-pointer"
                    title="Download Visiting Card (PDF, PNG, vCard)"
                    aria-label="Download visiting card options"
                  >
                    {exportingType ? (
                      <Loader2 className="w-3 h-3 animate-spin text-rose-400" />
                    ) : (
                      <Download className="w-3 h-3 text-rose-400" />
                    )}
                    <ChevronDown className={`w-2.5 h-2.5 text-white/70 transition-transform duration-200 ${downloadMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Fully Opaque Solid Floating Menu (#111318) with Pink Border & Maximum Layering */}
                  <AnimatePresence>
                    {downloadMenuOpen && (
                      <motion.div
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -4, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.15 }}
                        style={{ 
                          backgroundColor: '#111318', 
                          background: '#111318',
                          opacity: 1,
                          boxShadow: '0 22px 60px rgba(0, 0, 0, 0.98), 0 0 0 1px rgba(225, 29, 72, 0.35)',
                        }}
                        className="absolute right-0 top-full mt-2 w-76 sm:w-80 bg-[#111318] border-2 border-rose-500 text-white rounded-lg p-2.5 z-[100] flex flex-col gap-2 font-mono text-left"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Header bar */}
                        <div 
                          style={{ backgroundColor: '#15171F' }}
                          className="px-2.5 py-1.5 text-[9px] uppercase font-bold tracking-wider text-gray-200 border-b border-white/15 flex items-center justify-between bg-[#15171F] rounded-t-xs"
                        >
                          <span className="flex items-center gap-1.5 text-white font-mono">
                            <Download className="w-3.5 h-3.5 text-rose-400" />
                            <span>CHOOSE EXPORT FORMAT</span>
                          </span>
                          <span className="text-[7.5px] px-1.5 py-0.5 rounded-xs bg-rose-500/25 text-rose-300 font-bold border border-rose-500/40">READY</span>
                        </div>

                        {/* 1. PDF Export (Uniform 56px height, high-contrast text, solid opaque row) */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadPDF();
                          }}
                          style={{ backgroundColor: '#181B24' }}
                          className="h-[56px] min-h-[56px] w-full flex items-center gap-3 px-3 py-2 bg-[#181B24] hover:bg-[#1F2433] border border-white/15 hover:border-rose-500 rounded-md text-left transition-all cursor-pointer group"
                        >
                          <div className="p-2 rounded-md bg-rose-500/20 text-rose-400 group-hover:bg-rose-500 group-hover:text-white transition-colors shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-bold text-white group-hover:text-rose-300 flex items-center justify-between">
                              <span>Download PDF</span>
                              <span className="text-[8.5px] px-1.5 py-0.5 bg-rose-500/25 text-rose-300 border border-rose-500/40 rounded-xs font-mono font-bold">3.5" × 2"</span>
                            </div>
                            <div className="text-[10px] text-gray-200 group-hover:text-white leading-tight mt-0.5">
                              Print-ready card with clickable links
                            </div>
                          </div>
                        </button>

                        {/* 2. PNG Export (Uniform 56px height, high-contrast text, solid opaque row) */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadPNG();
                          }}
                          style={{ backgroundColor: '#181B24' }}
                          className="h-[56px] min-h-[56px] w-full flex items-center gap-3 px-3 py-2 bg-[#181B24] hover:bg-[#1F2433] border border-white/15 hover:border-sky-500 rounded-md text-left transition-all cursor-pointer group"
                        >
                          <div className="p-2 rounded-md bg-sky-500/20 text-sky-400 group-hover:bg-sky-500 group-hover:text-white transition-colors shrink-0">
                            <ImageIcon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-bold text-white group-hover:text-sky-300 flex items-center justify-between">
                              <span>Download PNG</span>
                              <span className="text-[8.5px] px-1.5 py-0.5 bg-sky-500/25 text-sky-300 border border-sky-500/40 rounded-xs font-mono font-bold">300 DPI</span>
                            </div>
                            <div className="text-[10px] text-gray-200 group-hover:text-white leading-tight mt-0.5">
                              Ultra clear high-resolution image
                            </div>
                          </div>
                        </button>

                        {/* 3. vCard Export (Uniform 56px height, high-contrast text, solid opaque row) */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownloadVCard(e);
                          }}
                          style={{ backgroundColor: '#181B24' }}
                          className="h-[56px] min-h-[56px] w-full flex items-center gap-3 px-3 py-2 bg-[#181B24] hover:bg-[#1F2433] border border-white/15 hover:border-emerald-500 rounded-md text-left transition-all cursor-pointer group"
                        >
                          <div className="p-2 rounded-md bg-emerald-500/20 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors shrink-0">
                            <Contact className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-bold text-white group-hover:text-emerald-300 flex items-center justify-between">
                              <span>Save vCard (.vcf)</span>
                              <span className="text-[8.5px] px-1.5 py-0.5 bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 rounded-xs font-mono font-bold">RFC 6350</span>
                            </div>
                            <div className="text-[10px] text-gray-200 group-hover:text-white leading-tight mt-0.5">
                              Import directly to phone contacts
                            </div>
                          </div>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Share Icon Button */}
                <button
                  type="button"
                  tabIndex={!isFlipped ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleShareLink(e);
                  }}
                  className="flex items-center gap-1 p-1.5 bg-[#181B24] hover:bg-white/20 text-white/90 hover:text-white border border-white/20 rounded-xs transition-colors cursor-pointer"
                  title="Share portfolio link via native share or clipboard"
                  aria-label="Share card"
                >
                  {copiedLink ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Share2 className="w-3 h-3 text-rose-400" />
                  )}
                </button>
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 2. MAIN HORIZONTAL LANDSCAPE BODY: TWO-COLUMN BALANCED LAYOUT        */}
            {/* ------------------------------------------------------------------- */}
            <div className="relative z-10 flex-1 grid grid-cols-12 gap-3 sm:gap-4 items-center py-0.5">
              {/* Left Column (Col 7): Identity, Avatar Thumbnail, Degree & Status */}
              <div className="col-span-7 flex flex-col justify-between gap-2">
                <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
                  {/* Clean Avatar Thumbnail (Lazy-Loaded via IntersectionObserver + CSS Placeholder) */}
                  <div
                    ref={backAvatar.containerRef}
                    className="relative w-11 h-11 sm:w-15 sm:h-15 rounded-md border-2 border-rose-500 bg-white p-0.5 shrink-0 overflow-hidden shadow-sm flex items-center justify-center"
                  >
                    {!backAvatar.hasError && (
                      <div
                        data-testid="avatar-placeholder-back"
                        aria-hidden="true"
                        className={`avatar-placeholder-shimmer absolute inset-0.5 rounded-xs bg-zinc-200 flex flex-col items-center justify-end pointer-events-none transition-opacity duration-200 ${
                          backAvatar.isLoaded ? 'opacity-0' : 'opacity-100'
                        }`}
                      >
                        <div className="w-4 h-4 rounded-full bg-zinc-300 mb-0.5" />
                        <div className="w-7 h-3.5 rounded-t-full bg-zinc-300" />
                      </div>
                    )}

                    {backAvatar.hasError ? (
                      <span className="font-display font-black text-base text-[#121216]" aria-hidden="true">
                        YJ
                      </span>
                    ) : (
                      backAvatar.shouldLoad && (
                        <picture className="relative z-10 w-full h-full flex items-end justify-center">
                          <source srcSet="/assets/aistudio/avatar_portrait_640.webp" type="image/webp" />
                          <img
                            ref={backAvatar.imgRef}
                            src="/assets/aistudio/avatar_portrait_640.png"
                            alt=""
                            aria-hidden="true"
                            width={60}
                            height={60}
                            loading="lazy"
                            decoding="async"
                            onLoad={backAvatar.handleLoad}
                            onError={backAvatar.handleError}
                            className={`w-full h-full object-contain object-bottom pointer-events-none transition-opacity duration-200 ${
                              backAvatar.isLoaded ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                        </picture>
                      )
                    )}
                  </div>

                  <div className="min-w-0 w-full sm:flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
                      <h2 className="font-display text-[15px] sm:text-lg md:text-xl font-black text-white tracking-tight leading-tight whitespace-nowrap sm:truncate">
                        Yogananth J
                      </h2>
                      <span title="AI Application Developer">
                        <CheckCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      </span>
                    </div>
                    <div className="flex items-start sm:items-center gap-1 font-mono text-[8px] sm:text-[9.5px] font-bold text-rose-400 uppercase tracking-tight leading-tight mt-0.5">
                      <Cpu className="w-3 h-3 text-rose-500 shrink-0 mt-[1px] sm:mt-0" />
                      <span className="sm:truncate">AI Engineer · Full-Stack Developer</span>
                    </div>
                  </div>
                </div>

                {/* Degree / Qualification */}
                <div className="font-mono text-[8px] sm:text-[9px] text-white/80 leading-snug border-l-2 border-rose-500/70 pl-2 py-0.5 bg-white/[0.02]">
                  <span className="text-white/45 block text-[6.5px] sm:text-[7px] uppercase font-bold tracking-wider">Qualification</span>
                  B.Tech in Artificial Intelligence and Machine Learning
                </div>

                {/* Open to Opportunities Status */}
                <div className="flex items-center">
                    <div className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-xs text-[7.5px] sm:text-[8.5px] font-mono leading-none tracking-wider text-emerald-300 font-bold uppercase">
                      <span className="relative flex h-1.5 w-1.5 shrink-0">
                        <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"></span>
                      </span>
                      <span className="inline-block pt-[0.5px]">Open to Opportunities</span>
                    </div>
                  </div>
                </div>

                {/* Right Column (Col 5): Direct Channels + QR Code */}
                <div className="col-span-5 flex flex-col justify-between gap-1.5 border-l border-white/10 pl-3">
                  {/* Contact Links (each stops flip propagation) */}
                  <div className="flex flex-col gap-1 font-mono text-[8px] sm:text-[8.5px]">
                    {/* Email with 1-click copy */}
                    <button
                      type="button"
                      tabIndex={!isFlipped ? -1 : 0}
                      onClick={handleCopyEmail}
                      className="w-full text-left flex items-center justify-between px-2 py-1 bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/40 rounded-xs transition-colors cursor-pointer group/link"
                      title="Click to copy email address"
                      aria-label={copiedEmail ? 'Email copied to clipboard' : 'Copy email address mjyogananth@gmail.com'}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Mail className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                        <span className="truncate text-white/90 group-hover/link:text-white">mjyogananth@gmail.com</span>
                      </div>
                      {copiedEmail ? (
                        <Check className="w-2.5 h-2.5 text-emerald-400 shrink-0 ml-1" />
                      ) : (
                        <Copy className="w-2 h-2 text-white/40 group-hover/link:text-rose-400 shrink-0 ml-1" />
                      )}
                    </button>

                  {/* LinkedIn */}
                  <a
                    href="https://www.linkedin.com/in/yogananth-j-653400307/"
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={!isFlipped ? -1 : 0}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center justify-between px-2 py-0.5 bg-white/5 hover:bg-sky-500/15 border border-white/10 hover:border-sky-500/40 rounded-xs transition-colors cursor-pointer group/link"
                    title="Visit LinkedIn Profile"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Linkedin className="w-2.5 h-2.5 text-sky-400 shrink-0" />
                      <span className="truncate text-white/90 group-hover/link:text-white">linkedin.com/in/yogananth-j</span>
                    </div>
                    <ExternalLink className="w-2 h-2 text-white/40 group-hover/link:text-sky-400 shrink-0 ml-1" />
                  </a>

                  {/* GitHub */}
                  <a
                    href="https://github.com/YogananthJ"
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={!isFlipped ? -1 : 0}
                    onClick={(e) => e.stopPropagation()}
                    className="flex items-center justify-between px-2 py-0.5 bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/30 rounded-xs transition-colors cursor-pointer group/link"
                    title="Visit GitHub Repositories"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Github className="w-2.5 h-2.5 text-white shrink-0" />
                      <span className="truncate text-white/90 group-hover/link:text-white">github.com/YogananthJ</span>
                    </div>
                    <ExternalLink className="w-2 h-2 text-white/40 group-hover/link:text-white shrink-0 ml-1" />
                  </a>

                  {/* Location */}
                  <div className="flex items-center gap-1 px-2 py-0.5 text-white/60 text-[7.5px] sm:text-[8px]">
                    <MapPin className="w-2.5 h-2.5 text-rose-500 shrink-0" />
                    <span className="truncate">Gobichettipalayam, Erode, TN, IN</span>
                  </div>
                </div>

                {/* Portfolio QR Code + Quick vCard Download */}
                <div className="flex flex-col min-[360px]:flex-row items-center justify-between gap-1.5 bg-black/40 border border-white/10 rounded-xs p-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className="p-0.5 bg-white rounded-xs shrink-0 shadow-xs">
                      {qrCodeUrl ? (
                        <img 
                          src={qrCodeUrl} 
                          alt="QR code linking to iam-mjyogananth.pages.dev"
                          width={36}
                          height={36}
                          loading="lazy"
                          decoding="async"
                          className="w-8 h-8 sm:w-9 sm:h-9"
                        />
                      ) : (
                        <div className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center bg-gray-100 text-black">
                          <QrIcon className="w-4 h-4 animate-pulse motion-reduce:animate-none" />
                        </div>
                      )}
                    </div>
                    <div className="hidden min-[360px]:flex flex-col text-left min-w-0">
                      <span className="font-mono text-[6.5px] sm:text-[7px] uppercase tracking-wider text-white/90 font-bold truncate">
                        SCAN PORTFOLIO
                      </span>
                      <span className="font-mono text-[6px] sm:text-[6.5px] text-rose-400 truncate">
                        iam-mjyogananth.pages.dev
                      </span>
                    </div>
                  </div>

                  {/* Quick Save vCard button */}
                  <button
                    type="button"
                    tabIndex={!isFlipped ? -1 : 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadVCard(e);
                    }}
                    className="flex items-center gap-0.5 px-1.5 py-1 bg-rose-500/20 hover:bg-rose-500 border border-rose-500/40 text-rose-300 hover:text-white font-mono text-[6.5px] sm:text-[7px] uppercase font-bold rounded-xs transition-colors cursor-pointer shrink-0"
                    title="Save RFC 6350 contact file (.vcf)"
                  >
                    <Contact className="w-2.5 h-2.5" />
                    <span>SAVE VCARD</span>
                  </button>
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 3. FOOTER BAR INSIDE BACK CARD                                      */}
            {/* ------------------------------------------------------------------- */}
            <div className="relative z-10 flex items-center justify-between gap-2 border-t border-white/10 pt-1.5 font-mono text-[7px] sm:text-[7.5px] text-white/50">
              <span className="truncate hidden min-[380px]:inline">RFC 6350 COMPLIANT · CLICK ANYWHERE TO FLIP</span>
              <span className="truncate min-[380px]:hidden">CLICK TO FLIP</span>
              <a
                href="https://iam-mjyogananth.pages.dev"
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={!isFlipped ? -1 : 0}
                onClick={(e) => e.stopPropagation()}
                className="text-rose-400 hover:text-rose-300 font-bold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0"
              >
                iam-mjyogananth.pages.dev
              </a>
            </div>

            {/* ================================================================= */}
            {/* SOFT BLURRED WHITE GLOW OVERLAY ABOVE CARD CONTENT (V-CARD)       */}
            {/* Moves opposite to cursor, strictly clipped within card boundaries */}
            {/* ================================================================= */}
            <div 
              className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none z-30"
              aria-hidden="true"
            >
              <div
                className="absolute top-1/2 left-1/2 w-[340px] h-[340px] -mt-[170px] -ml-[170px] rounded-full blur-[45px] pointer-events-none"
                style={{
                  background: 'radial-gradient(circle, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.08) 35%, rgba(255, 255, 255, 0.02) 60%, transparent 75%)',
                  mixBlendMode: 'screen',
                  transform: `translate3d(${glowShiftXBack}px, ${glowShiftYBack}px, 0)`,
                  opacity: isHovered && !prefersReducedMotion ? 1 : 0,
                  transition: prefersReducedMotion
                    ? 'none'
                    : isHovered
                      ? 'transform 80ms ease-out, opacity 250ms ease-out'
                      : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1), opacity 350ms ease-out',
                  willChange: prefersReducedMotion ? 'auto' : 'transform, opacity',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Floating Action Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.15 }}
            className="fixed bottom-6 right-6 z-50 bg-[#0B0E17] text-white border-2 border-rose-500 px-4 py-2.5 rounded-xs shadow-2xl flex items-center gap-2.5 font-mono text-xs"
          >
            <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
