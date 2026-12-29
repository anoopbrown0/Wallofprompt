import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Film,
  ImagePlus,
  Link2,
  Star,
  Trash2,
} from 'lucide-react';
import { processGalleryImageFile } from '../lib/imageUpload';
import { isSafeHttpUrl, MAX_MEDIA_ITEMS, type ProjectMediaItem } from '../lib/media';

interface MediaManagerProps {
  items: ProjectMediaItem[];
  onChange: (next: ProjectMediaItem[]) => void;
  dark?: boolean;
}

export function MediaManager({ items, onChange, dark = false }: MediaManagerProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlType, setUrlType] = useState<'image' | 'video'>('image');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remainingSlots = MAX_MEDIA_ITEMS - items.length;
    if (remainingSlots <= 0) {
      setError(`You can attach up to ${MAX_MEDIA_ITEMS} media items per entry.`);
      return;
    }

    setBusy(true);
    setError('');
    try {
      const additions: ProjectMediaItem[] = [];
      let totalDataChars = items
        .filter((i) => i.url.startsWith('data:image/'))
        .reduce((sum, i) => sum + i.url.length, 0);

      for (const file of Array.from(files).slice(0, remainingSlots)) {
        if (file.type.startsWith('video/')) {
          setError(
            'For reliable cross-device playback, add videos via HTTPS link (MP4, WebM, YouTube, or Vimeo) below.'
          );
          continue;
        }
        const dataUrl = await processGalleryImageFile(file);
        if (totalDataChars + dataUrl.length > 680000) {
          setError('Reached storage limit for uploaded screenshots. Add extra images as HTTPS URLs.');
          break;
        }
        totalDataChars += dataUrl.length;
        additions.push({
          id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          type: 'image',
          url: dataUrl,
          alt: file.name.replace(/\.[^.]+$/, '').slice(0, 120),
          isCover: items.length === 0 && additions.length === 0,
        });
      }

      if (additions.length > 0) {
        onChange([...items, ...additions]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process one of the selected images.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (items.length >= MAX_MEDIA_ITEMS) {
      setError(`Maximum ${MAX_MEDIA_ITEMS} media items reached.`);
      return;
    }
    if (!isSafeHttpUrl(trimmed)) {
      setError('Enter a valid http:// or https:// media URL (under 500 characters).');
      return;
    }
    setError('');
    const hasImageCover = items.some((i) => i.isCover && i.type === 'image');
    const nextItem: ProjectMediaItem = {
      id: `${urlType}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: urlType,
      url: trimmed,
      ...(urlType === 'image' && !hasImageCover ? { isCover: true } : {}),
    };
    onChange([...items, nextItem]);
    setUrlInput('');
  };

  const handleSetCover = (id: string) => {
    onChange(
      items.map((item) => ({
        ...item,
        isCover: item.id === id && item.type === 'image',
      }))
    );
  };

  const handleRemove = (id: string) => {
    const next = items.filter((item) => item.id !== id);
    if (next.length > 0 && !next.some((i) => i.isCover && i.type === 'image')) {
      const firstImgIdx = next.findIndex((i) => i.type === 'image');
      if (firstImgIdx >= 0) {
        next[firstImgIdx] = { ...next[firstImgIdx], isCover: true };
      }
    }
    onChange(next);
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const inputCls = dark
    ? 'bg-[#040914] border-white/15 text-white placeholder:text-[#64748B] focus:border-[#38BDF8]'
    : 'bg-[#F4F4F5] dark:bg-[#08080A] border-[#E4E4E7] dark:border-white/[0.12] text-[#09090B] dark:text-white placeholder:text-[#71717A] focus:border-[#09090B] dark:focus:border-white/40';

  const labelCls = dark ? 'text-[#CBD5E1]' : 'text-[#1E293B] dark:text-[#CBD5E1]';
  const mutedCls = dark ? 'text-[#94A3B8]' : 'text-[#64748B] dark:text-[#94A3B8]';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 text-[12.5px]">
        <span className={`font-semibold ${labelCls}`}>
          Screenshots &amp; videos ({items.length}/{MAX_MEDIA_ITEMS})
        </span>
        <span className={mutedCls}>Pick cover · Reorder · Add video links</span>
      </div>

      {/* File upload zone */}
      <input
        ref={fileRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
        onChange={(e) => void handleFilesSelected(e.target.files)}
        className="sr-only"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy || items.length >= MAX_MEDIA_ITEMS}
          onClick={() => fileRef.current?.click()}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-[12.5px] font-semibold transition-colors disabled:opacity-50 ${
            dark
              ? 'bg-white/10 hover:bg-white/15 border-white/15 text-white'
              : 'bg-white dark:bg-[#0B1221] hover:bg-[#F8FAFC] dark:hover:bg-white/10 border-[#E2E8F0] dark:border-white/15 text-[#090D16] dark:text-white'
          }`}
        >
          <ImagePlus className="w-4 h-4" />
          <span>{busy ? 'Optimizing...' : 'Upload screenshots'}</span>
        </button>

        {/* Add URL (Image or Video) */}
        <div className="flex-1 min-w-[230px] flex items-center gap-1.5">
          <select
            value={urlType}
            onChange={(e) => setUrlType(e.target.value as 'image' | 'video')}
            aria-label="Media URL type"
            className={`h-9 px-2 rounded-lg border text-[12px] font-semibold focus:outline-none ${inputCls}`}
          >
            <option value="image">Image URL</option>
            <option value="video">Video URL</option>
          </select>
          <input
            type="url"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              setError('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddUrl();
              }
            }}
            placeholder={urlType === 'video' ? 'MP4, YouTube or Vimeo URL' : 'https://.../screenshot.webp'}
            className={`flex-1 min-w-0 h-9 px-2.5 rounded-lg border text-[12.5px] focus:outline-none ${inputCls}`}
          />
          <button
            type="button"
            onClick={handleAddUrl}
            disabled={items.length >= MAX_MEDIA_ITEMS}
            className={`inline-flex items-center gap-1 h-9 px-3 rounded-lg text-[12px] font-bold transition-colors shrink-0 disabled:opacity-50 ${
              dark
                ? 'bg-[#1D6BFF] hover:bg-[#2563EB] text-white'
                : 'bg-[#090D16] dark:bg-white text-white dark:text-[#090D16] hover:opacity-90'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-[12px] text-rose-500 dark:text-rose-400" role="alert">
          {error}
        </p>
      )}

      {/* Ordered thumbnail grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {items.map((item, idx) => {
            const isCover = Boolean(item.isCover && item.type === 'image');
            return (
              <div
                key={item.id}
                className={`group relative rounded-xl overflow-hidden border transition-all ${
                  isCover
                    ? 'border-[#38BDF8] ring-2 ring-[#38BDF8]/30'
                    : dark
                      ? 'border-white/15 bg-[#040914]'
                      : 'border-[#E2E8F0] dark:border-white/15 bg-[#F8FAFC] dark:bg-[#0B1221]'
                }`}
              >
                <div className="relative aspect-[16/10] w-full bg-[#060B17] overflow-hidden flex items-center justify-center">
                  {item.type === 'image' ? (
                    <img
                      src={item.url}
                      alt={item.alt ?? `Screenshot ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-1 text-[#CBD5E1] px-2 text-center">
                      <Film className="w-5 h-5 text-[#7DD3FC]" />
                      <span className="text-[10px] font-semibold truncate max-w-full">
                        Video #{idx + 1}
                      </span>
                    </div>
                  )}

                  {isCover && (
                    <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#090D16]/85 text-[#FDE68A] border border-[#FBBF24]/40 text-[9.5px] font-bold">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      <span>Cover</span>
                    </span>
                  )}

                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/65 text-white text-[9.5px] font-mono tabular-nums">
                    {idx + 1}
                  </span>
                </div>

                {/* Actions bar */}
                <div className="flex items-center justify-between gap-1 px-1.5 py-1 bg-black/5 dark:bg-white/[0.03] border-t border-black/5 dark:border-white/[0.06]">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="Move media left"
                      className={`p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 ${labelCls}`}
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="Move media right"
                      className={`p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 disabled:opacity-30 ${labelCls}`}
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {item.type === 'image' && !isCover && (
                      <button
                        type="button"
                        onClick={() => handleSetCover(item.id)}
                        title="Set as cover image"
                        aria-label="Set as cover image"
                        className={`p-1 rounded hover:bg-[#38BDF8]/20 text-[10px] font-semibold ${labelCls}`}
                      >
                        <Star className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemove(item.id)}
                      title="Remove media"
                      aria-label="Remove media"
                      className="p-1 rounded text-rose-500 hover:bg-rose-500/15"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
