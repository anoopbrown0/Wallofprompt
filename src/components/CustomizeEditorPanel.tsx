import { useState } from 'react';
import {
  ChevronRight,
  Monitor,
  Palette,
  Redo2,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Smartphone,
  Tablet,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import {
  DEFAULT_DESIGN_CONFIG,
  validateDesignConfigForPublish,
  type AiIconColorMode,
  type BannerAlign,
  type DeviceBreakpoint,
  type DeviceLayoutConfig,
  type SiteDesignConfig,
} from '../lib/designConfig';

interface CustomizeEditorPanelProps {
  isOwner: boolean;
  config: SiteDesignConfig;
  activeDevice: DeviceBreakpoint;
  canUndo: boolean;
  canRedo: boolean;
  saving: boolean;
  publishing: boolean;
  dirty: boolean;
  statusMessage?: string;
  errorMessage?: string;
  onChangeDevice: (device: DeviceBreakpoint) => void;
  onChangeConfig: (next: SiteDesignConfig) => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onClose: () => void;
}

type EditorTab = 'layout' | 'banner' | 'style';

const DEVICES: Array<{ id: DeviceBreakpoint; label: string; icon: typeof Monitor }> = [
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'tablet', label: 'Tablet', icon: Tablet },
  { id: 'mobile', label: 'Mobile', icon: Smartphone },
];

