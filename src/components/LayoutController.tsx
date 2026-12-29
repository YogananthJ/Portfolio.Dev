import React, { useState } from 'react';
import { useLayout } from '../context/LayoutContext';
import {
  Columns2,
  LayoutGrid,
  List,
  Grid3X3,
  Sliders,
  PanelLeftClose,
  PanelLeft,
  Layers,
  ChevronDown,
  Sun,
  Moon,
  Laptop,
  Palette,
  ShieldAlert,
  Volume2,
  VolumeX,
  Keyboard,
} from 'lucide-react';
import { AccentTheme } from '../types/layout';
import { soundFX } from '../utils/soundEffects';
import { ExpandableIconButton } from './common/ExpandableIconButton';

export const ACCENT_OPTIONS: { id: AccentTheme; label: string; bg: string }[] = [
  { id: 'signal-red', label: 'Signal Red', bg: '#E11D48' },
  { id: 'electric-blue', label: 'Electric Blue', bg: '#2563EB' },
  { id: 'forest-green', label: 'Forest Green', bg: '#059669' },
  { id: 'violet', label: 'Violet', bg: '#7C3AED' },
];

export interface PreferencesPanelContentProps {
  /** Include Workspace (Standard vs Split-Screen + Directory toggle) inline. Set false in mobile drawer where Group 02 owns developer tools. */
  includeWorkspaceControls?: boolean;
  /** Called before opening an external modal or drawer (Error Lab, Directory Sidebar, Split View) so panels do not collide. */
  onRequestClose?: () => void;
}

