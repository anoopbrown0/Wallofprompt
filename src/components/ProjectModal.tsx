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
  Play,
  Trash2,
  X,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { processCoverImageFile } from '../lib/imageUpload';
import { ProceduralVisual } from './ProceduralVisual';
import { InteractiveDemo } from './demos/InteractiveDemos';

interface ProjectModalProps {
  project: ShowcaseProject | null;
  isSaved: boolean;
  canDelete?: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleSave: (id: string) => void;
  onDelete?: (id: string) => void;
  onUpdateImage?: (id: string, dataUrl: string | null) => Promise<void>;
}

export function ProjectModal({
  project,
  isSaved,
  canDelete = false,
  onClose,
  onPrev,
  onNext,
  onToggleSave,
  onDelete,
  onUpdateImage,
}: ProjectModalProps) {
  const [mode, setMode] = useState<'preview' | 'interactive'>('preview');
  const [copied, setCopied] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState('');
  const [draggingOverStage, setDraggingOverStage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMode(project?.demoKey ? 'interactive' : 'preview');
    setCopied(false);
    setImgFailed(false);
    setImageError('');
    setDraggingOverStage(false);
  }, [project?.id, project?.demoKey]);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.imageUrl]);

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

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(project.prompt);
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
      setImgFailed(false);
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
            <div
              onDragOver={
                canEditImage
                  ? (e) => {
                      e.preventDefault();
                      setDraggingOverStage(true);
                    }
                  : undefined
              }
              onDragLeave={canEditImage ? () => setDraggingOverStage(false) : undefined}
              onDrop={
                canEditImage
                  ? (e) => {
                      e.preventDefault();
                      setDraggingOverStage(false);
                      void handleReplaceImageFile(e.dataTransfer.files?.[0]);
                    }
                  : undefined
              }
              className={`relative rounded-xl overflow-hidden border aspect-[16/9] transition-colors ${
                isGame ? 'bg-[#040814]' : 'bg-[#F4F4F5] dark:bg-[#08080A]'
              } ${
                draggingOverStage
                  ? 'border-white/60 ring-2 ring-white/25'
                  : isGame
                    ? 'border-white/[0.12] shadow-[0_22px_54px_-18px_rgba(0,0,0,0.8)]'
                    : 'border-[#E4E4E7] dark:border-white/[0.09]'
              }`}
            >
              {project.imageUrl && !imgFailed ? (
                <img
                  src={project.imageUrl}
                  alt={project.imageAlt ?? project.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ProceduralVisual variant={project.proceduralVariant ?? 'monolith-grid'} />
              )}

              {/* Subtle scrim + large central Play Game / Open App CTA over preview */}
              {(project.websiteUrl || project.demoKey) && !draggingOverStage && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/22 to-black/15"
                  />
                  <div className="absolute inset-0 flex items-center justify-center p-4">
                    {project.websiteUrl ? (
                      <a
                        href={project.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-[14.5px] sm:text-[16px] font-extrabold tracking-[-0.01em] shadow-[0_18px_44px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all hover:scale-105 active:scale-95 ${
                          isGame
                            ? 'bg-gradient-to-r from-[#FDE68A] via-[#FBBF24] to-[#F59E0B] text-[#110C02]'
                            : 'bg-white text-[#090D16] hover:bg-[#E0F2FE]'
                        }`}
                      >
                        {isGame ? (
                          <Play className="w-4.5 h-4.5 sm:w-5 sm:h-5 fill-current shrink-0" />
                        ) : (
                          <ExternalLink className="w-4.5 h-4.5 sm:w-5 sm:h-5 shrink-0" />
                        )}
                        <span>{isGame ? 'Play Game' : 'Open App'}</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setMode('interactive')}
                        className={`inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-[14.5px] sm:text-[16px] font-extrabold tracking-[-0.01em] shadow-[0_18px_44px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all hover:scale-105 active:scale-95 ${
                          isGame
                            ? 'bg-gradient-to-r from-[#FDE68A] via-[#FBBF24] to-[#F59E0B] text-[#110C02]'
                            : 'bg-white text-[#090D16] hover:bg-[#E0F2FE]'
                        }`}
                      >
                        <Play className="w-4.5 h-4.5 sm:w-5 sm:h-5 fill-current shrink-0" />
                        <span>{isGame ? 'Play Game' : 'Open App'}</span>
                      </button>
                    )}
                  </div>
                </>
              )}

              {draggingOverStage && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <p className="text-base font-medium text-white">
                    Drop image to update cover
                  </p>
                </div>
              )}
            </div>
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
              <div className="flex items-center justify-between gap-4">
                <h3
                  className={`font-display text-[16px] font-bold ${
                    isGame ? 'text-white' : 'text-[#0F111A] dark:text-white'
                  }`}
                >
                  Original single prompt
                </h3>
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
              <p
                className={`font-mono text-[13.5px] leading-relaxed border rounded-xl p-5 ${
                  isGame
                    ? 'text-[#E2E8F0] bg-[#040918]/75 border-white/[0.12]'
                    : 'text-[#09090B] dark:text-[#E4E4E7] bg-[#F4F4F5] dark:bg-[#08080A] border-[#E4E4E7] dark:border-white/[0.08]'
                }`}
              >
                {project.prompt}
              </p>
              <div
                className={`flex items-center gap-2 text-[13px] tabular-nums ${
                  isGame ? 'text-[#94A3B8]' : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                <span>{project.promptWords} words</span>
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
