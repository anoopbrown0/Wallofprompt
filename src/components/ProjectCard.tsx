import { useEffect, useRef, useState } from 'react';
import { Bookmark, Heart, ImagePlus, Play } from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { processCoverImageFile } from '../lib/imageUpload';
import { ProceduralVisual } from './ProceduralVisual';

interface ProjectCardProps {
  project: ShowcaseProject;
  isSaved: boolean;
  isLiked?: boolean;
  likeCount?: number;
  canEditImage?: boolean;
  onToggleSave: (id: string) => void;
  onToggleLike?: (id: string) => void;
  onOpen: (project: ShowcaseProject) => void;
  onUpdateImage?: (id: string, dataUrl: string | null) => Promise<void>;
}

const AVATAR_TONES = [
  'bg-[#0F172A] text-white',
  'bg-[#0F766E] text-white',
  'bg-[#1D4ED8] text-white',
  'bg-[#334155] text-white',
  'bg-[#4338CA] text-white',
  'bg-[#1E3A8A] text-white',
];

function formatHandle(author: string): string {
  const cleaned = author.trim().replace(/^@+/, '').replace(/\s+/g, '');
  return `@${cleaned || 'creator'}`;
}

function getToneIndex(str: string): number {
  let sum = 0;
  for (let i = 0; i < str.length; i++) sum += str.charCodeAt(i);
  return sum % AVATAR_TONES.length;
}

function formatCompactCount(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return value.toLocaleString();
}

export function ProjectCard({
  project,
  isSaved,
  isLiked = false,
  likeCount,
  canEditImage = false,
  onToggleSave,
  onToggleLike,
  onOpen,
  onUpdateImage,
}: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setUploadError('');
  }, [project.imageUrl]);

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

  const initial = (project.author.trim()[0] || 'C').toUpperCase();
  const avatarTone = AVATAR_TONES[getToneIndex(project.author)];

  return (
    <article
      onClick={() => onOpen(project)}
      className="group cursor-pointer flex flex-col gap-0 sm:gap-2.5 border border-black/[0.06] dark:border-white/[0.07] sm:border-0 bg-white dark:bg-[#060913] sm:bg-transparent"
    >
      <div className="relative aspect-[16/10] w-full rounded-none sm:rounded-2xl overflow-hidden bg-[#F1F5F9] dark:bg-[#0F172A]">
        {project.imageUrl && !imgFailed ? (
          <img
            src={project.imageUrl}
            alt={project.imageAlt ?? project.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <ProceduralVisual
            variant={project.proceduralVariant ?? 'monolith-grid'}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(project.id);
          }}
          aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
          aria-pressed={isSaved}
          className={`absolute top-2 right-2 sm:top-2.5 sm:right-2.5 w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center backdrop-blur-md transition-colors ${
            isSaved
              ? 'bg-[#090D16]/85 text-white'
              : 'bg-black/25 hover:bg-black/50 text-white'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {project.category === 'Game' && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 via-black/25 to-transparent"
            />
            <span
              className="absolute bottom-2 left-2 sm:bottom-2.5 sm:left-2.5 inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[10.5px] sm:text-[11.5px] font-semibold text-white tabular-nums"
              aria-label={`${(project.plays ?? 0).toLocaleString()} plays`}
            >
              <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current opacity-90 shrink-0" aria-hidden="true" />
              <span>{formatCompactCount(project.plays ?? 0)}</span>
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike?.(project.id);
              }}
              aria-label={isLiked ? `Unlike ${project.title}` : `Like ${project.title}`}
              aria-pressed={isLiked}
              className={`absolute bottom-2 right-2 sm:bottom-2.5 sm:right-2.5 inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full backdrop-blur-md border text-[10.5px] sm:text-[11.5px] font-semibold tabular-nums transition-all active:scale-95 ${
                isLiked
                  ? 'bg-rose-500/90 border-rose-300/70 text-white shadow-[0_4px_14px_-4px_rgba(244,63,94,0.85)]'
                  : 'bg-black/50 hover:bg-black/70 border-white/15 text-white'
              }`}
            >
              <Heart
                className={`w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 ${isLiked ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{formatCompactCount(likeCount ?? (isLiked ? 1 : 0))}</span>
            </button>
          </>
        )}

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
              title={project.imageUrl ? 'Replace cover image' : 'Add cover image'}
              aria-label={project.imageUrl ? `Replace ${project.title} image` : `Add ${project.title} image`}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="absolute top-2.5 left-2.5 w-8 h-8 rounded-lg flex items-center justify-center bg-black/40 hover:bg-black/65 text-white backdrop-blur-md transition-colors disabled:opacity-50"
            >
              <ImagePlus className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      <div className="space-y-1 sm:space-y-1.5 min-w-0 px-2.5 pt-2 pb-2.5 sm:px-0.5 sm:pt-0 sm:pb-0">
        <h3 className="font-display text-[13.5px] sm:text-[15.5px] font-bold tracking-[-0.02em] leading-snug text-[#0A0F1D] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-[#69C8FF] transition-colors truncate">
          {project.title}
        </h3>

        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <span
            className={`w-4.5 h-4.5 sm:w-5.5 sm:h-5.5 rounded-full inline-flex items-center justify-center text-[9px] sm:text-[10px] font-bold shrink-0 ${avatarTone}`}
            aria-hidden="true"
          >
            {initial}
          </span>
          <span className="text-[11.5px] sm:text-[12.5px] text-[#475569] dark:text-[#94A3B8] font-medium truncate">
            {formatHandle(project.author)}
          </span>
        </div>

        {uploadError && (
          <p className="text-[11.5px] text-rose-600 dark:text-rose-400" role="alert">
            {uploadError}
          </p>
        )}
      </div>
    </article>
  );
}