export const PreferencesPanelContent: React.FC<PreferencesPanelContentProps> = ({
  includeWorkspaceControls = true,
  onRequestClose,
}) => {
  const {
    layoutMode,
    setLayoutMode,
    viewMode,
    setViewMode,
    density,
    setDensity,
    sidebarOpen,
    toggleSidebar,
    splitRatio,
    setSplitRatio,
    appearance,
    setAppearance,
    accentTheme,
    setAccentTheme,
    soundEnabled,
    toggleSound,
    cardShortcutEnabled,
    toggleCardShortcut,
  } = useLayout();

  return (
    <div className="font-mono text-xs space-y-4">
      {/* A. APPEARANCE */}
      <div className="space-y-2.5">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)]">
              Appearance
            </span>
            <span className="text-[10px] font-bold uppercase text-[var(--accent-text)]">
              {appearance}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'System', icon: Laptop },
            ].map((item) => {
              const Icon = item.icon;
              const isSelected = appearance === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    soundFX.playClick();
                    setAppearance(item.id as 'light' | 'dark' | 'system');
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  className={`min-h-[34px] py-1.5 px-2 text-center border font-bold uppercase transition-colors motion-reduce:transition-none flex items-center justify-center gap-1 text-[11px] cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                      : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--text-main)]'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accent Palette */}
        <div>
          <div className="text-[var(--text-muted)] text-[10px] uppercase tracking-wider mb-1.5 font-bold flex items-center gap-1">
            <Palette className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
            <span>Accent Palette</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {ACCENT_OPTIONS.map((item) => {
              const isSelected = accentTheme === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    soundFX.playClick();
                    setAccentTheme(item.id);
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  className={`min-h-[32px] flex items-center gap-2 p-1.5 border text-[11px] font-mono text-left transition-colors motion-reduce:transition-none cursor-pointer ${
                    isSelected
                      ? 'border-[var(--text-main)] bg-[var(--bg-card)] ring-1 ring-[var(--accent)] font-bold text-[var(--text-main)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--text-main)] hover:text-[var(--text-main)]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-black/20"
                    style={{ backgroundColor: item.bg }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* B. SOUND FX */}
      <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
        <div>
          <span className="block text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)]">
            Sound FX
          </span>
          <span className="text-[11px] text-[var(--text-main)]">
            {soundEnabled ? 'Procedural audio active' : 'Audio muted'}
          </span>
        </div>
        <button
          onClick={toggleSound}
          type="button"
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Sound On — mute sound effects' : 'Muted — enable sound effects'}
          className={`min-h-[34px] px-3 py-1.5 border font-bold uppercase text-[11px] flex items-center gap-1.5 transition-colors motion-reduce:transition-none cursor-pointer ${
            soundEnabled
              ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
              : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)]'
          }`}
        >
          {soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
        </button>
      </div>

      {/* B2. CARD FLIP SHORTCUT (WCAG 2.1.4) */}
      <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between gap-2">
        <div>
          <span className="block text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)]">
            Card Flip Shortcut (F)
          </span>
          <span className="text-[11px] text-[var(--text-main)]">
            {cardShortcutEnabled ? 'Press F outside dialogs/inputs' : 'Keyboard shortcut disabled'}
          </span>
        </div>
        <button
          onClick={() => {
            soundFX.playClick();
            toggleCardShortcut();
          }}
          type="button"
          aria-pressed={cardShortcutEnabled}
          aria-label={cardShortcutEnabled ? 'Shortcut On — disable F key card flip shortcut' : 'Shortcut Off — enable F key card flip shortcut'}
          className={`min-h-[34px] px-3 py-1.5 border font-bold uppercase text-[11px] flex items-center gap-1.5 transition-colors motion-reduce:transition-none cursor-pointer shrink-0 ${
            cardShortcutEnabled
              ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
              : 'bg-[var(--bg-card)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--accent)]'
          }`}
        >
          <Keyboard className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{cardShortcutEnabled ? 'Shortcut On' : 'Shortcut Off'}</span>
        </button>
      </div>

      {/* C. WORKSPACE (Optional for desktop disclosure; mobile Drawer Group 02 exposes Workspace directly) */}
      {includeWorkspaceControls && (
        <div className="pt-3 border-t border-[var(--border-color)] space-y-2.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[var(--text-muted)] text-[10px] uppercase tracking-wider font-bold">
                Workspace
              </span>
              <span className="text-[10px] font-bold uppercase text-[var(--accent-text)]">
                {layoutMode === 'split' ? 'Split Workbench' : 'Standard'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => {
                  soundFX.playClick();
                  setLayoutMode('standard');
                }}
                type="button"
                aria-pressed={layoutMode === 'standard'}
                className={`min-h-[34px] py-1.5 px-2 text-center border font-bold uppercase transition-colors motion-reduce:transition-none flex items-center justify-center gap-1.5 text-[11px] cursor-pointer ${
                  layoutMode === 'standard'
                    ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--text-main)]'
                }`}
              >
                <Layers className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Editorial</span>
              </button>
              <button
                onClick={() => {
                  soundFX.playClick();
                  setLayoutMode('split');
                }}
                type="button"
                aria-pressed={layoutMode === 'split'}
                className={`min-h-[34px] py-1.5 px-2 text-center border font-bold uppercase transition-colors motion-reduce:transition-none flex items-center justify-center gap-1.5 text-[11px] cursor-pointer ${
                  layoutMode === 'split'
                    ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--text-main)]'
                }`}
              >
                <Columns2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Split View</span>
              </button>
            </div>
          </div>

          {layoutMode === 'split' && (
            <div>
              <span className="block text-[var(--text-muted)] text-[10px] uppercase tracking-wider mb-1.5 font-bold">
                Split Screen Ratio
              </span>
              <div className="grid grid-cols-3 gap-1 text-center">
                {[
                  { ratio: 40, label: '40 / 60' },
                  { ratio: 50, label: '50 / 50' },
                  { ratio: 60, label: '60 / 40' },
                ].map((item) => (
                  <button
                    key={item.ratio}
                    onClick={() => {
                      soundFX.playClick();
                      setSplitRatio(item.ratio);
                    }}
                    type="button"
                    aria-pressed={splitRatio === item.ratio}
                    className={`min-h-[30px] py-1 border text-[11px] font-bold cursor-pointer transition-colors motion-reduce:transition-none ${
                      splitRatio === item.ratio
                        ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                        : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:border-[var(--text-main)] hover:text-[var(--text-main)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* D. LAYOUT OPTIONS */}
      <div className="pt-3 border-t border-[var(--border-color)] space-y-2.5">
        <div>
          <span className="block text-[var(--text-muted)] text-[10px] uppercase tracking-wider mb-1.5 font-bold">
            Layout Options · Project View
          </span>
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'grid', label: 'Grid', icon: LayoutGrid },
              { id: 'list', label: 'List', icon: List },
              { id: 'bento', label: 'Bento', icon: Grid3X3 },
            ].map((view) => {
              const Icon = view.icon;
              const isSelected = viewMode === view.id;
              return (
                <button
                  key={view.id}
                  onClick={() => {
                    soundFX.playClick();
                    setViewMode(view.id as 'grid' | 'list' | 'bento');
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  className={`min-h-[32px] py-1.5 border font-bold uppercase transition-colors motion-reduce:transition-none flex items-center justify-center gap-1 text-[11px] cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                      : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--text-main)]'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{view.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-[var(--text-muted)] text-[10px] uppercase tracking-wider mb-1.5 font-bold">
            Spacing Density
          </span>
          <div className="grid grid-cols-3 gap-1">
            {(['compact', 'comfortable', 'spacious'] as const).map((d) => (
              <button
                key={d}
                onClick={() => {
                  soundFX.playClick();
                  setDensity(d);
                }}
                type="button"
                aria-pressed={density === d}
                className={`min-h-[30px] py-1 border text-[11px] font-bold capitalize cursor-pointer transition-colors motion-reduce:transition-none ${
                  density === d
                    ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--border-color)] hover:border-[var(--text-main)] hover:text-[var(--text-main)]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* E. ADDITIONAL WORKSPACE TOOLS */}
      <div className="pt-3 border-t border-[var(--border-color)] space-y-2">
        {includeWorkspaceControls && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[var(--text-muted)] text-[11px]">Project Directory</span>
            <button
              onClick={() => {
                soundFX.playClick();
                onRequestClose?.();
                toggleSidebar();
              }}
              type="button"
              aria-pressed={sidebarOpen}
              className="min-h-[32px] flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-bold border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent)] text-[var(--text-main)] cursor-pointer transition-colors motion-reduce:transition-none"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-3 h-3 shrink-0" aria-hidden="true" />
              ) : (
                <PanelLeft className="w-3 h-3 shrink-0" aria-hidden="true" />
              )}
              <span>{sidebarOpen ? 'Hide' : 'Show'}</span>
            </button>
          </div>
        )}

        <button
          onClick={() => {
            soundFX.playClick();
            onRequestClose?.();
            window.dispatchEvent(new CustomEvent('open-error-hub'));
          }}
          type="button"
          className="w-full min-h-[34px] flex items-center justify-center gap-1.5 py-1.5 px-2 text-[11px] font-bold border border-rose-700/40 dark:border-rose-400/40 text-rose-800 dark:text-rose-200 bg-rose-500/10 hover:bg-rose-700 hover:text-white transition-colors motion-reduce:transition-none cursor-pointer"
        >
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Error System Lab</span>
        </button>
      </div>
    </div>
  );
};

export const LayoutController: React.FC = () => {
  const { layoutMode, setLayoutMode } = useLayout();
  const [expanded, setExpanded] = useState<boolean>(false);

  return (
    <aside
      aria-label="Layout & Workspace Controls"
      className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end max-w-[calc(100vw-1.5rem)] pointer-events-auto"
    >
      {expanded && (
        <div className="mb-2 p-4 bg-[var(--bg-surface)] text-[var(--text-main)] border-2 border-[var(--border-color)] shadow-[4px_4px_0px_0px_var(--border-color)] w-72 sm:w-80 max-w-[calc(100vw-2rem)] font-mono text-xs">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2 mb-3">
            <span className="font-bold flex items-center gap-1.5 text-[var(--text-main)] uppercase tracking-wide">
              <Sliders className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
              Workspace Controls
            </span>
            <span className="text-[10px] text-[var(--text-muted)] font-mono">Layout Studio</span>
          </div>
          <PreferencesPanelContent onRequestClose={() => setExpanded(false)} />
        </div>
      )}

      <div className="flex items-center gap-2">
        <ExpandableIconButton
          variant="floating"
          onClick={() => setLayoutMode(layoutMode === 'split' ? 'standard' : 'split')}
          aria-pressed={layoutMode === 'split'}
          aria-label={
            layoutMode === 'split'
              ? 'Exit Split-Screen Workspace Mode'
              : 'Toggle Split-Screen Workspace Mode'
          }
          title="Toggle Split-Screen Workspace Mode"
          className={`inline-flex text-xs font-mono font-bold uppercase border-2 shadow-md cursor-pointer ${
            layoutMode === 'split'
              ? 'bg-[var(--accent-solid)] text-white border-[var(--accent-solid)]'
              : 'bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--bg-surface)] hover:border-[var(--accent)] border-[var(--border-color)]'
          }`}
          icon={
            <Columns2
              className={`w-3.5 h-3.5 shrink-0 ${
                layoutMode === 'split' ? 'text-white' : 'text-[var(--accent)]'
              }`}
            />
          }
          label={<span>{layoutMode === 'split' ? 'Exit Split View' : 'Split-Screen'}</span>}
        />

        <ExpandableIconButton
          variant="floating"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-label="Toggle Layout Options Panel"
          title="Layout Options"
          className={`inline-flex text-xs font-mono font-bold uppercase border-2 shadow-md cursor-pointer ${
            expanded
              ? 'bg-[var(--bg-surface)] border-[var(--accent)] ring-1 ring-[var(--accent)] text-[var(--accent-text)]'
              : 'bg-[var(--bg-surface)] text-[var(--text-main)] hover:border-[var(--accent)] border-[var(--border-color)]'
          }`}
          icon={<Sliders className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" />}
          label={
            <>
              <span>Layout Options</span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                  expanded ? 'rotate-180' : ''
                }`}
              />
            </>
          }
        />
      </div>
    </aside>
  );
};
