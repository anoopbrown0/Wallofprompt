import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  ExternalLink,
  Heart,
  ImagePlus,
  Images,
  MoreVertical,
  Pencil,
  Play,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { ShowcaseProject } from '../data/projects';
import { processCoverImageFile } from '../lib/imageUpload';
import { ProceduralVisual } from './ProceduralVisual';

interface ProjectCardProps {
  project: ShowcaseProject;
  isSaved: boolean;
  isLiked?: boolean;
  likeCount?: number;
  canEditImage?: boolean;
  isSiteOwner?: boolean;
  cardScale?: number;
  onToggleSave: (id: string) => void;
  onToggleLike?: (id: string) => void;
  onOpen: (project: ShowcaseProject) => void;
  onUpdateImage?: (id: string, dataUrl: string | null) => Promise<void>;
  onAdminSetRank?: (slot: 1 | 2 | 3, projectId: string) => void;
  onAdminEdit?: (project: ShowcaseProject) => void;
  onAdminDelete?: (project: ShowcaseProject) => void;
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

export function formatCompactCount(value: number): string {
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
  isSiteOwner = false,
  cardScale = 1,
  onToggleSave,
  onToggleLike,
  onOpen,
  onUpdateImage,
  onAdminSetRank,
  onAdminEdit,
  onAdminDelete,
}: ProjectCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
    setUploadError('');
  }, [project.imageUrl]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        (!menuRef.current || !menuRef.current.contains(target)) &&
        (!sheetRef.current || !sheetRef.current.contains(target))
      ) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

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

  const isGame = project.category === 'Game';
  const actionLabel = isGame ? 'Play' : 'Open App';
  const totalLikes =
    typeof likeCount === 'number'
      ? likeCount
      : (project.likes ?? 0) + (isLiked ? 1 : 0);
  const initial = (project.author.trim()[0] || 'C').toUpperCase();
  const avatarTone = AVATAR_TONES[getToneIndex(project.author)];
  const mediaCount = project.media?.length ?? 0;

  return (
    <article
      onClick={() => onOpen(project)}
      style={cardScale !== 1 ? { transformOrigin: 'top center', fontSize: `${Math.round(cardScale * 100)}%` } : undefined}
      className="group relative cursor-pointer flex flex-col min-w-0 gap-2 rounded-xl sm:rounded-2xl border border-black/[0.06] dark:border-white/[0.08] sm:border-0 bg-white dark:bg-[#060913] sm:bg-transparent overflow-visible transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/10] w-full rounded-t-xl sm:rounded-xl lg:rounded-2xl overflow-hidden bg-[#F1F5F9] dark:bg-[#0F172A] shadow-none sm:shadow-[0_6px_18px_-14px_rgba(15,23,42,0.28)]">
        {project.imageUrl && !imgFailed ? (
          <img
            src={project.imageUrl}
            alt={project.imageAlt ?? project.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        ) : (
          <ProceduralVisual
            variant={project.proceduralVariant ?? 'monolith-grid'}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        )}

        {/* Subtle desktop hover scrim + prominent centered Play / Open App button */}
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-0 bg-[#040917]/42 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200"
        />
        <div className="hidden lg:flex pointer-events-none absolute inset-0 items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-200 translate-y-1 group-hover:translate-y-0">
          {project.websiteUrl ? (
            <a
              href={project.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label={`${actionLabel} ${project.title}`}
              className={`pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-bold shadow-[0_10px_28px_-8px_rgba(0,0,0,0.75)] backdrop-blur-md transition-transform active:scale-95 hover:scale-105 whitespace-nowrap ${
                isGame
                  ? 'bg-gradient-to-r from-[#FDE68A] via-[#FBBF24] to-[#F59E0B] text-[#110C02]'
                  : 'bg-white text-[#090D16] hover:bg-[#E0F2FE]'
              }`}
            >
              {isGame ? (
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              ) : (
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{actionLabel}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpen(project);
              }}
              aria-label={`${actionLabel} ${project.title}`}
              className={`pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12.5px] font-bold shadow-[0_10px_28px_-8px_rgba(0,0,0,0.75)] backdrop-blur-md transition-transform active:scale-95 hover:scale-105 whitespace-nowrap ${
                isGame
                  ? 'bg-gradient-to-r from-[#FDE68A] via-[#FBBF24] to-[#F59E0B] text-[#110C02]'
                  : 'bg-white text-[#090D16] hover:bg-[#E0F2FE]'
              }`}
            >
              {isGame ? (
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              ) : (
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{actionLabel}</span>
            </button>
          )}
        </div>

        {/* Media gallery count pill */}
        {mediaCount > 1 && (
          <span className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-semibold border border-white/15 tabular-nums">
            <Images className="w-2.5 h-2.5" />
            {mediaCount}
          </span>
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
              className="absolute top-2 left-2 z-10 w-7 h-7 rounded-lg flex items-center justify-center bg-black/45 hover:bg-black/70 text-white backdrop-blur-md transition-colors disabled:opacity-50"
            >
              <ImagePlus className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Top-right controls placed outside overflow-hidden frame so admin menu is never clipped */}
      <div className="absolute top-2 right-2 z-20 flex items-center gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(project.id);
          }}
          aria-label={isSaved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
          aria-pressed={isSaved}
          className={`w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-lg flex items-center justify-center backdrop-blur-md transition-colors ${
            isSaved
              ? 'bg-[#090D16]/88 text-[#FBBF24] border border-[#FBBF24]/40'
              : 'bg-black/35 hover:bg-black/60 text-white border border-white/15'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {isSiteOwner && (onAdminSetRank || onAdminEdit || onAdminDelete) && (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-label={`Manage ${project.title}`}
              aria-expanded={menuOpen}
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              }}
              className="w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-lg flex items-center justify-center bg-black/60 hover:bg-black/85 active:scale-95 text-white border border-white/25 backdrop-blur-md transition-all"
            >
              <MoreVertical className="w-3.5 h-3.5" />
            </button>

            {/* Desktop & tablet anchored dropdown */}
            {menuOpen && (
              <div
                role="menu"
                onClick={(e) => e.stopPropagation()}
                className="hidden md:block absolute right-0 mt-1.5 w-44 rounded-xl bg-[#0B1221]/96 backdrop-blur-xl border border-white/18 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.85)] py-1.5 text-[12.5px] font-medium text-white z-40"
              >
                {onAdminSetRank && (
                  <>
                    {[1, 2, 3].map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onAdminSetRank(slot as 1 | 2 | 3, project.id);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-white/10 transition-colors"
                      >
                        <Trophy className="w-3.5 h-3.5 text-[#E5C158] shrink-0" />
                        <span>Set as Rank {slot}</span>
                      </button>
                    ))}
                    <div className="my-1 border-t border-white/10" />
                  </>
                )}
                {onAdminEdit && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onAdminEdit(project);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-white/10 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5 text-[#7DD3FC] shrink-0" />
                    <span>Edit details</span>
                  </button>
                )}
                {onAdminDelete && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onAdminDelete(project);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-rose-300 hover:bg-rose-500/20 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Delete {isGame ? 'game' : 'app'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mobile bottom-sheet action menu (portal so never clipped by grids or card bounds) */}
      {isSiteOwner && menuOpen && typeof document !== 'undefined' &&
        createPortal(
          <div
            className="md:hidden fixed inset-0 z-[75] flex items-end justify-center bg-black/65 backdrop-blur-sm p-3"
            role="dialog"
            aria-modal="true"
            aria-label={`Manage ${project.title}`}
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(false);
            }}
          >
            <div
              ref={sheetRef}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-[#0B1221] border border-white/18 text-white shadow-[0_-12px_40px_rgba(0,0,0,0.75)] overflow-hidden pb-[env(safe-area-inset-bottom)]"
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
                <span className="font-display text-[14.5px] font-bold truncate">
                  {project.title}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close card actions"
                  className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-2 space-y-1 text-[14px] font-medium">
                {onAdminSetRank && (
                  <>
                    {[1, 2, 3].map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onAdminSetRank(slot as 1 | 2 | 3, project.id);
                        }}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left hover:bg-white/10 active:bg-white/15 transition-colors"
                      >
                        <Trophy className="w-4 h-4 text-[#E5C158] shrink-0" />
                        <span>Set as Rank {slot}</span>
                      </button>
                    ))}
                    <div className="my-1 border-t border-white/10" />
                  </>
                )}
                {onAdminEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onAdminEdit(project);
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left hover:bg-white/10 active:bg-white/15 transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-[#7DD3FC] shrink-0" />
                    <span>Edit details &amp; banner</span>
                  </button>
                )}
                {onAdminDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onAdminDelete(project);
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-rose-300 hover:bg-rose-500/20 active:bg-rose-500/25 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span>Delete {isGame ? 'game' : 'app'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Minimal card metadata: Title, Creator, and always-visible Plays + Likes */}
      <div className="space-y-1 min-w-0 px-2.5 pb-2.5 sm:px-0.5 sm:pb-0">
        <h3 className="font-display text-[13px] sm:text-[13.5px] font-bold tracking-[-0.02em] leading-snug text-[#0A0F1D] dark:text-white group-hover:text-[#1D4ED8] dark:group-hover:text-[#FBBF24] transition-colors truncate">
          {project.title}
        </h3>

        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full inline-flex items-center justify-center text-[8.5px] sm:text-[9.5px] font-bold shrink-0 ${avatarTone}`}
            aria-hidden="true"
          >
            {initial}
          </span>
          <span className="text-[11px] sm:text-[11.5px] text-[#475569] dark:text-[#94A3B8] font-medium truncate">
            {formatHandle(project.author)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] sm:text-[11.5px] text-[#64748B] dark:text-[#94A3B8] tabular-nums">
          <span
            className="inline-flex items-center gap-1 min-w-0"
            aria-label={`${(project.plays ?? 0).toLocaleString()} plays`}
          >
            <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current opacity-85 shrink-0" aria-hidden="true" />
            <span className="font-semibold truncate">
              {formatCompactCount(project.plays ?? 0)}
            </span>
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLike?.(project.id);
            }}
            aria-label={isLiked ? `Unlike ${project.title}` : `Like ${project.title}`}
            aria-pressed={isLiked}
            className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 -mr-1 transition-colors ${
              isLiked
                ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15'
                : 'hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/70 dark:hover:bg-rose-500/10'
            }`}
          >
            <Heart
              className={`w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0 ${isLiked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span className="font-semibold">
              {formatCompactCount(totalLikes)}
            </span>
          </button>
        </div>

        {uploadError && (
          <p className="text-[11px] text-rose-600 dark:text-rose-400" role="alert">
            {uploadError}
          </p>
        )}
      </div>
    </article>
  );
}
