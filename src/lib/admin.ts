import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import { isValidCoverImageData } from './imageUpload';
import { resolveCoverFromMedia, sanitizeMediaList, type ProjectMediaItem } from './media';
import type { PromptSource } from '../data/promptAudit';
import type { ProjectCategory, ShowcaseProject } from '../data/projects';

export const OWNER_EMAIL = 'anoopbrown0@gmail.com';
export const SITE_CONFIG_COLLECTION = 'siteConfig';
export const FEATURED_CONFIG_DOC_ID = 'featured';
export const CATALOG_OVERRIDES_COLLECTION = 'catalogOverrides';

export interface FeaturedPlacements {
  slot1Id: string;
  slot2Id: string;
  slot3Id: string;
  updatedAt?: Timestamp | null;
  updatedBy?: string;
}

export interface CatalogOverrideDoc {
  title?: string;
  category?: ProjectCategory;
  genre?: string;
  summary?: string;
  prompt?: string;
  promptWords?: number;
  aiPrompt?: string;
  promptSource?: PromptSource;
  websiteUrl?: string;
  authorName?: string;
  imageUrl?: string;
  coverImageData?: string;
  media?: ProjectMediaItem[];
  hidden?: boolean;
  updatedAt?: Timestamp | null;
  updatedBy?: string;
}

export type CatalogOverridePatch = Omit<CatalogOverrideDoc, 'updatedAt' | 'updatedBy'>;

export function isOwnerUser(user: User | null | undefined): boolean {
  if (!user) return false;
  return Boolean(
    user.emailVerified && user.email?.trim().toLowerCase() === OWNER_EMAIL.toLowerCase()
  );
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export function isSafeFirestoreId(id: string): boolean {
  return VALID_ID_RE.test(id);
}

export function isValidBannerHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 8 || trimmed.length > 500) return false;
  return /^https?:\/\/[a-zA-Z0-9.-]+(:[0-9]+)?(\/.*)?$/.test(trimmed);
}

