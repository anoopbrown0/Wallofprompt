import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  EyeOff,
  ImagePlus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { countPromptWords, type ProjectCategory, type ShowcaseProject } from '../data/projects';
import {
  isOwnerUser,
  isValidBannerHttpUrl,
  OWNER_EMAIL,
  type CatalogOverrideDoc,
  type CatalogOverridePatch,
  type FeaturedPlacements,
} from '../lib/admin';
import { processCoverImageFile } from '../lib/imageUpload';
import {
  resolveCoverFromMedia,
  sanitizeMediaList,
  type ProjectMediaItem,
} from '../lib/media';
import {
  isValidWebsiteUrl,
  MAX_PROMPT_CHARS,
  MIN_SUBMISSION_PROMPT_WORDS,
  normalizeWebsiteUrl,
} from '../lib/submissions';
import { MediaManager } from './MediaManager';
import type { SubmitProjectPayload } from './SubmitPromptModal';

type AdminTab = 'featured' | 'manage' | 'add';

interface AdminPanelModalProps {
  isOpen: boolean;
  user: User | null;
  projects: ShowcaseProject[];
  rawProjects: ShowcaseProject[];
  overrides: Record<string, CatalogOverrideDoc>;
  featured: FeaturedPlacements;
  initialProjectId?: string | null;
  initialTab?: AdminTab;
  onClose: () => void;
  onSaveFeatured: (slots: { slot1Id: string; slot2Id: string; slot3Id: string }) => Promise<void>;
  onSaveOverride: (projectId: string, patch: CatalogOverridePatch) => Promise<void>;
  onResetOverride: (projectId: string) => Promise<void>;
  onDeleteSubmission: (projectId: string) => Promise<void>;
  onCreateEntry: (payload: SubmitProjectPayload) => Promise<void>;
}

const CATEGORIES: ProjectCategory[] = ['Game', 'App', 'Dashboard'];

