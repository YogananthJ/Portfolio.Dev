import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin, type ResolvedConfig} from 'vite';

const INTERNAL_PUBLIC_PATTERNS: Array<{ category: string; regex: RegExp }> = [
  { category: 'gemini-step-instructions', regex: /^assets\/aistudio\/Gemini-Step-.*\.md$/i },
  { category: 'developer-playbook', regex: /^assets\/aistudio\/Portfolio-Playbook_.*\.md$/i },
  { category: 'pasted-conversation', regex: /^assets\/aistudio\/Paste_[^/]+$/i },
  { category: 'internal-qa-report', regex: /^assets\/aistudio\/Yogananth_J_Portfolio_QA_Report_.*\.pdf$/i },
  { category: 'scratch-screenshot', regex: /^assets\/aistudio\/Screenshot_\d{4}-\d{2}-\d{2}_.*\.png$/i },
];

function classifyInternalPublicPath(relPosix: string): string | null {
  for (const rule of INTERNAL_PUBLIC_PATTERNS) {
    if (rule.regex.test(relPosix)) return rule.category;
  }
  return null;
}

function publicReleaseHygienePlugin(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'public-release-hygiene',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    closeBundle() {
      const publicDir = config.publicDir;
      if (!publicDir || !fs.existsSync(publicDir)) return;
      const outDir = path.resolve(config.root, config.build.outDir);
      let copied = 0;
      const excludedByCategory = new Map<string, number>();

      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const srcPath = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(srcPath);
            continue;
          }
          const relPosix = path.relative(publicDir, srcPath).split(path.sep).join('/');
          const category = classifyInternalPublicPath(relPosix);
          if (category) {
            excludedByCategory.set(category, (excludedByCategory.get(category) ?? 0) + 1);
            continue;
          }
          const destPath = path.join(outDir, relPosix);
          fs.mkdirSync(path.dirname(destPath), { recursive: true });
          fs.copyFileSync(srcPath, destPath);
          copied++;
        }
      };

      walk(publicDir);
      const excludedTotal = [...excludedByCategory.values()].reduce((a, b) => a + b, 0);
      const breakdown = [...excludedByCategory.entries()]
        .map(([k, v]) => `${k}=${v}`)
        .join(', ');
      console.log(
        `[release-hygiene] copied ${copied} public files, excluded ${excludedTotal} internal files (${breakdown || 'none'}).`
      );
      if (excludedTotal > 0) {
        console.warn(
          `[release-hygiene] WARNING: ${excludedTotal} internal attachment(s) remain in public/ (originals preserved, excluded from ${config.build.outDir}).`
        );
      }
    },
  };
}

export default defineConfig(({ command }) => {
  return {
    plugins: [react(), tailwindcss(), publicReleaseHygienePlugin()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
      dedupe: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    },
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'framer-motion',
        'lucide-react',
        'gsap',
        'gsap/ScrollTrigger',
        'd3',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore/lite',
        'qrcode',
        'html2canvas',
        'jspdf',
      ],
    },
    build: {
      copyPublicDir: command !== 'build',
      rolldownOptions: {
        output: {
          chunkFileNames(chunkInfo) {
            const safeName = chunkInfo.name
              .replace(/ServerErrorPage/g, 'Status500Page')
              .replace(/ErrorHubModal/g, 'StatusHubModal')
              .replace(/error/gi, 'status');
            return `assets/${safeName}-[hash].js`;
          },
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/react-dom/') || id.includes('/react/') || id.includes('/scheduler/')) {
              return 'vendor-react';
            }
            if (id.includes('/framer-motion/')) {
              return 'vendor-motion';
            }
            if (id.includes('/gsap/')) {
              return 'vendor-gsap';
            }
            if (id.includes('/firebase/') || id.includes('/@firebase/')) {
              return 'vendor-firebase';
            }
            if (id.includes('/d3') || id.includes('/d3-')) {
              return 'vendor-d3';
            }
            if (id.includes('/lucide-react/')) {
              return 'vendor-icons';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
