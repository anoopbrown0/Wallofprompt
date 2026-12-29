import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import { isOwnerUser, SITE_CONFIG_COLLECTION } from './admin';

export const DESIGN_PUBLISHED_DOC_ID = 'designPublished';
export const DESIGN_DRAFT_DOC_ID = 'designDraft';
export const DESIGN_CONFIG_VERSION = 1;

export type DeviceBreakpoint = 'desktop' | 'tablet' | 'mobile';
export type AiIconColorMode = 'brand' | 'white' | 'black';
export type BannerAlign = 'left' | 'center' | 'right';
export type BannerElementKey = 'heading' | 'subheading' | 'search' | 'aiTools' | 'stats';

export interface DeviceLayoutConfig {
  paddingX: number; // px (8–80)
  paddingY: number; // px (4–64)
  maxWidth: number; // px (1024–2200)
  columns: number; // 1–6
  maxRows: number; // 0 = unlimited, or 1–12
  rowGap: number; // px (8–48)
  cardGap: number; // px (8–36)
  cardScale: number; // 0.85–1.18
}

export interface ElementOffset {
  x: number; // -240..240 px
  y: number; // -120..120 px
}

export interface SiteDesignConfig {
  layouts: Record<DeviceBreakpoint, DeviceLayoutConfig>;
  banner: {
    headingLine1: string;
    headingLine2Prefix: string;
    headingAccentWord: string;
    subheading: string;
    fontSizeScale: number; // 0.8–1.25
    fontWeight: '700' | '800' | '900';
    align: BannerAlign;
    offsets: Record<BannerElementKey, ElementOffset>;
  };
  search: {
    widthPercent: number; // 60–100
    heightPx: number; // 40–64
    offsetX: number; // -160..160
    offsetY: number; // -60..60
  };
  colors: {
    themeMode: 'default' | 'light' | 'dark';
    bgLight: string;
    bgDark: string;
    gradientFrom: string;
    gradientTo: string;
    accentColor: string;
  };
  aiIconMode: AiIconColorMode;
}

export const DEFAULT_DESIGN_CONFIG: SiteDesignConfig = {
  layouts: {
    desktop: {
      paddingX: 20,
      paddingY: 16,
      maxWidth: 1920,
      columns: 5,
      maxRows: 0,
      rowGap: 20,
      cardGap: 20,
      cardScale: 1,
    },
    tablet: {
      paddingX: 16,
      paddingY: 14,
      maxWidth: 1200,
      columns: 3,
      maxRows: 0,
      rowGap: 16,
      cardGap: 16,
      cardScale: 1,
    },
    mobile: {
      paddingX: 12,
      paddingY: 12,
      maxWidth: 640,
      columns: 2,
      maxRows: 0,
      rowGap: 12,
      cardGap: 10,
      cardScale: 1,
    },
  },
  banner: {
    headingLine1: 'One great prompt',
    headingLine2Prefix: 'can build',
    headingAccentWord: 'anything',
    subheading: '',
    fontSizeScale: 1,
    fontWeight: '800',
    align: 'left',
    offsets: {
      heading: { x: 0, y: 0 },
      subheading: { x: 0, y: 0 },
      search: { x: 0, y: 0 },
      aiTools: { x: 0, y: 0 },
      stats: { x: 0, y: 0 },
    },
  },
  search: {
    widthPercent: 100,
    heightPx: 50,
    offsetX: 0,
    offsetY: 0,
  },
  colors: {
    themeMode: 'default',
    bgLight: '#FFFFFF',
    bgDark: '#060913',
    gradientFrom: '#040B1D',
    gradientTo: '#0A1E44',
    accentColor: '#69C8FF',
  },
  aiIconMode: 'brand',
};

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.max(min, Math.min(max, n));
}

function cleanColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim()) ? value.trim() : fallback;
}

function cleanText(value: unknown, maxLen: number, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/[<>]/g, '').slice(0, maxLen);
}

function cleanOffset(raw: unknown, fallback: ElementOffset): ElementOffset {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const obj = raw as Record<string, unknown>;
  return {
    x: Math.round(clampNum(obj.x, -240, 240, fallback.x)),
    y: Math.round(clampNum(obj.y, -120, 120, fallback.y)),
  };
}