export async function fetchFeaturedPlacements(): Promise<FeaturedPlacements> {
  const path = `${SITE_CONFIG_COLLECTION}/${FEATURED_CONFIG_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, SITE_CONFIG_COLLECTION, FEATURED_CONFIG_DOC_ID));
    if (!snap.exists()) {
      return { slot1Id: '', slot2Id: '', slot3Id: '' };
    }
    const data = snap.data() as Partial<FeaturedPlacements>;
    return {
      slot1Id: typeof data.slot1Id === 'string' ? data.slot1Id : '',
      slot2Id: typeof data.slot2Id === 'string' ? data.slot2Id : '',
      slot3Id: typeof data.slot3Id === 'string' ? data.slot3Id : '',
      updatedAt: data.updatedAt ?? null,
      updatedBy: data.updatedBy,
    };
  } catch (error) {
    console.warn(`Could not read ${path}:`, error);
    return { slot1Id: '', slot2Id: '', slot3Id: '' };
  }
}

export async function saveFeaturedPlacements(
  user: User,
  slots: { slot1Id: string; slot2Id: string; slot3Id: string }
): Promise<void> {
  if (!isOwnerUser(user)) {
    throw new Error('Only the verified site owner can update featured placements.');
  }
  const path = `${SITE_CONFIG_COLLECTION}/${FEATURED_CONFIG_DOC_ID}`;
  const clean = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return '';
    if (!isSafeFirestoreId(trimmed)) {
      throw new Error(`Invalid project ID: ${trimmed}`);
    }
    return trimmed;
  };
  try {
    await setDoc(doc(db, SITE_CONFIG_COLLECTION, FEATURED_CONFIG_DOC_ID), {
      slot1Id: clean(slots.slot1Id),
      slot2Id: clean(slots.slot2Id),
      slot3Id: clean(slots.slot3Id),
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCatalogOverrides(): Promise<Record<string, CatalogOverrideDoc>> {
  const path = CATALOG_OVERRIDES_COLLECTION;
  try {
    const q = query(collection(db, path), limit(250));
    const snap = await getDocs(q);
    const map: Record<string, CatalogOverrideDoc> = {};
    for (const entry of snap.docs) {
      map[entry.id] = entry.data() as CatalogOverrideDoc;
    }
    return map;
  } catch (error) {
    console.warn(`Could not load ${path}:`, error);
    return {};
  }
}

export async function saveCatalogOverride(
  user: User,
  projectId: string,
  patch: CatalogOverridePatch
): Promise<CatalogOverrideDoc> {
  if (!isOwnerUser(user)) {
    throw new Error('Only the verified site owner can edit catalog entries.');
  }
  if (!isSafeFirestoreId(projectId)) {
    throw new Error('Invalid project ID format.');
  }

  const payload: Record<string, unknown> = {
    updatedBy: user.uid,
    updatedAt: serverTimestamp(),
  };

  if (patch.title !== undefined) {
    const v = patch.title.trim();
    if (v.length < 2 || v.length > 80) throw new Error('Title must be between 2 and 80 characters.');
    payload.title = v;
  }
  if (patch.category !== undefined) {
    payload.category = patch.category;
  }
  if (patch.genre !== undefined) {
    const v = patch.genre.trim();
    if (v.length >= 1 && v.length <= 40) payload.genre = v;
  }
  if (patch.summary !== undefined) {
    const v = patch.summary.trim();
    if (v.length < 10 || v.length > 240) throw new Error('Summary must be between 10 and 240 characters.');
    payload.summary = v;
  }
  if (patch.prompt !== undefined) {
    const v = patch.prompt.trim();
    if (v.length < 10 || v.length > 3000) throw new Error('Prompt must be between 10 and 3000 characters.');
    payload.prompt = v;
    payload.promptWords = Math.max(1, Math.min(600, v.split(/\s+/).filter(Boolean).length));
  }
  if (patch.aiPrompt !== undefined) {
    payload.aiPrompt = patch.aiPrompt.trim().slice(0, 3000);
  }
  if (patch.promptSource !== undefined) {
    payload.promptSource = patch.promptSource;
  }
  if (patch.websiteUrl !== undefined) {
    const v = patch.websiteUrl.trim();
    if (v.length < 8 || v.length > 300 || !/^https?:\/\/[a-zA-Z0-9.-]+(:[0-9]+)?(\/.*)?$/.test(v)) {
      throw new Error('Please enter a valid http:// or https:// website URL.');
    }
    payload.websiteUrl = v;
  }
  if (patch.authorName !== undefined) {
    const v = patch.authorName.trim();
    if (v.length < 1 || v.length > 60) throw new Error('Creator name must be between 1 and 60 characters.');
    payload.authorName = v;
  }
  if (patch.imageUrl !== undefined) {
    const v = patch.imageUrl.trim();
    if (!isValidBannerHttpUrl(v)) {
      throw new Error('Banner URL must start with http:// or https:// and be under 500 characters.');
    }
    payload.imageUrl = v;
  }
  if (patch.coverImageData !== undefined) {
    if (!isValidCoverImageData(patch.coverImageData)) {
      throw new Error('Uploaded banner image failed format or size validation.');
    }
    payload.coverImageData = patch.coverImageData;
  }
  if (patch.media !== undefined) {
    const sanitized = sanitizeMediaList(patch.media);
    payload.media = sanitized;
    const pickedCover = resolveCoverFromMedia(sanitized);
    if (pickedCover && !patch.coverImageData && !patch.imageUrl) {
      if (pickedCover.startsWith('data:image/') && isValidCoverImageData(pickedCover)) {
        payload.coverImageData = pickedCover;
      } else if (isValidBannerHttpUrl(pickedCover)) {
        payload.imageUrl = pickedCover;
      }
    }
  }
  if (patch.hidden !== undefined) {
    payload.hidden = Boolean(patch.hidden);
  }

  const path = `${CATALOG_OVERRIDES_COLLECTION}/${projectId}`;
  try {
    // Overwrite atomically with validated fields so cleared optional fields do not linger
    await setDoc(doc(db, CATALOG_OVERRIDES_COLLECTION, projectId), payload);
    const { updatedAt: _u, ...rest } = payload;
    void _u;
    return rest as CatalogOverrideDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCatalogOverride(user: User, projectId: string): Promise<void> {
  if (!isOwnerUser(user)) {
    throw new Error('Only the verified site owner can reset catalog entries.');
  }
  if (!isSafeFirestoreId(projectId)) {
    throw new Error('Invalid project ID format.');
  }
  const path = `${CATALOG_OVERRIDES_COLLECTION}/${projectId}`;
  try {
    await deleteDoc(doc(db, CATALOG_OVERRIDES_COLLECTION, projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function applyCatalogOverride(
  project: ShowcaseProject,
  override?: CatalogOverrideDoc
): ShowcaseProject | null {
  if (!override) return project;
  if (override.hidden) return null;

  const sanitizedMedia = override.media ? sanitizeMediaList(override.media) : project.media;
  const coverFromMedia = override.media ? resolveCoverFromMedia(sanitizedMedia) : undefined;
  const resolvedBanner =
    coverFromMedia ??
    (override.coverImageData && isValidCoverImageData(override.coverImageData)
      ? override.coverImageData
      : override.imageUrl && isValidBannerHttpUrl(override.imageUrl)
        ? override.imageUrl
        : project.imageUrl);

  const title = override.title ?? project.title;
  return {
    ...project,
    title,
    category: override.category ?? project.category,
    genre: override.genre ?? project.genre,
    summary: override.summary ?? project.summary,
    description: override.summary ?? project.description,
    prompt: override.prompt ?? project.prompt,
    promptWords: override.promptWords ?? project.promptWords,
    aiPrompt: override.aiPrompt ?? project.aiPrompt,
    promptSource: override.prompt ? (override.promptSource ?? 'creator') : (override.promptSource ?? project.promptSource),
    websiteUrl: override.websiteUrl ?? project.websiteUrl,
    author: override.authorName ?? project.author,
    imageUrl: resolvedBanner,
    imageAlt: resolvedBanner ? `${title} preview image` : project.imageAlt,
    ...(sanitizedMedia && sanitizedMedia.length > 0 ? { media: sanitizedMedia } : {}),
  };
}

/**
 * Reorders projects so manually curated placements #1, #2, #3 appear first
 * WITHOUT altering any project's real `plays` or `likes` engagement numbers.
 */
export function applyFeaturedPlacements(
  projects: ShowcaseProject[],
  placements: FeaturedPlacements
): ShowcaseProject[] {
  const slotIds = [placements.slot1Id, placements.slot2Id, placements.slot3Id].filter(Boolean);
  if (slotIds.length === 0) return projects;
  const byId = new Map(projects.map((p) => [p.id, p]));
  const picked: ShowcaseProject[] = [];
  const pickedSet = new Set<string>();
  for (const id of slotIds) {
    const match = byId.get(id);
    if (match && !pickedSet.has(match.id)) {
      picked.push(match);
      pickedSet.add(match.id);
    }
  }
  if (picked.length === 0) return projects;
  return [...picked, ...projects.filter((p) => !pickedSet.has(p.id))];
}
