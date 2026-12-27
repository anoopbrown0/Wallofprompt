import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  ImagePlus,
  Play,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { processCoverImageFile } from '../lib/imageUpload';
import { ProceduralVisual } from './ProceduralVisual';

interface ProjectCardProps {
  project: ShowcaseProject;
  isSaved: boolean;
  canEditImage?: boolean;
  variant?: 'default' | 'spotlight';
  onToggleSave: (id: string) => void;
  onOpen: (project: ShowcaseProject) => void;
  onUpdateImage?: (id: string, dataUrl: string | null) => Promise<void>;
}

const AVATAR_TONES = [
  'bg-[#6842FF]/15 text-[#5230E0] dark:bg-[#6842FF]/25 dark:text-[#C4B5FD]',
  'bg-[#0EA5E9]/15 text-[#0369A1] dark:bg-[#0EA5E9]/22 dark:text-[#7DD3FC]',
  'bg-[#10B981]/15 text-[#047857] dark:bg-[#10B981]/22 dark:text-[#6EE7B7]',
  'bg-[#F59E0B]/15 text-[#B45309] dark:bg-[#F59E0B]/22 dark:text-[#FCD34D]',
  'bg-[#EC4899]/15 text-[#BE185D] dark:bg-[#EC4899]/22 dark:text-[#F9A8D4]',
  'bg-[#6366F1]/15 text-[#4338CA] dark:bg-[#6366F1]/25 dark:text-[#A5B4FC]',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

export function ProjectCard({
  project,
  isSaved,
  canEditImage = false,
  variant = 'default',
  onToggleSave,
  onOpen,
  onUpdateImage,
}: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setUploadError('');
  }, [project.imageUrl]);

  const handleCopyPrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(project.prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleCardImageSelected = async (file: File | null | undefined) => {
    if (!file || !onUpdateImage) return;
    setUploadingImage(true);
    setUploadError('');
    try {
      const dataUrl = await processCoverImageFile(file);
      await onUpdateImage(project.id, dataUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setUploadError(
        msg && !msg.startsWith('{')
          ? msg
          : 'Could not update image. Make sure you are signed in as the owner.'
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const avatarTone = getAvatarTone(project.author);
  const initials = getInitials(project.author);

  /* ---------------------------------------------------------------------- */
  /* Spotlight Tile (CrazyGames Featured Mosaic)                            */
  /* ---------------------------------------------------------------------- */
  if (variant === 'spotlight') {
    return (
      <article className="group relative h-full min-h-[260px] lg:min-h-[340px] rounded-[18px] overflow-hidden bg-[#151722] border border-white/[0.1] transition-all duration-200 hover:-translate-y-1 hover:border-[#8B6CFF]/80 hover:shadow-[0_24px_52px_-16px_rgba(104,66,255,0.5)]">
        <button
          type="button"
          onClick={() => onOpen(project)}
          className="absolute inset-0 w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8B6CFF]"
          aria-label={`Open ${project.title}`}
        >
          {project.imageUrl && !imgFailed ? (
            <img
              src={project.imageUrl}
              alt={project.imageAlt ?? project.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
            />
          ) : (
            <ProceduralVisual
              variant={project.proceduralVariant ?? 'monolith-grid'}
              className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
            />
          )}
          {/* Measured dark scrim guaranteeing crisp contrast over vibrant game art */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#090A12]/94 via-[#090A12]/42 to-[#090A12]/10" />
        </button>

        {/* Top-right save button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(project.id);
          }}
          aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
          aria-pressed={isSaved}
          className={`absolute top-4 right-4 z-10 w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            isSaved
              ? 'bg-[#6842FF] text-white'
              : 'bg-black/45 hover:bg-black/65 text-white border border-white/15'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom overlay lockup */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6 md:p-7 flex flex-col gap-3">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-white/80 tabular-nums">
              <span className="text-[#A78BFA]">Featured build</span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.promptWords}w prompt</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] leading-tight text-white text-balance">
              {project.title}
            </h2>
            <p className="text-[14px] text-white/80 leading-relaxed line-clamp-2 max-w-lg">
              {project.summary}
            </p>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onOpen(project)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px] font-semibold rounded-xl bg-[#6842FF] hover:bg-[#7C5CFF] text-white shadow-[0_8px_24px_-6px_rgba(104,66,255,0.65)] transition-all whitespace-nowrap shrink-0"
            >
              {project.demoKey ? (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Play Now
                </>
              ) : (
                <>
                  View Build
                  <ArrowUpRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={(e) => void handleCopyPrompt(e)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium rounded-xl bg-white/12 hover:bg-white/22 text-white backdrop-blur-md border border-white/18 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#6EE7B7]" />
                  <span>Copied prompt</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy prompt</span>
                </>
              )}
            </button>

            {project.websiteUrl && (
              <a
                href={project.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-medium rounded-xl bg-white/12 hover:bg-white/22 text-white backdrop-blur-md border border-white/18 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Visit live</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </article>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Standard CrazyGames-Inspired High-End Game Card                        */
  /* ---------------------------------------------------------------------- */
  return (
    <article className="group flex flex-col h-full rounded-[16px] bg-white/95 dark:bg-[#151722]/92 backdrop-blur-sm border border-[#E2E5F1] dark:border-white/[0.08] transition-all duration-200 hover:-translate-y-1 hover:border-[#6842FF]/75 dark:hover:border-[#8B6CFF]/80 hover:shadow-[0_18px_40px_-14px_rgba(104,66,255,0.28)] dark:hover:shadow-[0_20px_44px_-14px_rgba(104,66,255,0.44)] overflow-hidden">
      {/* Edge-to-edge rich visual stage */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#ECEFF8] dark:bg-[#1B1E2E]">
        <button
          type="button"
          onClick={() => onOpen(project)}
          className="relative w-full h-full block text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8B6CFF]"
          aria-label={`Open ${project.title}`}
        >
          {project.imageUrl && !imgFailed ? (
            <img
              src={project.imageUrl}
              alt={project.imageAlt ?? project.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
            />
          ) : (
            <ProceduralVisual
              variant={project.proceduralVariant ?? 'monolith-grid'}
              className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
            />
          )}

          {/* Soft vignette at bottom edge for seamless dark-card blending */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

          {/* Centered glowing Play / Open trigger on hover (CrazyGames signature) */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 scale-90 group-hover:scale-100 pointer-events-none">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#6842FF] text-white text-[13px] font-semibold shadow-[0_10px_28px_-4px_rgba(104,66,255,0.75)]">
              {project.demoKey ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Play
                </>
              ) : (
                <>
                  Open
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </>
              )}
            </span>
          </div>
        </button>

        {/* Top-right save button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(project.id);
          }}
          aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
          aria-pressed={isSaved}
          className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-xl flex items-center justify-center backdrop-blur-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
            isSaved
              ? 'bg-[#6842FF] text-white opacity-100 shadow-[0_4px_14px_rgba(104,66,255,0.5)]'
              : 'bg-black/45 hover:bg-black/70 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 border border-white/15'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Sleek Card Footer Body */}
      <div className="p-4 flex flex-col flex-1 gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            aria-hidden="true"
            className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-[11.5px] font-bold tracking-[-0.02em] ${avatarTone}`}
          >
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onOpen(project)}
              className="block w-full text-left min-w-0 group/title focus-visible:outline-none"
            >
              <h3 className="font-display text-[16.5px] font-bold tracking-[-0.02em] leading-snug text-[#0F111A] dark:text-[#F8FAFC] group-hover/title:text-[#6842FF] dark:group-hover/title:text-[#A78BFA] transition-colors truncate">
                {project.title}
              </h3>
            </button>
            <div className="flex items-center gap-1.5 text-[12.5px] text-[#64748B] dark:text-[#94A3B8] tabular-nums truncate">
              <span className="truncate">{project.author}</span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.promptWords}w</span>
              {project.demoKey && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#6842FF] dark:text-[#38BDF8] font-medium">Playable</span>
                </>
              )}
            </div>
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-[#475569] dark:text-[#94A3B8] line-clamp-1">
          {project.summary}
        </p>

        {/* Action row */}
        <div className="mt-auto pt-3 border-t border-[#ECEFF8] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onOpen(project)}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#0F111A] dark:text-[#F8FAFC] hover:text-[#6842FF] dark:hover:text-[#A78BFA] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{project.demoKey ? 'Play' : 'View'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={(e) => void handleCopyPrompt(e)}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#10B981] dark:text-[#34D399]" />
                  <span className="text-[#10B981] dark:text-[#34D399]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy prompt</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {canEditImage && onUpdateImage && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  onChange={(e) => void handleCardImageSelected(e.target.files?.[0])}
                  className="sr-only"
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#6842FF] dark:hover:text-[#A78BFA] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>
                    {uploadingImage
                      ? 'Saving...'
                      : project.imageUrl
                        ? 'Replace'
                        : 'Add image'}
                  </span>
                </button>
              </>
            )}

            {project.websiteUrl && (
              <a
                href={project.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#6842FF] dark:text-[#A78BFA] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Visit</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {uploadError && (
          <p className="text-[12px] text-rose-600 dark:text-rose-400" role="alert">
            {uploadError}
          </p>
        )}
      </div>
    </article>
  );
}