function cleanLayout(raw: unknown, fallback: DeviceLayoutConfig): DeviceLayoutConfig {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const obj = raw as Record<string, unknown>;
  return {
    paddingX: Math.round(clampNum(obj.paddingX, 8, 80, fallback.paddingX)),
    paddingY: Math.round(clampNum(obj.paddingY, 4, 64, fallback.paddingY)),
    maxWidth: Math.round(clampNum(obj.maxWidth, 600, 2200, fallback.maxWidth)),
    columns: Math.round(clampNum(obj.columns, 1, 6, fallback.columns)),
    maxRows: Math.round(clampNum(obj.maxRows, 0, 12, fallback.maxRows)),
    rowGap: Math.round(clampNum(obj.rowGap, 8, 48, fallback.rowGap)),
    cardGap: Math.round(clampNum(obj.cardGap, 8, 36, fallback.cardGap)),
    cardScale: Number(clampNum(obj.cardScale, 0.85, 1.18, fallback.cardScale).toFixed(2)),
  };
}

export function sanitizeDesignConfig(raw: unknown): SiteDesignConfig {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_DESIGN_CONFIG);
  const obj = raw as Record<string, unknown>;
  const rawLayouts = (obj.layouts && typeof obj.layouts === 'object' ? obj.layouts : {}) as Record<string, unknown>;
  const rawBanner = (obj.banner && typeof obj.banner === 'object' ? obj.banner : {}) as Record<string, unknown>;
  const rawOffsets = (rawBanner.offsets && typeof rawBanner.offsets === 'object' ? rawBanner.offsets : {}) as Record<string, unknown>;
  const rawSearch = (obj.search && typeof obj.search === 'object' ? obj.search : {}) as Record<string, unknown>;
  const rawColors = (obj.colors && typeof obj.colors === 'object' ? obj.colors : {}) as Record<string, unknown>;

  const weight = rawBanner.fontWeight;
  const align = rawBanner.align;
  const aiIconMode = obj.aiIconMode;
  const themeMode = rawColors.themeMode;

  return {
    layouts: {
      desktop: cleanLayout(rawLayouts.desktop, DEFAULT_DESIGN_CONFIG.layouts.desktop),
      tablet: cleanLayout(rawLayouts.tablet, DEFAULT_DESIGN_CONFIG.layouts.tablet),
      mobile: cleanLayout(rawLayouts.mobile, DEFAULT_DESIGN_CONFIG.layouts.mobile),
    },
    banner: {
      headingLine1: cleanText(rawBanner.headingLine1, 60, DEFAULT_DESIGN_CONFIG.banner.headingLine1),
      headingLine2Prefix: cleanText(rawBanner.headingLine2Prefix, 40, DEFAULT_DESIGN_CONFIG.banner.headingLine2Prefix),
      headingAccentWord: cleanText(rawBanner.headingAccentWord, 30, DEFAULT_DESIGN_CONFIG.banner.headingAccentWord),
      subheading: cleanText(rawBanner.subheading, 180, DEFAULT_DESIGN_CONFIG.banner.subheading),
      fontSizeScale: Number(clampNum(rawBanner.fontSizeScale, 0.8, 1.25, DEFAULT_DESIGN_CONFIG.banner.fontSizeScale).toFixed(2)),
      fontWeight: weight === '700' || weight === '800' || weight === '900' ? weight : DEFAULT_DESIGN_CONFIG.banner.fontWeight,
      align: align === 'left' || align === 'center' || align === 'right' ? align : DEFAULT_DESIGN_CONFIG.banner.align,
      offsets: {
        heading: cleanOffset(rawOffsets.heading, DEFAULT_DESIGN_CONFIG.banner.offsets.heading),
        subheading: cleanOffset(rawOffsets.subheading, DEFAULT_DESIGN_CONFIG.banner.offsets.subheading),
        search: cleanOffset(rawOffsets.search, DEFAULT_DESIGN_CONFIG.banner.offsets.search),
        aiTools: cleanOffset(rawOffsets.aiTools, DEFAULT_DESIGN_CONFIG.banner.offsets.aiTools),
        stats: cleanOffset(rawOffsets.stats, DEFAULT_DESIGN_CONFIG.banner.offsets.stats),
      },
    },
    search: {
      widthPercent: Math.round(clampNum(rawSearch.widthPercent, 60, 100, DEFAULT_DESIGN_CONFIG.search.widthPercent)),
      heightPx: Math.round(clampNum(rawSearch.heightPx, 40, 64, DEFAULT_DESIGN_CONFIG.search.heightPx)),
      offsetX: Math.round(clampNum(rawSearch.offsetX, -160, 160, DEFAULT_DESIGN_CONFIG.search.offsetX)),
      offsetY: Math.round(clampNum(rawSearch.offsetY, -60, 60, DEFAULT_DESIGN_CONFIG.search.offsetY)),
    },
    colors: {
      themeMode: themeMode === 'light' || themeMode === 'dark' || themeMode === 'default' ? themeMode : 'default',
      bgLight: cleanColor(rawColors.bgLight, DEFAULT_DESIGN_CONFIG.colors.bgLight),
      bgDark: cleanColor(rawColors.bgDark, DEFAULT_DESIGN_CONFIG.colors.bgDark),
      gradientFrom: cleanColor(rawColors.gradientFrom, DEFAULT_DESIGN_CONFIG.colors.gradientFrom),
      gradientTo: cleanColor(rawColors.gradientTo, DEFAULT_DESIGN_CONFIG.colors.gradientTo),
      accentColor: cleanColor(rawColors.accentColor, DEFAULT_DESIGN_CONFIG.colors.accentColor),
    },
    aiIconMode: aiIconMode === 'white' || aiIconMode === 'black' || aiIconMode === 'brand' ? aiIconMode : 'brand',
  };
}

