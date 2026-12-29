import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Maximize2,
  Minimize2,
  Play,
  X,
} from 'lucide-react';
import { detectEmbedVideo, type ProjectMediaItem } from '../lib/media';
import { ProceduralVisual } from './ProceduralVisual';
import type { ProceduralVariant } from '../data/projects';

interface MediaGalleryProps {
  items: ProjectMediaItem[];
  title: string;
  isGame: boolean;
  websiteUrl?: string;
  proceduralVariant?: ProceduralVariant;
  hasDemo?: boolean;
  onPlayDemo?: () => void;
  onDropFile?: (file: File) => void;
}

export function MediaGallery({
  items,
  title,
  isGame,
  websiteUrl,
  proceduralVariant = 'monolith-grid',
  hasDemo = false,
  onPlayDemo,
  onDropFile,
}: MediaGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [imgErrorIds, setImgErrorIds] = useState<Set<string>>(() => new Set());
  const [draggingOver, setDraggingOver] = useState(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setImgErrorIds(new Set());
  }, [title, items.length]);

  const count = items.length;
  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const activeItem = items[safeIndex] ?? null;

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setFullscreen(false);
      } else if (e.key === 'ArrowLeft' && count > 1) {
        e.stopPropagation();
        setActiveIndex((prev) => (prev - 1 + count) % count);
      } else if (e.key === 'ArrowRight' && count > 1) {
        e.stopPropagation();
        setActiveIndex((prev) => (prev + 1) % count);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [fullscreen, count]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button, video, iframe')) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStartRef.current || count <= 1) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) setActiveIndex((prev) => (prev + 1) % count);
      else setActiveIndex((prev) => (prev - 1 + count) % count);
    }
  };

  const renderSlide = (item: ProjectMediaItem | null, isFullscreen: boolean) => {
    if (!item || (item.type === 'image' && imgErrorIds.has(item.id))) {
      return <ProceduralVisual variant={proceduralVariant} />;
    }

    if (item.type === 'video') {
      const videoInfo = detectEmbedVideo(item.url);
      if (videoInfo.kind === 'youtube' || videoInfo.kind === 'vimeo') {
        return (
          <iframe
            src={videoInfo.embedUrl}
            title={item.alt ?? `${title} video preview`}
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            className="w-full h-full border-0 bg-black"
          />
        );
      }
      return (
        <video
          src={videoInfo.embedUrl}
          poster={item.thumbnailUrl}
          controls
          muted
          playsInline
          preload="metadata"
          className={`w-full h-full ${isFullscreen ? 'object-contain' : 'object-cover'} bg-black`}
        />
      );
    }

    return (
      <img
        src={item.url}
        alt={item.alt ?? title}
        referrerPolicy="no-referrer"
        loading={isFullscreen ? 'eager' : 'lazy'}
        onError={() =>
          setImgErrorIds((prev) => {
            const next = new Set(prev);
            next.add(item.id);
            return next;
          })
        }
        className={`w-full h-full ${isFullscreen ? 'object-contain' : 'object-cover'}`}
      />
    );
  };

  const isVideoSlide = activeItem?.type === 'video';

  return (
    <div className="space-y-3">
      {/* Main Gallery Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onDragOver={
          onDropFile
            ? (e) => {
                e.preventDefault();
                setDraggingOver(true);
              }
            : undefined
        }
        onDragLeave={onDropFile ? () => setDraggingOver(false) : undefined}
        onDrop={
          onDropFile
            ? (e) => {
                e.preventDefault();
                setDraggingOver(false);
                const f = e.dataTransfer.files?.[0];
                if (f) onDropFile(f);
              }
            : undefined
        }
        style={{ touchAction: 'pan-y' }}
        className={`relative rounded-xl overflow-hidden border aspect-[16/9] transition-colors select-none ${
          isGame ? 'bg-[#040814]' : 'bg-[#F4F4F5] dark:bg-[#08080A]'
        } ${
          draggingOver
            ? 'border-white/60 ring-2 ring-white/25'
            : isGame
              ? 'border-white/[0.12] shadow-[0_22px_54px_-18px_rgba(0,0,0,0.8)]'
              : 'border-[#E4E4E7] dark:border-white/[0.09]'
        }`}
      >
        {renderSlide(activeItem, false)}

        {/* Prominent central Play Game / Open App CTA over image slides */}
        {!isVideoSlide && (websiteUrl || hasDemo) && !draggingOver && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/10"
            />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
              {websiteUrl ? (
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`pointer-events-auto inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-[14.5px] sm:text-[16px] font-extrabold tracking-[-0.01em] shadow-[0_18px_44px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all hover:scale-105 active:scale-95 ${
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
                  onClick={onPlayDemo}
                  className={`pointer-events-auto inline-flex items-center gap-2.5 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-[14.5px] sm:text-[16px] font-extrabold tracking-[-0.01em] shadow-[0_18px_44px_-10px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all hover:scale-105 active:scale-95 ${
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

        {/* Prev / Next arrows for multi-media galleries */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
              aria-label="Previous media"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
              aria-label="Next media"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Counter & Fullscreen toggle */}
        <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
          {count > 1 && (
            <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white tabular-nums">
              {safeIndex + 1} / {count}
            </span>
          )}
          {activeItem && (
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              aria-label="View fullscreen"
              className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {draggingOver && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <p className="text-base font-medium text-white">Drop image to update cover</p>
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {count > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {items.map((item, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show media ${idx + 1}`}
                aria-current={active ? 'true' : undefined}
                className={`relative shrink-0 w-24 sm:w-28 aspect-[16/10] rounded-lg overflow-hidden border transition-all bg-[#060B17] ${
                  active
                    ? 'border-[#38BDF8] ring-2 ring-[#38BDF8]/40 opacity-100'
                    : isGame
                      ? 'border-white/15 opacity-65 hover:opacity-100'
                      : 'border-[#E2E8F0] dark:border-white/15 opacity-70 hover:opacity-100'
                }`}
              >
                {item.type === 'image' ? (
                  <img
                    src={item.url}
                    alt={item.alt ?? `${title} thumbnail ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 text-white bg-[#0B1221]">
                    <Film className="w-4 h-4 text-[#7DD3FC]" />
                    <span className="text-[10px] font-semibold">Video</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {fullscreen && activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} fullscreen media`}
          onClick={() => setFullscreen(false)}
          className="fixed inset-0 z-[70] bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
        >
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
            {count > 1 && (
              <span className="px-3 py-1.5 rounded-full bg-white/10 text-white text-[12px] font-semibold tabular-nums">
                {safeIndex + 1} / {count}
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFullscreen(false);
              }}
              aria-label="Exit fullscreen"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFullscreen(false);
              }}
              aria-label="Close fullscreen view"
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            className="relative w-full max-w-6xl h-[75vh] flex items-center justify-center"
          >
            {renderSlide(activeItem, true)}
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev - 1 + count) % count);
                }}
                aria-label="Previous media"
                className="fixed left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((prev) => (prev + 1) % count);
                }}
                aria-label="Next media"
                className="fixed right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
