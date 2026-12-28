import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  ImagePlus,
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-black/75 dark:bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111115] border border-[#E4E4E7] dark:border-white/[0.12] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.88)] animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-7 py-4 bg-white/95 dark:bg-[#111115]/95 backdrop-blur-sm border-b border-[#E4E4E7] dark:border-white/[0.08]">
          <div className="flex items-center gap-2.5 text-[13px] text-[#71717A] dark:text-[#A1A1AA] tabular-nums min-w-0">
            <span className="text-[#09090B] dark:text-[#F4F4F5] font-semibold">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span>{project.genre ?? project.category}</span>
            {typeof project.plays === 'number' && project.plays > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{project.plays.toLocaleString()} plays</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.released}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous project"
              className="p-2 rounded-xl text-[#475569] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-white hover:bg-[#ECEFF8] dark:hover:bg-white/[0.08] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next project"
              className="p-2 rounded-xl text-[#475569] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-white hover:bg-[#ECEFF8] dark:hover:bg-white/[0.08] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onToggleSave(project.id)}
              aria-label={isSaved ? 'Remove bookmark' : 'Bookmark project'}
              aria-pressed={isSaved}
              className={`p-2 rounded-xl transition-colors ${
                isSaved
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
                className="p-2 rounded-xl text-[#475569] dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project viewer"
              className="p-2 rounded-xl text-[#475569] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-white hover:bg-[#ECEFF8] dark:hover:bg-white/[0.08] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="p-7 md:p-9 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <h2
                id="modal-project-title"
                className="font-display text-3xl md:text-4xl font-bold tracking-[-0.025em] text-[#0F111A] dark:text-white text-balance"
              >
                {project.title}
              </h2>
              <p className="text-[15.5px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {project.description}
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
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-[13.5px] font-medium rounded-xl border border-[#E4E4E7] dark:border-white/[0.14] text-[#09090B] dark:text-white hover:border-[#09090B]/40 dark:hover:border-white/[0.3] hover:bg-[#F4F4F5] dark:hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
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
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 text-[13.5px] font-medium rounded-xl text-[#64748B] dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px] font-bold rounded-xl bg-[#09090B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-white text-white dark:text-[#09090B] transition-all whitespace-nowrap shrink-0"
                >
                  Open Live Site
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              {project.demoKey && (
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#08080A] border border-[#E4E4E7] dark:border-white/[0.08] shrink-0">
                  <button
                    type="button"
                    onClick={() => setMode('interactive')}
                    className={`px-3.5 py-1.5 text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      mode === 'interactive'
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
                      mode === 'preview'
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
            <p className="text-[13px] text-rose-600 dark:text-rose-400" role="alert">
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
              className={`relative rounded-xl overflow-hidden border aspect-[16/9] bg-[#F4F4F5] dark:bg-[#08080A] transition-colors ${
                draggingOverStage
                  ? 'border-white/60 ring-2 ring-white/25'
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

              {draggingOverStage && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <p className="text-base font-medium text-white">
                    Drop image to update cover
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="grid md:grid-cols-[1.3fr_1fr] gap-8 pt-7 border-t border-[#E2E5F1] dark:border-white/[0.08]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-[16px] font-bold text-[#0F111A] dark:text-white">
                  Original single prompt
                </h3>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-medium rounded-xl border border-[#E4E4E7] dark:border-white/[0.14] text-[#3F3F46] dark:text-[#D4D4D8] hover:border-[#09090B]/40 dark:hover:border-white/[0.3] hover:text-[#09090B] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#10B981] dark:text-[#34D399]" />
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
              <p className="font-mono text-[13.5px] leading-relaxed text-[#09090B] dark:text-[#E4E4E7] bg-[#F4F4F5] dark:bg-[#08080A] border border-[#E4E4E7] dark:border-white/[0.08] rounded-xl p-5">
                {project.prompt}
              </p>
              <div className="flex items-center gap-2 text-[13px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                <span>{project.promptWords} words</span>
                <span aria-hidden="true">·</span>
                <span>Prompted by {project.author}</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-[16px] font-bold text-[#0F111A] dark:text-white">
                What shipped
              </h3>
              <ul className="space-y-3 text-[14.5px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {project.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="pb-3 border-b border-[#E2E5F1] dark:border-white/[0.08] last:border-b-0 last:pb-0"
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