export function AdminPanelModal({
  isOpen,
  user,
  projects,
  rawProjects,
  overrides,
  featured,
  initialProjectId = null,
  initialTab = 'featured',
  onClose,
  onSaveFeatured,
  onSaveOverride,
  onResetOverride,
  onDeleteSubmission,
  onCreateEntry,
}: AdminPanelModalProps) {
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [busy, setBusy] = useState(false);

  // Featured slots state
  const [slot1, setSlot1] = useState(featured.slot1Id);
  const [slot2, setSlot2] = useState(featured.slot2Id);
  const [slot3, setSlot3] = useState(featured.slot3Id);
  const [featuredSearch, setFeaturedSearch] = useState('');

  // Manage / edit state
  const [manageSearch, setManageSearch] = useState('');
  const [editingId, setEditingId] = useState<string>(initialProjectId ?? '');
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<ProjectCategory>('Game');
  const [editGenre, setEditGenre] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editPrompt, setEditPrompt] = useState('');
  const [editWebsiteUrl, setEditWebsiteUrl] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editCoverData, setEditCoverData] = useState<string>('');
  const [editMedia, setEditMedia] = useState<ProjectMediaItem[]>([]);
  const [editHidden, setEditHidden] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const bannerFileRef = useRef<HTMLInputElement | null>(null);

  // Add new entry state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ProjectCategory>('Game');
  const [newAuthor, setNewAuthor] = useState('');
  const [newWebsiteUrl, setNewWebsiteUrl] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newPrompt, setNewPrompt] = useState('');
  const [newMedia, setNewMedia] = useState<ProjectMediaItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setStatusMessage('');
    setErrorMessage('');
    setSlot1(featured.slot1Id);
    setSlot2(featured.slot2Id);
    setSlot3(featured.slot3Id);
    if (initialProjectId) {
      setEditingId(initialProjectId);
    }
  }, [isOpen, initialTab, initialProjectId, featured.slot1Id, featured.slot2Id, featured.slot3Id]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const editingTarget = useMemo(() => {
    if (!editingId) return null;
    return (
      rawProjects.find((p) => p.id === editingId) ??
      projects.find((p) => p.id === editingId) ??
      null
    );
  }, [editingId, rawProjects, projects]);

  useEffect(() => {
    if (!editingTarget) return;
    const ov = overrides[editingTarget.id];
    setEditTitle(ov?.title ?? editingTarget.title);
    setEditCategory(ov?.category ?? editingTarget.category);
    setEditGenre(ov?.genre ?? editingTarget.genre ?? '');
    setEditAuthor(ov?.authorName ?? editingTarget.author);
    setEditSummary(ov?.summary ?? editingTarget.summary);
    setEditPrompt(ov?.prompt ?? editingTarget.prompt);
    setEditWebsiteUrl(ov?.websiteUrl ?? editingTarget.websiteUrl ?? '');
    const coverData =
      ov?.coverImageData ??
      (editingTarget.imageUrl?.startsWith('data:image/') ? editingTarget.imageUrl : '');
    const httpImg =
      ov?.imageUrl ?? (editingTarget.imageUrl?.startsWith('http') ? editingTarget.imageUrl : '');
    setEditImageUrl(httpImg);
    setEditCoverData(coverData);
    const existingMedia = sanitizeMediaList(ov?.media ?? editingTarget.media);
    if (existingMedia.length > 0) {
      setEditMedia(existingMedia);
    } else if (coverData || httpImg) {
      setEditMedia([
        {
          id: `cover_${editingTarget.id}`,
          type: 'image',
          url: coverData || httpImg,
          alt: editingTarget.title,
          isCover: true,
        },
      ]);
    } else {
      setEditMedia([]);
    }
    setEditHidden(Boolean(ov?.hidden));
  }, [editingTarget, overrides]);

  const filteredForFeatured = useMemo(() => {
    const q = featuredSearch.trim().toLowerCase();
    const list = q
      ? projects.filter((p) =>
          `${p.title} ${p.author} ${p.category} ${p.genre ?? ''} ${p.id}`.toLowerCase().includes(q)
        )
      : projects;
    return list.slice(0, 80);
  }, [projects, featuredSearch]);

  const filteredForManage = useMemo(() => {
    const q = manageSearch.trim().toLowerCase();
    const source = rawProjects;
    const list = q
      ? source.filter((p) =>
          `${p.title} ${p.author} ${p.category} ${p.genre ?? ''} ${p.id}`.toLowerCase().includes(q)
        )
      : source;
    return list.slice(0, 60);
  }, [rawProjects, manageSearch]);

  // Strict security gate: never render anything unless verified owner email matches
  if (!isOpen || !isOwnerUser(user)) return null;

  const flashSuccess = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage((cur) => (cur === msg ? '' : cur)), 3200);
  };

  const handleSaveFeaturedSubmit = async () => {
    setBusy(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      await onSaveFeatured({ slot1Id: slot1, slot2Id: slot2, slot3Id: slot3 });
      flashSuccess('Curated placements #1–#3 saved. Real play & like totals remain unchanged.');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to save featured placements.');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadEditBanner = async (file: File | undefined) => {
    if (!file) return;
    setUploadBusy(true);
    setErrorMessage('');
    try {
      const dataUrl = await processCoverImageFile(file);
      setEditCoverData(dataUrl);
      setEditImageUrl('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploadBusy(false);
      if (bannerFileRef.current) bannerFileRef.current.value = '';
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTarget) return;
    setBusy(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const cleanedMedia = sanitizeMediaList(editMedia);
      const coverFromMedia = resolveCoverFromMedia(cleanedMedia);
      const promptTrimmed = editPrompt.trim().slice(0, MAX_PROMPT_CHARS);
      const patch: CatalogOverridePatch = {
        title: editTitle.trim(),
        category: editCategory,
        summary: editSummary.trim(),
        prompt: promptTrimmed,
        promptWords: Math.max(1, countPromptWords(promptTrimmed)),
        authorName: editAuthor.trim(),
        hidden: editHidden,
      };
      if (editGenre.trim()) patch.genre = editGenre.trim();
      if (editWebsiteUrl.trim()) {
        const normalized = normalizeWebsiteUrl(editWebsiteUrl);
        if (!isValidWebsiteUrl(normalized)) {
          throw new Error('Please enter a valid http:// or https:// live URL.');
        }
        patch.websiteUrl = normalized;
      }
      if (cleanedMedia.length > 0) {
        patch.media = cleanedMedia;
      }
      if (editCoverData) {
        patch.coverImageData = editCoverData;
      } else if (coverFromMedia?.startsWith('data:image/')) {
        patch.coverImageData = coverFromMedia;
      } else if (editImageUrl.trim()) {
        if (!isValidBannerHttpUrl(editImageUrl)) {
          throw new Error('Banner URL must start with http:// or https://.');
        }
        patch.imageUrl = editImageUrl.trim();
      } else if (coverFromMedia && isValidBannerHttpUrl(coverFromMedia)) {
        patch.imageUrl = coverFromMedia;
      }
      await onSaveOverride(editingTarget.id, patch);
      flashSuccess(`Saved updates for "${editTitle.trim()}".`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not save entry changes.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetEdit = async () => {
    if (!editingTarget) return;
    setBusy(true);
    setErrorMessage('');
    try {
      await onResetOverride(editingTarget.id);
      flashSuccess(`Reset "${editingTarget.title}" back to its default catalog data.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not reset override.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMessage('');
    setStatusMessage('');
    try {
      const title = newTitle.trim();
      const summary = newSummary.trim();
      const prompt = newPrompt.trim();
      const authorName = newAuthor.trim() || user?.displayName || 'Owner';
      const normalizedUrl = normalizeWebsiteUrl(newWebsiteUrl);
      if (title.length < 2 || title.length > 80) {
        throw new Error('Title must be between 2 and 80 characters.');
      }
      if (!isValidWebsiteUrl(normalizedUrl)) {
        throw new Error('Please enter a valid live http:// or https:// URL.');
      }
      if (summary.length < 10 || summary.length > 240) {
        throw new Error('Summary must be between 10 and 240 characters.');
      }
      const promptWords = countPromptWords(prompt);
      if (promptWords < MIN_SUBMISSION_PROMPT_WORDS || prompt.length > MAX_PROMPT_CHARS) {
        throw new Error(
          `Prompt must be at least ${MIN_SUBMISSION_PROMPT_WORDS} words (currently ${promptWords}) and under ${MAX_PROMPT_CHARS} characters.`
        );
      }
      const cleanedMedia = sanitizeMediaList(newMedia);
      const coverUrl = resolveCoverFromMedia(cleanedMedia);
      await onCreateEntry({
        title,
        category: newCategory,
        summary,
        prompt,
        promptWords,
        websiteUrl: normalizedUrl,
        authorName: authorName.slice(0, 60),
        coverImageData: coverUrl?.startsWith('data:image/') ? coverUrl : undefined,
        media: cleanedMedia.length > 0 ? cleanedMedia : undefined,
      });
      setNewTitle('');
      setNewWebsiteUrl('');
      setNewSummary('');
      setNewPrompt('');
      setNewMedia([]);
      setNewAuthor('');
      flashSuccess(`Published "${title}" to the live catalog.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not create entry.');
    } finally {
      setBusy(false);
    }
  };

  const slotPreview = (id: string) => projects.find((p) => p.id === id) ?? null;
  const activePreviewUrl = editCoverData || editImageUrl || editingTarget?.imageUrl || '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-admin-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#081020] text-white shadow-[0_36px_96px_-20px_rgba(0,0,0,0.9)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 border-b border-white/10 bg-[#050B18]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#1D6BFF]/20 border border-[#38BDF8]/40 text-[#7DD3FC] shrink-0">
              <ShieldCheck className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <h2
                id="owner-admin-title"
                className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] truncate"
              >
                Owner Controls
              </h2>
              <p className="text-[12px] text-[#94A3B8] truncate">
                Verified session: {OWNER_EMAIL}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close owner controls"
            className="p-2 rounded-xl text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 px-5 sm:px-7 py-3 border-b border-white/10 bg-[#060E1D] overflow-x-auto no-scrollbar">
          {[
            { id: 'featured' as AdminTab, label: 'Featured 1–3', icon: Sparkles },
            { id: 'manage' as AdminTab, label: 'Edit & Banners', icon: ImagePlus },
            { id: 'add' as AdminTab, label: 'Add Entry', icon: Plus },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setErrorMessage('');
                  setStatusMessage('');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#060E1D]'
                    : 'bg-white/[0.06] text-[#CBD5E1] hover:bg-white/[0.12] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {(statusMessage || errorMessage) && (
          <div className="px-5 sm:px-7 pt-3">
            {statusMessage && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-[13px] text-emerald-200">
                <Check className="w-4 h-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}
            {errorMessage && (
              <div
                role="alert"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-[13px] text-rose-200"
              >
                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
          {tab === 'featured' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#0D1A33]/70 border border-white/10 p-4 text-[13px] text-[#CBD5E1]">
                Manually pin entries to curated placements <strong className="text-white">#1, #2, and #3</strong>.
                Real play and like counts are stored separately and are never altered.
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={featuredSearch}
                  onChange={(e) => setFeaturedSearch(e.target.value)}
                  placeholder="Filter picker list by game/app title or creator..."
                  className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#040914] border border-white/15 text-[13.5px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: 'Featured Slot #1', value: slot1, set: setSlot1 },
                  { label: 'Featured Slot #2', value: slot2, set: setSlot2 },
                  { label: 'Featured Slot #3', value: slot3, set: setSlot3 },
                ].map((slot) => {
                  const preview = slotPreview(slot.value);
                  return (
                    <div
                      key={slot.label}
                      className="rounded-2xl border border-white/12 bg-[#040914]/90 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#7DD3FC]">
                          {slot.label}
                        </span>
                        {slot.value && (
                          <button
                            type="button"
                            onClick={() => slot.set('')}
                            className="text-[11.5px] text-[#94A3B8] hover:text-white"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      <select
                        value={slot.value}
                        onChange={(e) => slot.set(e.target.value)}
                        aria-label={slot.label}
                        className="w-full h-10 px-3 rounded-xl bg-[#0A1529] border border-white/15 text-[13px] text-white focus:outline-none focus:border-[#38BDF8]"
                      >
                        <option value="">Auto (most played)</option>
                        {preview && !filteredForFeatured.some((p) => p.id === preview.id) && (
                          <option value={preview.id}>
                            {preview.title} ({preview.category})
                          </option>
                        )}
                        {filteredForFeatured.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title} · {p.category} ({(p.plays ?? 0).toLocaleString()} plays)
                          </option>
                        ))}
                      </select>

                      <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#0A1529] border border-white/10 flex items-center justify-center">
                        {preview?.imageUrl ? (
                          <img
                            src={preview.imageUrl}
                            alt={preview.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[12px] text-[#64748B]">
                            {preview ? preview.title : 'Automatic rank order'}
                          </span>
                        )}
                      </div>
                      {preview && (
                        <div className="text-[12px] text-[#CBD5E1] truncate">
                          <span className="font-semibold text-white">{preview.title}</span> · by{' '}
                          {preview.author}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSaveFeaturedSubmit()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D6BFF] hover:bg-[#2563EB] text-white text-[13.5px] font-bold transition-colors disabled:opacity-60"
                >
                  <Check className="w-4 h-4" />
                  <span>{busy ? 'Saving...' : 'Save Featured 1–3'}</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'manage' && (
            <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-5">
              {/* Selector list */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={manageSearch}
                    onChange={(e) => setManageSearch(e.target.value)}
                    placeholder="Find game or app..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                  />
                </div>
                <div className="max-h-[420px] overflow-y-auto space-y-1.5 pr-1">
                  {filteredForManage.map((item) => {
                    const selected = item.id === editingId;
                    const hasOverride = Boolean(overrides[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setErrorMessage('');
                          setStatusMessage('');
                        }}
                        className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left border transition-colors ${
                          selected
                            ? 'bg-[#1D6BFF]/20 border-[#38BDF8]/60 text-white'
                            : 'bg-[#040914]/70 border-white/10 text-[#CBD5E1] hover:border-white/25'
                        }`}
                      >
                        <div className="w-12 h-8 rounded-lg overflow-hidden bg-[#0F172A] shrink-0">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] font-semibold truncate text-white">
                            {overrides[item.id]?.title ?? item.title}
                          </p>
                          <p className="text-[11px] text-[#94A3B8] truncate">
                            {item.category}
                            {hasOverride ? ' · Edited' : ''}
                            {overrides[item.id]?.hidden ? ' · Hidden' : ''}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editor form */}
              {editingTarget ? (
                <form onSubmit={(e) => void handleSaveEdit(e)} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                    <div>
                      <h3 className="font-display text-[17px] font-bold text-white">
                        Editing: {editingTarget.title}
                      </h3>
                      <p className="text-[11.5px] text-[#94A3B8] font-mono">
                        ID: {editingTarget.id}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {overrides[editingTarget.id] && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleResetEdit()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-[12px] font-semibold text-[#CBD5E1]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reset
                        </button>
                      )}
                      {editingTarget.isUserSubmitted && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void onDeleteSubmission(editingTarget.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-[12px] font-semibold text-rose-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Banner preview + upload/URL controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
                    <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#040914] border border-white/15 flex items-center justify-center">
                      {activePreviewUrl ? (
                        <img
                          src={activePreviewUrl}
                          alt="Banner preview"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[11.5px] text-[#64748B]">No banner</span>
                      )}
                    </div>
                    <div className="space-y-2.5">
                      <label className="block text-[12px] font-semibold text-[#CBD5E1]">
                        Banner image URL (HTTPS)
                      </label>
                      <input
                        type="url"
                        value={editImageUrl}
                        onChange={(e) => {
                          setEditImageUrl(e.target.value);
                          setEditCoverData('');
                        }}
                        placeholder="https://..."
                        className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={bannerFileRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                          onChange={(e) => void handleUploadEditBanner(e.target.files?.[0])}
                          className="sr-only"
                        />
                        <button
                          type="button"
                          disabled={uploadBusy}
                          onClick={() => bannerFileRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[12px] font-semibold text-white"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>{uploadBusy ? 'Compressing...' : 'Upload new banner'}</span>
                        </button>
                        {editCoverData && (
                          <button
                            type="button"
                            onClick={() => setEditCoverData('')}
                            className="text-[12px] text-[#94A3B8] hover:text-white"
                          >
                            Clear upload
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <label className="space-y-1">
                      <span className="text-[12px] font-semibold text-[#CBD5E1]">Title</span>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={80}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white focus:outline-none focus:border-[#38BDF8]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[12px] font-semibold text-[#CBD5E1]">Creator</span>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={editAuthor}
                        onChange={(e) => setEditAuthor(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white focus:outline-none focus:border-[#38BDF8]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[12px] font-semibold text-[#CBD5E1]">Category</span>
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value as ProjectCategory)}
                        className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white focus:outline-none focus:border-[#38BDF8]"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="text-[12px] font-semibold text-[#CBD5E1]">Genre / segment</span>
                      <input
                        type="text"
                        maxLength={40}
                        value={editGenre}
                        onChange={(e) => setEditGenre(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white focus:outline-none focus:border-[#38BDF8]"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="text-[12px] font-semibold text-[#CBD5E1]">Live URL</span>
                    <input
                      type="url"
                      maxLength={300}
                      value={editWebsiteUrl}
                      onChange={(e) => setEditWebsiteUrl(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white focus:outline-none focus:border-[#38BDF8]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="text-[12px] font-semibold text-[#CBD5E1]">Summary</span>
                    <textarea
                      rows={2}
                      minLength={10}
                      maxLength={240}
                      value={editSummary}
                      onChange={(e) => setEditSummary(e.target.value)}
                      className="w-full p-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white focus:outline-none focus:border-[#38BDF8]"
                    />
                  </label>

                  <div className="rounded-xl border border-white/10 bg-[#040914]/65 p-3.5">
                    <MediaManager
                      dark
                      items={editMedia}
                      onChange={(next) => {
                        setEditMedia(next);
                        const cover = resolveCoverFromMedia(next);
                        if (cover?.startsWith('data:image/')) {
                          setEditCoverData(cover);
                          setEditImageUrl('');
                        } else if (cover && cover.startsWith('http')) {
                          setEditCoverData('');
                          setEditImageUrl(cover);
                        }
                      }}
                    />
                  </div>

                  <label className="block space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-[#CBD5E1]">Prompt</span>
                      <span className="text-[11px] font-mono tabular-nums text-[#94A3B8]">
                        {countPromptWords(editPrompt)} words · {editPrompt.length}/{MAX_PROMPT_CHARS}
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      minLength={10}
                      maxLength={MAX_PROMPT_CHARS}
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      className="w-full p-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] font-mono text-white focus:outline-none focus:border-[#38BDF8]"
                    />
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <label className="inline-flex items-center gap-2 text-[13px] text-[#CBD5E1] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editHidden}
                        onChange={(e) => setEditHidden(e.target.checked)}
                        className="rounded border-white/25 bg-[#040914]"
                      />
                      <EyeOff className="w-3.5 h-3.5 text-[#94A3B8]" />
                      <span>Hide from public catalog</span>
                    </label>
                    <button
                      type="submit"
                      disabled={busy || uploadBusy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D6BFF] hover:bg-[#2563EB] text-white text-[13.5px] font-bold transition-colors disabled:opacity-60"
                    >
                      <Check className="w-4 h-4" />
                      <span>{busy ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-[#94A3B8] text-[13.5px]">
                  Select any game or app on the left to edit its details or replace its banner.
                </div>
              )}
            </div>
          )}

          {tab === 'add' && (
            <form onSubmit={(e) => void handleCreateSubmit(e)} className="space-y-4 max-w-2xl">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-[#CBD5E1]">Title</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Neon Drift Arena"
                    className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-[#CBD5E1]">Category</span>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProjectCategory)}
                    className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white focus:outline-none focus:border-[#38BDF8]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-[#CBD5E1]">Creator name</span>
                  <input
                    type="text"
                    maxLength={60}
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder={user?.displayName || 'Creator'}
                    className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[12px] font-semibold text-[#CBD5E1]">Live URL</span>
                  <input
                    type="url"
                    required
                    maxLength={300}
                    value={newWebsiteUrl}
                    onChange={(e) => setNewWebsiteUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full h-10 px-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-[12px] font-semibold text-[#CBD5E1]">Summary</span>
                <textarea
                  rows={2}
                  required
                  minLength={10}
                  maxLength={240}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Short one-sentence description of what this game or app does."
                  className="w-full p-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-[#CBD5E1]">Original prompt</span>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      countPromptWords(newPrompt) >= MIN_SUBMISSION_PROMPT_WORDS
                        ? 'text-emerald-300'
                        : 'text-[#FBBF24]'
                    }`}
                  >
                    {countPromptWords(newPrompt)} / {MIN_SUBMISSION_PROMPT_WORDS} words min
                  </span>
                </div>
                <textarea
                  rows={5}
                  required
                  minLength={10}
                  maxLength={MAX_PROMPT_CHARS}
                  value={newPrompt}
                  onChange={(e) => setNewPrompt(e.target.value)}
                  placeholder="Enter a detailed single prompt (at least 50 words) describing gameplay/features, visual aesthetic, layout, controls, and tech stack..."
                  className="w-full p-3 rounded-xl bg-[#040914] border border-white/15 text-[13px] font-mono text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                />
              </label>

              <div className="rounded-xl border border-white/10 bg-[#040914]/65 p-3.5">
                <MediaManager dark items={newMedia} onChange={setNewMedia} />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={busy || uploadBusy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1D6BFF] hover:bg-[#2563EB] text-white text-[13.5px] font-bold transition-colors disabled:opacity-60"
                >
                  <Plus className="w-4 h-4" />
                  <span>{busy ? 'Publishing...' : 'Publish Entry'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
