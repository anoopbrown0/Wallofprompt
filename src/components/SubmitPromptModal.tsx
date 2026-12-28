import { useEffect, useRef, useState } from 'react';
import { Globe, ImagePlus, LogIn, Trash2, Upload, X } from 'lucide-react';
import { countPromptWords, type ProjectCategory } from '../data/projects';
import { processCoverImageFile } from '../lib/imageUpload';
import { isValidWebsiteUrl, normalizeWebsiteUrl } from '../lib/submissions';
import { useAuth } from '../context/AuthContext';

export interface SubmitProjectPayload {
  title: string;
  category: ProjectCategory;
  summary: string;
  prompt: string;
  promptWords: number;
  websiteUrl: string;
  authorName: string;
  coverImageData?: string;
}

interface SubmitPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: SubmitProjectPayload) => Promise<void>;
}

const CATEGORIES: ProjectCategory[] = ['Game', 'App', 'Dashboard'];

export function SubmitPromptModal({
  isOpen,
  onClose,
  onSubmit,
}: SubmitPromptModalProps) {
  const { user, signInWithGoogle, authError } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('App');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [author, setAuthor] = useState('');
  const [summary, setSummary] = useState('');
  const [prompt, setPrompt] = useState('');
  const [coverImageData, setCoverImageData] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  useEffect(() => {
    if (user?.displayName && !author) {
      setAuthor(user.displayName);
    }
  }, [user?.displayName, author]);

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

  useEffect(() => {
    if (!isOpen) {
      setError('');
      setSubmittedTitle(null);
      setSubmitting(false);
      setIsProcessingImage(false);
      setIsDraggingImage(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const wordCount = countPromptWords(prompt);

  const handleSelectedFile = async (file: File | null | undefined) => {
    if (!file) return;
    setError('');
    setIsProcessingImage(true);
    try {
      const dataUrl = await processCoverImageFile(file);
      setCoverImageData(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process the selected image.');
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in with Google to publish your build.');
      return;
    }
    if (isProcessingImage) {
      setError('Please wait for your image to finish optimizing.');
      return;
    }

    const cleanTitle = title.trim();
    const cleanSummary = summary.trim();
    const cleanPrompt = prompt.trim();
    const normalizedUrl = normalizeWebsiteUrl(websiteUrl);
    const cleanAuthor = (author.trim() || user.displayName || 'Creator').slice(0, 60);

    if (cleanTitle.length < 2 || cleanTitle.length > 80) {
      setError('Enter a project title between 2 and 80 characters.');
      return;
    }
    if (!isValidWebsiteUrl(normalizedUrl)) {
      setError('Enter a valid website, game, or app link (e.g. https://yourproject.app).');
      return;
    }
    if (cleanSummary.length < 10 || cleanSummary.length > 240) {
      setError('Add a concise one-sentence summary (10–240 characters).');
      return;
    }
    if (cleanPrompt.length < 10 || wordCount < 4) {
      setError('Include the verbatim prompt used to create your project.');
      return;
    }
    if (cleanPrompt.length > 1200) {
      setError('Prompt must be 1,200 characters or fewer.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        title: cleanTitle,
        category,
        summary: cleanSummary,
        prompt: cleanPrompt,
        promptWords: wordCount,
        websiteUrl: normalizedUrl,
        authorName: cleanAuthor,
        ...(coverImageData ? { coverImageData } : {}),
      });
      setSubmittedTitle(cleanTitle);
      setTitle('');
      setWebsiteUrl('');
      setSummary('');
      setPrompt('');
      setCoverImageData(null);
    } catch {
      setError('Could not save your submission right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 dark:bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111115] border border-[#E4E4E7] dark:border-white/[0.12] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.88)] animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-7 py-5 border-b border-[#E2E5F1] dark:border-white/[0.08]">
          <h2 id="submit-modal-title" className="font-display text-lg font-bold tracking-tight text-[#0F111A] dark:text-white">
            Submit your website, game, or app
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission form"
            className="p-2 -mr-2 rounded-xl text-[#475569] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-white hover:bg-[#ECEFF8] dark:hover:bg-white/[0.08] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedTitle ? (
          <div className="p-9 space-y-5 text-center">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F111A] dark:text-white">
              Published to Wall of Prompt
            </h3>
            <p className="text-[15px] text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto leading-relaxed">
              &ldquo;{submittedTitle}&rdquo; and its live link are now saved in the shared gallery
              and prompt index.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-[14px] font-bold rounded-xl bg-[#09090B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-white text-white dark:text-[#09090B] transition-all"
            >
              Return to Gallery
            </button>
          </div>
        ) : !user ? (
          <div className="p-9 space-y-5 text-center">
            <h3 className="font-display text-2xl font-bold tracking-tight text-[#0F111A] dark:text-white">
              Sign in to submit a build
            </h3>
            <p className="text-[15px] text-[#475569] dark:text-[#94A3B8] max-w-md mx-auto leading-relaxed">
              Log in with Google so you can publish your website, game, or app link and manage your
              submissions across devices.
            </p>
            {authError && (
              <p className="text-[13px] text-rose-600 dark:text-rose-400" role="alert">
                {authError}
              </p>
            )}
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-[14px] font-bold rounded-xl bg-[#09090B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-white text-white dark:text-[#09090B] transition-all"
              >
                <LogIn className="w-4 h-4" />
                Continue with Google
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="p-7 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="space-y-1.5 block">
                <span className="text-[13px] font-medium text-[#1E293B] dark:text-[#CBD5E1]">
                  Project title
                </span>
                <input
                  type="text"
                  maxLength={80}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. Meridian Clock"
                  className="w-full px-3.5 py-2.5 text-[14.5px] rounded-xl bg-[#F4F4F5] dark:bg-[#08080A] border border-[#E4E4E7] dark:border-white/[0.12] text-[#09090B] dark:text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#09090B] dark:focus:border-white/40"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-[13px] font-medium text-[#1E293B] dark:text-[#CBD5E1]">
                  Creator name
                </span>
                <input
                  type="text"
                  maxLength={60}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Your display name"
                  className="w-full px-3.5 py-2.5 text-[14.5px] rounded-xl bg-[#F4F4F5] dark:bg-[#08080A] border border-[#E4E4E7] dark:border-white/[0.12] text-[#09090B] dark:text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#09090B] dark:focus:border-white/40"
                />
              </label>
            </div>

            <label className="space-y-1.5 block">
              <span className="text-[13px] font-medium text-[#1E293B] dark:text-[#CBD5E1]">
                Website, game, or app link
              </span>
              <div className="relative">
                <Globe className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  inputMode="url"
                  maxLength={300}
                  value={websiteUrl}
                  onChange={(e) => {
                    setWebsiteUrl(e.target.value);
                    setError('');
                  }}
                  placeholder="https://your-project.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-[14.5px] rounded-xl bg-[#F4F4F5] dark:bg-[#08080A] border border-[#E4E4E7] dark:border-white/[0.12] text-[#09090B] dark:text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#09090B] dark:focus:border-white/40"
                />
              </div>
            </label>

            {/* Cover image upload */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-[#1E293B] dark:text-[#CBD5E1]">
                  Cover image (optional)
                </span>
                <span className="text-[#64748B] dark:text-[#94A3B8]">
                  JPG, PNG, or WebP
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                onChange={(e) => void handleSelectedFile(e.target.files?.[0])}
                className="sr-only"
              />

              {coverImageData ? (
                <div className="space-y-2.5">
                  <div className="relative rounded-xl overflow-hidden border border-[#E2E5F1] dark:border-white/[0.12] aspect-[16/9] bg-[#ECEFF8] dark:bg-[#0B0C14]">
                    <img
                      src={coverImageData}
                      alt="Selected cover preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-3 text-[13px]">
                    <button
                      type="button"
                      disabled={isProcessingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-xl border border-[#E2E5F1] dark:border-white/[0.14] text-[#0F111A] dark:text-white hover:bg-[#ECEFF8] dark:hover:bg-white/[0.08] transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Replace image
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoverImageData(null)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium rounded-xl text-[#64748B] dark:text-[#94A3B8] hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isProcessingImage}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingImage(true);
                  }}
                  onDragLeave={() => setIsDraggingImage(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingImage(false);
                    void handleSelectedFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`w-full rounded-xl border border-dashed px-5 py-6 text-center transition-colors flex flex-col items-center justify-center gap-2 ${
                    isDraggingImage
                      ? 'border-[#09090B] dark:border-white/60 bg-black/[0.04] dark:bg-white/[0.06]'
                      : 'border-[#D4D4D8] dark:border-white/[0.18] bg-[#F4F4F5] dark:bg-[#08080A] hover:border-[#09090B]/50 dark:hover:border-white/[0.36]'
                  }`}
                >
                  <ImagePlus className="w-5 h-5 text-[#18181B] dark:text-[#E4E4E7]" />
                  <span className="text-[14px] font-medium text-[#09090B] dark:text-white">
                    {isProcessingImage
                      ? 'Optimizing image...'
                      : 'Click to upload or drag an image here'}
                  </span>
                  <span className="text-[12.5px] text-[#71717A] dark:text-[#A1A1AA]">
                    Shown directly on the project card and viewer
                  </span>
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="text-[13px] font-medium text-[#18181B] dark:text-[#E4E4E7] block">
                Category
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F4F4F5] dark:bg-[#08080A] border border-[#E4E4E7] dark:border-white/[0.08]">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`py-2 text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap ${
                      category === cat
                        ? 'bg-[#09090B] dark:bg-[#F4F4F5] text-white dark:text-[#09090B]'
                        : 'text-[#52525B] dark:text-[#A1A1AA] hover:text-[#09090B] dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <label className="space-y-1.5 block">
              <span className="text-[13px] font-medium text-[#1E293B] dark:text-[#CBD5E1]">
                One-line summary
              </span>
              <input
                type="text"
                maxLength={240}
                value={summary}
                onChange={(e) => {
                  setSummary(e.target.value);
                  setError('');
                }}
                placeholder="What does the finished build let someone do?"
                className="w-full px-3.5 py-2.5 text-[14.5px] rounded-xl bg-[#F4F4F5] dark:bg-[#08080A] border border-[#E4E4E7] dark:border-white/[0.12] text-[#09090B] dark:text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#09090B] dark:focus:border-white/40"
              />
            </label>

            <label className="space-y-1.5 block">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-[#1E293B] dark:text-[#CBD5E1]">
                  Verbatim single prompt
                </span>
                <span className="text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                  {wordCount} words
                </span>
              </div>
              <textarea
                rows={4}
                maxLength={1200}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  setError('');
                }}
                placeholder="Paste the exact prompt used to generate the project..."
                className="w-full px-3.5 py-2.5 font-mono text-[13px] leading-relaxed rounded-xl bg-[#F4F4F5] dark:bg-[#08080A] border border-[#E4E4E7] dark:border-white/[0.12] text-[#09090B] dark:text-white placeholder:text-[#71717A] focus:outline-none focus:border-[#09090B] dark:focus:border-white/40 resize-none"
              />
            </label>

            {error && (
              <p className="text-[13px] text-rose-600 dark:text-rose-400" role="alert">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-[13.5px] font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F111A] dark:hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || isProcessingImage}
                className="px-6 py-2.5 text-[13.5px] font-bold rounded-xl bg-[#09090B] hover:bg-[#27272A] dark:bg-[#F4F4F5] dark:hover:bg-white disabled:opacity-60 text-white dark:text-[#09090B] transition-all whitespace-nowrap shrink-0"
              >
                {submitting ? 'Publishing...' : 'Publish to Gallery'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
