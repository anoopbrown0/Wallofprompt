import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Heart,
  ImagePlus,
  Pencil,
  Play,
  Trash2,
  X,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { processCoverImageFile } from '../lib/imageUpload';
import type { ProjectMediaItem } from '../lib/media';
import { MediaGallery } from './MediaGallery';
import { InteractiveDemo } from './demos/InteractiveDemos';

interface ProjectModalProps {
  project: ShowcaseProject | null;
  isSaved: boolean;
  canDelete?: boolean;
  isOwner?: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleSave: (id: string) => void;
  onDelete?: (id: string) => void;
  onUpdateImage?: (id: string, dataUrl: string | null) => Promise<void>;
  onOwnerEdit?: (id: string) => void;
  onOwnerDelete?: (project: ShowcaseProject) => void;
}

export function ProjectModal({
  project,
  isSaved,
  canDelete = false,
  isOwner = false,
  onClose,
  onPrev,
  onNext,
  onToggleSave,
  onDelete,
  onUpdateImage,
  onOwnerEdit,
  onOwnerDelete,
}: ProjectModalProps) {
  const [mode, setMode] = useState<'preview' | 'interactive'>('preview');
  const [promptTab, setPromptTab] = useState<'enhanced' | 'original'>('enhanced');
  const [copied, setCopied] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMode(project?.demoKey ? 'interactive' : 'preview');
    setPromptTab('enhanced');
    setCopied(false);
    setImageError('');
  }, [project?.id, project?.demoKey]);

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [project, onClose, onPrev, onNext]);

  if (!project) return null;

  const isGame = project.category === 'Game';
  const canEditImage = Boolean(canDelete && onUpdateImage);
  const hasOriginalShortPrompt = Boolean(
    project.originalPrompt && project.originalPrompt !== project.prompt
  );
  const activePromptText =
    hasOriginalShortPrompt && promptTab === 'original'
      ? project.originalPrompt!
      : project.prompt;
  const activePromptWordCount = activePromptText.trim().split(/\s+/).filter(Boolean).length;
  const galleryItems: ProjectMediaItem[] =
    project.media && project.media.length > 0
      ? project.media
      : project.imageUrl
        ? [
            {
              id: `cover-${project.id}`,
              type: 'image',
              url: project.imageUrl,
              alt: project.imageAlt ?? project.title,
              isCover: true,
            },
          ]
        : [];

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activePromptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleReplaceImageFile = async (file: File | null | undefined) => {
    if (!file || !onUpdateImage) return;
    setImageBusy(true);
    setImageError('');
    try {
      const dataUrl = await processCoverImageFile(file);
      await onUpdateImage(project.id, dataUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setImageError(
        msg && !msg.startsWith('{') ? msg : 'Could not save the uploaded image. Make sure you are signed in as the owner.'
      );
    } finally {
      setImageBusy(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = async () => {
    if (!onUpdateImage) return;
    setImageBusy(true);
    setImageError('');
    try {
      await onUpdateImage(project.id, null);
    } catch {
      setImageError('Could not remove the image right now.');
    } finally {
      setImageBusy(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 backdrop-blur-md ${
        isGame
          ? 'bg-[radial-gradient(ellipse_at_top,rgba(14,42,92,0.74)_0%,rgba(2,6,18,0.88)_58%,rgba(1,3,10,0.95)_100%)]'
          : 'bg-black/75 dark:bg-black/85'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl border animate-modal-enter ${
          isGame
            ? 'dark bg-[linear-gradient(145deg,#0D1E42_0%,#091229_42%,#100E2A_72%,#050814_100%)] border-white/[0.15] text-white shadow-[0_38px_100px_-20px_rgba(0,0,0,0.94),0_0_84px_-24px_rgba(56,189,248,0.26)]'
            : 'bg-white dark:bg-[#111115] border-[#E4E4E7] dark:border-white/[0.12] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.88)]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {isGame && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_70%_80%_at_22%_0%,rgba(56,189,248,0.16),transparent_68%),radial-gradient(ellipse_60%_75%_at_82%_8%,rgba(129,140,248,0.18),transparent_70%)]"
          />
        )}

        {/* Top bar (minimal on mobile: engagement count, category, Save, Close) */}
        <div
          className={`sticky top-0 z-20 flex items-center justify-between gap-3 px-4 sm:px-7 py-3.5 sm:py-4 backdrop-blur-md border-b ${
            isGame
              ? 'bg-[#081228]/86 border-white/[0.10]'
              : 'bg-white/95 dark:bg-[#111115]/95 border-[#E4E4E7] dark:border-white/[0.08]'
          }`}
        >
          <div
            className={`flex items-center gap-2 sm:gap-2.5 text-[12.5px] sm:text-[13px] tabular-nums min-w-0 ${
              isGame ? 'text-[#CBD5E1]' : 'text-[#52525B] dark:text-[#A1A1AA]'
            }`}
          >
            <span
              className={`hidden sm:inline font-semibold ${
                isGame ? 'text-white' : 'text-[#09090B] dark:text-[#F4F4F5]'
              }`}
            >
              {project.index}
            </span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>

            {typeof project.likes === 'number' && project.likes > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold shrink-0">
                <Heart
                  className={`w-3.5 h-3.5 ${isGame ? 'text-rose-400 fill-rose-400/80' : 'text-rose-500 fill-rose-500/80'}`}
                />
                <span className={isGame ? 'text-white' : 'text-[#09090B] dark:text-white'}>
                  {project.likes.toLocaleString()}
                </span>
              </span>
            ) : typeof project.plays === 'number' && project.plays > 0 ? (
              <span className="inline-flex items-center gap-1 font-semibold shrink-0">
                <Play
                  className={`w-3.5 h-3.5 fill-current ${isGame ? 'text-[#FBBF24]' : 'text-[#0284C7] dark:text-[#69C8FF]'}`}
                />
                <span className={isGame ? 'text-white' : 'text-[#09090B] dark:text-white'}>
                  {project.plays.toLocaleString()}
                </span>
              </span>
            ) : null}

            <span aria-hidden="true" className="opacity-50">·</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11.5px] font-semibold truncate border ${
                isGame
                  ? 'bg-white/[0.08] border-white/[0.14] text-[#FDE68A]'
                  : 'bg-[#F4F4F5] dark:bg-white/[0.08] border-[#E4E4E7] dark:border-white/[0.12] text-[#09090B] dark:text-[#E4E4E7]'
              }`}
            >
              {project.genre ?? project.category}
            </span>

            {typeof project.plays === 'number' && project.plays > 0 && typeof project.likes === 'number' && project.likes > 0 && (
              <>
                <span className="hidden sm:inline" aria-hidden="true">·</span>
                <span className="hidden sm:inline truncate">{project.plays.toLocaleString()} plays</span>
              </>
            )}
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline truncate">{project.released}</span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous project"
              className={`hidden sm:inline-flex p-2 rounded-xl transition-colors ${
                isGame
                  ? 'text-[#CBD5E1] hover:text-white hover:bg-white/[0.10]'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-white hover:bg-[#ECEFF8] dark:hover:bg-white/[0.08]'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next project"
              className={`hidden sm:inline-flex p-2 rounded-xl transition-colors ${
                isGame
                  ? 'text-[#CBD5E1] hover:text-white hover:bg-white/[0.10]'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-white hover:bg-[#ECEFF8] dark:hover:bg-white/[0.08]'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(project.id)}
              aria-label={isSaved ? 'Remove bookmark' : 'Bookmark project'}
              aria-pressed={isSaved}
              className={`p-2 rounded-xl transition-colors ${
                isGame
                  ? isSaved
                    ? 'bg-gradient-to-r from-[#38BDF8] to-[#818CF8] text-[#050814] shadow-[0_0_18px_-4px_rgba(56,189,248,0.65)]'
                    : 'text-[#CBD5E1] hover:text-white hover:bg-white/[0.10]'
                  : isSaved
                    ? 'bg-[#09090B] dark:bg-[#F4F4F5] text-white dark:text-[#09090B]'
                    : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white hover:bg-[#F4F4F5] dark:hover:bg-white/[0.08]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            {canDelete && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(project.id)}
                aria-label="Delete submitted project"
                className={`p-2 rounded-xl transition-colors ${
                  isGame
                    ? 'text-[#CBD5E1] hover:text-rose-400 hover:bg-rose-500/15'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10'
                }`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project viewer"
              className={`p-2 rounded-xl transition-colors ${
                isGame
                  ? 'text-[#CBD5E1] hover:text-white hover:bg-white/[0.10]'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-white hover:bg-[#ECEFF8] dark:hover:bg-white/[0.08]'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="relative p-5 sm:p-7 md:p-9 space-y-6 sm:space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl min-w-0">
              <h2
                id="modal-project-title"
                className={`font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.025em] text-balance ${
                  isGame ? 'text-white' : 'text-[#0F111A] dark:text-white'
                }`}
              >
                {project.title}
              </h2>
              <p
                className={`text-[13px] sm:text-[13.5px] font-medium ${
                  isGame ? 'text-[#94A3B8]' : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                by {project.author}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isOwner && onOwnerEdit && (
                <button
                  type="button"
                  onClick={() => onOwnerEdit(project.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                    isGame
                      ? 'border-[#38BDF8]/45 bg-[#1D6BFF]/20 text-[#BAE6FD] hover:bg-[#1D6BFF]/35 hover:text-white'
                      : 'border-[#0284C7]/40 bg-[#EFF6FF] dark:bg-[#1D6BFF]/20 text-[#0284C7] dark:text-[#BAE6FD] hover:bg-[#DBEAFE] dark:hover:bg-[#1D6BFF]/35'
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit / Banner</span>
                </button>
              )}

              {isOwner && onOwnerDelete && (
                <button
                  type="button"
                  onClick={() => onOwnerDelete(project)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-semibold rounded-xl border border-rose-400/40 bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              )}

              {canEditImage && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    onChange={(e) => void handleReplaceImageFile(e.target.files?.[0])}
                    className="sr-only"
                  />
                  <button
                    type="button"
                    disabled={imageBusy}
                    onClick={() => fileInputRef.current?.click()}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${
                      isGame
                        ? 'border-white/[0.16] text-white hover:border-white/[0.34] hover:bg-white/[0.08]'
                        : 'border-[#E4E4E7] dark:border-white/[0.14] text-[#09090B] dark:text-white hover:border-[#09090B]/40 dark:hover:border-white/[0.3] hover:bg-[#F4F4F5] dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    <ImagePlus className="w-4 h-4" />
                    {imageBusy
                      ? 'Saving image...'
                      : project.imageUrl
                        ? 'Replace image'
                        : 'Add image'}
                  </button>
                  {project.imageUrl && (
                    <button
                      type="button"
                      disabled={imageBusy}
                      onClick={() => void handleRemoveImage()}
                      className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-[13.5px] font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 ${
                        isGame
                          ? 'text-[#94A3B8] hover:text-rose-400'
                          : 'text-[#64748B] dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400'
                      }`}
                    >
                      Remove image
                    </button>
                  )}
                </>
              )}

              {project.websiteUrl && (
                <a
                  href={project.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px] font-bold rounded-xl transition-all whitespace-nowrap shrink-0 ${
                    isGame
                      ? 'bg-gradient-to-r from-[#E0F2FE] via-white to-[#DBEAFE] hover:from-white hover:to-white text-[#050914] shadow-[0_10px_28px_-8px_rgba(56,189,248,0.5)]'
                      : 'bg-[#09090B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-white text-white dark:text-[#09090B]'
                  }`}
                >
                  Open Live Site
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              {project.demoKey && (
                <div
                  className={`flex items-center gap-1 p-1 rounded-xl border shrink-0 ${
                    isGame
                      ? 'bg-[#050A18]/80 border-white/[0.12]'
                      : 'bg-[#F4F4F5] dark:bg-[#08080A] border-[#E4E4E7] dark:border-white/[0.08]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setMode('interactive')}
                    className={`px-3.5 py-1.5 text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isGame
                        ? mode === 'interactive'
                          ? 'bg-white text-[#050914]'
                          : 'text-[#94A3B8] hover:text-white'
                        : mode === 'interactive'
                          ? 'bg-[#09090B] dark:bg-[#F4F4F5] text-white dark:text-[#09090B]'
                          : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white'
                    }`}
                  >
                    Play Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('preview')}
                    className={`px-3.5 py-1.5 text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      isGame
                        ? mode === 'preview'
                          ? 'bg-white text-[#050914]'
                          : 'text-[#94A3B8] hover:text-white'
                        : mode === 'preview'
                          ? 'bg-[#09090B] dark:bg-[#F4F4F5] text-white dark:text-[#09090B]'
                          : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white'
                    }`}
                  >
                    Preview Art
                  </button>
                </div>
              )}
            </div>
          </div>

          {imageError && (
            <p className={`text-[13px] ${isGame ? 'text-rose-400' : 'text-rose-600 dark:text-rose-400'}`} role="alert">
              {imageError}
            </p>
          )}

          {project.demoKey && mode === 'interactive' ? (
            <InteractiveDemo demoKey={project.demoKey} />
          ) : (
            <MediaGallery
              items={galleryItems}
              title={project.title}
              isGame={isGame}
              websiteUrl={project.websiteUrl}
              proceduralVariant={project.proceduralVariant}
              hasDemo={Boolean(project.demoKey)}
              onPlayDemo={() => setMode('interactive')}
              onDropFile={canEditImage ? (file) => void handleReplaceImageFile(file) : undefined}
            />
          )}

          {/* Full description positioned cleanly below the preview image */}
          <p
            className={`text-[14.5px] sm:text-[15.5px] leading-relaxed max-w-3xl ${
              isGame ? 'text-[#CBD5E1]' : 'text-[#475569] dark:text-[#94A3B8]'
            }`}
          >
            {project.description}
          </p>

          <div
            className={`grid md:grid-cols-[1.3fr_1fr] gap-8 pt-7 border-t ${
              isGame ? 'border-white/[0.10]' : 'border-[#E2E5F1] dark:border-white/[0.08]'
            }`}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3
                    className={`font-display text-[16px] font-bold ${
                      isGame ? 'text-white' : 'text-[#0F111A] dark:text-white'
                    }`}
                  >
                    {project.promptSource === 'creator'
                      ? 'Original creator prompt'
                      : promptTab === 'original'
                        ? 'Original creator prompt'
                        : 'AI-enhanced prompt'}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                      project.promptSource === 'creator' || promptTab === 'original'
                        ? isGame
                          ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                          : 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-400/30 text-emerald-700 dark:text-emerald-300'
                        : isGame
                          ? 'bg-[#38BDF8]/15 border-[#38BDF8]/35 text-[#BAE6FD]'
                          : 'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-400/30 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    {project.promptSource === 'creator' || promptTab === 'original'
                      ? 'Creator submitted'
                      : 'AI-enhanced · 50+ words'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                    isGame
                      ? 'border-white/[0.16] text-[#E2E8F0] hover:border-white/[0.34] hover:bg-white/[0.08] hover:text-white'
                      : 'border-[#E4E4E7] dark:border-white/[0.14] text-[#3F3F46] dark:text-[#D4D4D8] hover:border-[#09090B]/40 dark:hover:border-white/[0.3] hover:text-[#09090B] dark:hover:text-white'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className={`w-3.5 h-3.5 ${isGame ? 'text-[#34D399]' : 'text-[#10B981] dark:text-[#34D399]'}`} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy prompt
                    </>
                  )}
                </button>
              </div>

              {hasOriginalShortPrompt && (
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/10 dark:bg-white/[0.06] border border-black/10 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setPromptTab('enhanced')}
                    className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors ${
                      promptTab === 'enhanced'
                        ? 'bg-white text-[#090D16] shadow-sm'
                        : isGame
                          ? 'text-[#CBD5E1] hover:text-white'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    Detailed (50+ words)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPromptTab('original')}
                    className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors ${
                      promptTab === 'original'
                        ? 'bg-white text-[#090D16] shadow-sm'
                        : isGame
                          ? 'text-[#CBD5E1] hover:text-white'
                          : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    Original short prompt
                  </button>
                </div>
              )}

              <p
                className={`font-mono text-[13.5px] leading-relaxed border rounded-xl p-5 ${
                  isGame
                    ? 'text-[#E2E8F0] bg-[#040918]/75 border-white/[0.12]'
                    : 'text-[#09090B] dark:text-[#E2E4E7] bg-[#F4F4F5] dark:bg-[#08080A] border-[#E4E4E7] dark:border-white/[0.08]'
                }`}
              >
                {activePromptText}
              </p>
              <div
                className={`flex items-center gap-2 text-[13px] tabular-nums ${
                  isGame ? 'text-[#94A3B8]' : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                <span>{activePromptWordCount} words</span>
                <span aria-hidden="true">·</span>
                <span>Prompted by {project.author}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3
                className={`font-display text-[16px] font-bold ${
                  isGame ? 'text-white' : 'text-[#0F111A] dark:text-white'
                }`}
              >
                What shipped
              </h3>
              <ul
                className={`space-y-3 text-[14.5px] leading-relaxed ${
                  isGame ? 'text-[#CBD5E1]' : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                {project.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className={`pb-3 border-b last:border-b-0 last:pb-0 ${
                      isGame ? 'border-white/[0.08]' : 'border-[#E2E5F1] dark:border-white/[0.08]'
                    }`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