export function validateDesignConfigForPublish(config: SiteDesignConfig): string | null {
  if (!config.banner.headingLine1.trim()) {
    return 'Heading line 1 cannot be empty.';
  }
  if (config.layouts.desktop.columns < 1 || config.layouts.desktop.columns > 6) {
    return 'Desktop columns must be between 1 and 6.';
  }
  if (config.layouts.tablet.columns < 1 || config.layouts.tablet.columns > 5) {
    return 'Tablet columns must be between 1 and 5.';
  }
  if (config.layouts.mobile.columns < 1 || config.layouts.mobile.columns > 3) {
    return 'Mobile columns must be between 1 and 3.';
  }
  const json = JSON.stringify(config);
  if (json.length > 24000) {
    return 'Design configuration exceeds size limits.';
  }
  return null;
}

export async function fetchPublishedDesign(): Promise<SiteDesignConfig> {
  const path = `${SITE_CONFIG_COLLECTION}/${DESIGN_PUBLISHED_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_CONFIG_COLLECTION, DESIGN_PUBLISHED_DOC_ID));
    if (!snap.exists()) return structuredClone(DEFAULT_DESIGN_CONFIG);
    const data = snap.data() as { configJson?: string };
    if (typeof data.configJson !== 'string') return structuredClone(DEFAULT_DESIGN_CONFIG);
    const parsed = JSON.parse(data.configJson);
    return sanitizeDesignConfig(parsed);
  } catch (error) {
    console.warn(`Could not load ${path}:`, error);
    return structuredClone(DEFAULT_DESIGN_CONFIG);
  }
}

export async function fetchDraftDesign(user: User | null): Promise<SiteDesignConfig | null> {
  if (!isOwnerUser(user)) return null;
  const path = `${SITE_CONFIG_COLLECTION}/${DESIGN_DRAFT_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_CONFIG_COLLECTION, DESIGN_DRAFT_DOC_ID));
    if (!snap.exists()) return null;
    const data = snap.data() as { configJson?: string };
    if (typeof data.configJson !== 'string') return null;
    return sanitizeDesignConfig(JSON.parse(data.configJson));
  } catch (error) {
    console.warn(`Could not load ${path}:`, error);
    return null;
  }
}

export async function saveDraftDesign(user: User, config: SiteDesignConfig): Promise<void> {
  if (!isOwnerUser(user)) {
    throw new Error('Only the verified site owner can save design drafts.');
  }
  const clean = sanitizeDesignConfig(config);
  const configJson = JSON.stringify(clean);
  if (configJson.length > 25000) {
    throw new Error('Design draft is too large.');
  }
  const path = `${SITE_CONFIG_COLLECTION}/${DESIGN_DRAFT_DOC_ID}`;
  try {
    await setDoc(doc(db, SITE_CONFIG_COLLECTION, DESIGN_DRAFT_DOC_ID), {
      version: DESIGN_CONFIG_VERSION,
      configJson,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishDesign(user: User, config: SiteDesignConfig): Promise<SiteDesignConfig> {
  if (!isOwnerUser(user)) {
    throw new Error('Only the verified site owner can publish website changes.');
  }
  const clean = sanitizeDesignConfig(config);
  const validationError = validateDesignConfigForPublish(clean);
  if (validationError) throw new Error(validationError);
  const configJson = JSON.stringify(clean);
  const path = `${SITE_CONFIG_COLLECTION}/${DESIGN_PUBLISHED_DOC_ID}`;
  try {
    await setDoc(doc(db, SITE_CONFIG_COLLECTION, DESIGN_PUBLISHED_DOC_ID), {
      version: DESIGN_CONFIG_VERSION,
      configJson,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