export function CustomizeEditorPanel({
  isOwner,
  config,
  activeDevice,
  canUndo,
  canRedo,
  saving,
  publishing,
  dirty,
  statusMessage,
  errorMessage,
  onChangeDevice,
  onChangeConfig,
  onUndo,
  onRedo,
  onReset,
  onSaveDraft,
  onPublish,
  onClose,
}: CustomizeEditorPanelProps) {
  const [tab, setTab] = useState<EditorTab>('layout');
  const [drawerOpen, setDrawerOpen] = useState(true);

  // Strict owner guard: never mount for non-owners
  if (!isOwner) return null;

  const deviceLayout = config.layouts[activeDevice];
  const validationError = validateDesignConfigForPublish(config);

  const updateLayout = <K extends keyof DeviceLayoutConfig>(key: K, value: DeviceLayoutConfig[K]) => {
    onChangeConfig({
      ...config,
      layouts: {
        ...config.layouts,
        [activeDevice]: {
          ...config.layouts[activeDevice],
          [key]: value,
        },
      },
    });
  };

  const updateBanner = <K extends keyof SiteDesignConfig['banner']>(
    key: K,
    value: SiteDesignConfig['banner'][K]
  ) => {
    onChangeConfig({
      ...config,
      banner: {
        ...config.banner,
        [key]: value,
      },
    });
  };

  const updateSearch = <K extends keyof SiteDesignConfig['search']>(
    key: K,
    value: SiteDesignConfig['search'][K]
  ) => {
    onChangeConfig({
      ...config,
      search: {
        ...config.search,
        [key]: value,
      },
    });
  };

  const updateColor = <K extends keyof SiteDesignConfig['colors']>(
    key: K,
    value: SiteDesignConfig['colors'][K]
  ) => {
    onChangeConfig({
      ...config,
      colors: {
        ...config.colors,
        [key]: value,
      },
    });
  };

  const resetOffsets = () => {
    onChangeConfig({
      ...config,
      banner: {
        ...config.banner,
        offsets: structuredClone(DEFAULT_DESIGN_CONFIG.banner.offsets),
      },
      search: {
        ...config.search,
        offsetX: 0,
        offsetY: 0,
      },
    });
  };

  const maxCols = activeDevice === 'mobile' ? 3 : activeDevice === 'tablet' ? 5 : 6;

  return (
    <>
      {/* Top floating editor toolbar */}
      <div
        role="region"
        aria-label="Website customizer toolbar"
        className="fixed top-16 sm:top-[70px] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-4xl rounded-2xl border border-white/25 bg-[#061024]/88 backdrop-blur-2xl shadow-[0_20px_50px_-14px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.3)] px-3 py-2 text-white flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#38BDF8]/20 border border-[#7DD3FC]/40 text-[#BAE6FD] text-[11.5px] font-bold whitespace-nowrap">
            Customize Mode
          </span>
          {dirty && (
            <span className="text-[11px] font-medium text-[#FDE68A] whitespace-nowrap">
              Unsaved edits
            </span>
          )}
          <div className="hidden sm:flex items-center gap-1 ml-1 pl-2 border-l border-white/15">
            {DEVICES.map((d) => {
              const Icon = d.icon;
              const active = activeDevice === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onChangeDevice(d.id)}
                  aria-label={`Edit ${d.label} layout`}
                  title={`${d.label} layout`}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11.5px] font-semibold transition-colors ${
                    active ? 'bg-white text-[#061024]' : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{d.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo"
            aria-label="Undo change"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo"
            aria-label="Redo change"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset all design settings to default"
            aria-label="Reset design settings"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            disabled={saving || publishing}
            onClick={onSaveDraft}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/14 hover:bg-white/24 border border-white/20 text-[12px] font-semibold transition-colors disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            disabled={saving || publishing || Boolean(validationError)}
            onClick={onPublish}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#E2E8F0] text-[#061024] text-[12px] font-bold transition-colors disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{publishing ? 'Publishing...' : 'Publish'}</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            title={drawerOpen ? 'Hide inspector' : 'Show inspector'}
            aria-label={drawerOpen ? 'Hide customizer drawer' : 'Show customizer drawer'}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Exit Customize Mode"
            title="Exit Customize Mode"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-500/40 text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {(statusMessage || errorMessage || validationError) && (
          <div className="w-full text-[11.5px] pt-1 border-t border-white/10 flex items-center justify-between gap-2">
            {errorMessage || validationError ? (
              <span className="text-rose-300 font-medium">{errorMessage || validationError}</span>
            ) : (
              <span className="text-emerald-300 font-medium">{statusMessage}</span>
            )}
          </div>
        )}
      </div>

      {/* Collapsible right inspector drawer */}
      {drawerOpen && (
        <aside
          aria-label="Customize website settings"
          className="fixed top-[138px] sm:top-[132px] right-3 z-50 w-[min(320px,calc(100vw-1.5rem))] max-h-[calc(100vh-220px)] flex flex-col rounded-2xl border border-white/22 bg-[#061024]/92 backdrop-blur-2xl text-white shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85)] overflow-hidden"
        >
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/10 bg-white/[0.04]">
            <div className="flex items-center gap-1">
              {[
                { id: 'layout' as EditorTab, label: 'Layout', icon: SlidersHorizontal },
                { id: 'banner' as EditorTab, label: 'Banner', icon: Type },
                { id: 'style' as EditorTab, label: 'Style', icon: Palette },
              ].map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold transition-colors ${
                      active ? 'bg-white text-[#061024]' : 'text-white/75 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Collapse drawer"
              className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-4 text-[12px]">
            {tab === 'layout' && (
              <div className="space-y-3.5">
                <div className="flex sm:hidden items-center gap-1 pb-2 border-b border-white/10">
                  {DEVICES.map((d) => {
                    const Icon = d.icon;
                    const active = activeDevice === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => onChangeDevice(d.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-semibold ${
                          active ? 'bg-white text-[#061024]' : 'bg-white/10 text-white/80'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{d.label}</span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-[11px] text-[#94A3B8]">
                  Editing <strong className="text-white capitalize">{activeDevice}</strong> layout rules.
                </p>

                <RangeControl
                  label="Cards per row"
                  value={deviceLayout.columns}
                  min={1}
                  max={maxCols}
                  step={1}
                  unit=""
                  onChange={(v) => updateLayout('columns', v)}
                />
                <RangeControl
                  label="Max rows (0 = all)"
                  value={deviceLayout.maxRows}
                  min={0}
                  max={12}
                  step={1}
                  unit={deviceLayout.maxRows === 0 ? ' (all)' : ''}
                  onChange={(v) => updateLayout('maxRows', v)}
                />
                <RangeControl
                  label="Side padding"
                  value={deviceLayout.paddingX}
                  min={8}
                  max={80}
                  step={2}
                  unit="px"
                  onChange={(v) => updateLayout('paddingX', v)}
                />
                <RangeControl
                  label="Section vertical padding"
                  value={deviceLayout.paddingY}
                  min={4}
                  max={64}
                  step={2}
                  unit="px"
                  onChange={(v) => updateLayout('paddingY', v)}
                />
                <RangeControl
                  label="Max page width"
                  value={deviceLayout.maxWidth}
                  min={activeDevice === 'mobile' ? 600 : 1024}
                  max={2200}
                  step={20}
                  unit="px"
                  onChange={(v) => updateLayout('maxWidth', v)}
                />
                <RangeControl
                  label="Card gap"
                  value={deviceLayout.cardGap}
                  min={8}
                  max={36}
                  step={2}
                  unit="px"
                  onChange={(v) => updateLayout('cardGap', v)}
                />
                <RangeControl
                  label="Row spacing"
                  value={deviceLayout.rowGap}
                  min={8}
                  max={48}
                  step={2}
                  unit="px"
                  onChange={(v) => updateLayout('rowGap', v)}
                />
                <RangeControl
                  label="Card scale"
                  value={deviceLayout.cardScale}
                  min={0.85}
                  max={1.15}
                  step={0.02}
                  unit="×"
                  onChange={(v) => updateLayout('cardScale', v)}
                />
              </div>
            )}

            {tab === 'banner' && (
              <div className="space-y-3">
                <p className="text-[11px] text-[#94A3B8]">
                  Tip: drag the heading, search bar, or AI tools row directly in the banner to reposition.
                </p>

                <label className="block space-y-1">
                  <span className="text-white/80 font-semibold">Heading line 1</span>
                  <input
                    type="text"
                    maxLength={60}
                    value={config.banner.headingLine1}
                    onChange={(e) => updateBanner('headingLine1', e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg bg-[#040914] border border-white/15 text-white text-[12px] focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-white/80 font-semibold">Line 2 prefix</span>
                    <input
                      type="text"
                      maxLength={40}
                      value={config.banner.headingLine2Prefix}
                      onChange={(e) => updateBanner('headingLine2Prefix', e.target.value)}
                      className="w-full h-8 px-2 rounded-lg bg-[#040914] border border-white/15 text-white text-[12px] focus:outline-none focus:border-[#38BDF8]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-white/80 font-semibold">Accent word</span>
                    <input
                      type="text"
                      maxLength={30}
                      value={config.banner.headingAccentWord}
                      onChange={(e) => updateBanner('headingAccentWord', e.target.value)}
                      className="w-full h-8 px-2 rounded-lg bg-[#040914] border border-white/15 text-white text-[12px] focus:outline-none focus:border-[#38BDF8]"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-white/80 font-semibold">Subheading (optional)</span>
                  <textarea
                    rows={2}
                    maxLength={180}
                    value={config.banner.subheading}
                    onChange={(e) => updateBanner('subheading', e.target.value)}
                    placeholder="Short subtitle beneath headline..."
                    className="w-full p-2 rounded-lg bg-[#040914] border border-white/15 text-white text-[12px] focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>

                <RangeControl
                  label="Headline scale"
                  value={config.banner.fontSizeScale}
                  min={0.8}
                  max={1.25}
                  step={0.05}
                  unit="×"
                  onChange={(v) => updateBanner('fontSizeScale', v)}
                />

                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-white/80 font-semibold">Weight</span>
                    <select
                      value={config.banner.fontWeight}
                      onChange={(e) => updateBanner('fontWeight', e.target.value as '700' | '800' | '900')}
                      className="w-full h-8 px-2 rounded-lg bg-[#040914] border border-white/15 text-white text-[12px]"
                    >
                      <option value="700">Bold (700)</option>
                      <option value="800">ExtraBold (800)</option>
                      <option value="900">Black (900)</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-white/80 font-semibold">Align</span>
                    <select
                      value={config.banner.align}
                      onChange={(e) => updateBanner('align', e.target.value as BannerAlign)}
                      className="w-full h-8 px-2 rounded-lg bg-[#040914] border border-white/15 text-white text-[12px]"
                    >
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </label>
                </div>

                <div className="pt-2 border-t border-white/10 space-y-2.5">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#7DD3FC]">
                    Search bar
                  </span>
                  <RangeControl
                    label="Width"
                    value={config.search.widthPercent}
                    min={60}
                    max={100}
                    step={2}
                    unit="%"
                    onChange={(v) => updateSearch('widthPercent', v)}
                  />
                  <RangeControl
                    label="Height"
                    value={config.search.heightPx}
                    min={40}
                    max={64}
                    step={2}
                    unit="px"
                    onChange={(v) => updateSearch('heightPx', v)}
                  />
                  <RangeControl
                    label="Offset X"
                    value={config.search.offsetX}
                    min={-160}
                    max={160}
                    step={4}
                    unit="px"
                    onChange={(v) => updateSearch('offsetX', v)}
                  />
                  <RangeControl
                    label="Offset Y"
                    value={config.search.offsetY}
                    min={-60}
                    max={60}
                    step={4}
                    unit="px"
                    onChange={(v) => updateSearch('offsetY', v)}
                  />
                </div>

                <button
                  type="button"
                  onClick={resetOffsets}
                  className="w-full py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[11.5px] font-semibold text-white transition-colors"
                >
                  Reset dragged positions
                </button>
              </div>
            )}

            {tab === 'style' && (
              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <span className="text-white/80 font-semibold block">Default theme</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['default', 'light', 'dark'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => updateColor('themeMode', mode)}
                        className={`py-1.5 rounded-lg text-[11.5px] font-semibold capitalize border transition-colors ${
                          config.colors.themeMode === mode
                            ? 'bg-white text-[#061024] border-white'
                            : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/15'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <ColorRow
                  label="Light background"
                  value={config.colors.bgLight}
                  onChange={(v) => updateColor('bgLight', v)}
                />
                <ColorRow
                  label="Dark background"
                  value={config.colors.bgDark}
                  onChange={(v) => updateColor('bgDark', v)}
                />
                <ColorRow
                  label="Accent highlight"
                  value={config.colors.accentColor}
                  onChange={(v) => updateColor('accentColor', v)}
                />
                <ColorRow
                  label="Header gradient start"
                  value={config.colors.gradientFrom}
                  onChange={(v) => updateColor('gradientFrom', v)}
                />
                <ColorRow
                  label="Header gradient end"
                  value={config.colors.gradientTo}
                  onChange={(v) => updateColor('gradientTo', v)}
                />

                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <span className="text-white/80 font-semibold block">AI tool icons</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['brand', 'white', 'black'] as AiIconColorMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onChangeConfig({ ...config, aiIconMode: mode })}
                        className={`py-1.5 rounded-lg text-[11.5px] font-semibold capitalize border transition-colors ${
                          config.aiIconMode === mode
                            ? 'bg-white text-[#061024] border-white'
                            : 'bg-white/5 text-white/80 border-white/15 hover:bg-white/15'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
}

function RangeControl({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block space-y-1">
      <div className="flex items-center justify-between text-[11.5px]">
        <span className="text-white/85 font-medium">{label}</span>
        <span className="font-mono tabular-nums text-[#7DD3FC]">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#38BDF8] h-1.5 rounded-lg bg-white/15 cursor-pointer"
      />
    </label>
  );
}

function ColorRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2">
      <span className="text-white/85 font-medium">{label}</span>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-7 h-7 rounded border border-white/25 bg-transparent cursor-pointer"
        />
        <span className="font-mono text-[11px] text-white/70 w-[62px]">{value}</span>
      </div>
    </label>
  );
}
