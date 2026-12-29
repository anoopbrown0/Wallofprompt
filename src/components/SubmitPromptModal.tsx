import { useEffect, useState } from 'react';
import { Globe, LogIn, X } from 'lucide-react';
import { countPromptWords, type ProjectCategory } from '../data/projects';
import { resolveCoverFromMedia, type ProjectMediaItem } from '../lib/media';
import {
  isValidWebsiteUrl,
  MAX_PROMPT_CHARS,
  MIN_SUBMISSION_PROMPT_WORDS,
  normalizeWebsiteUrl,
} from '../lib/submissions';
import { useAuth } from '../context/AuthContext';
import { MediaManager } from './MediaManager';

export interface SubmitProjectPayload {
  title: string;
  category: ProjectCategory;
  summary: string;
  prompt: string;
  promptWords: number;
  websiteUrl: string;
  authorName: string;
  coverImageData?: string;
  media?: ProjectMediaItem[];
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

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('App');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [author, setAuthor] = useState('');
  const [summary, setSummary] = useState('');
  const [prompt, setPrompt] = useState('');
  const [media, setMedia] = useState<ProjectMediaItem[]>([]);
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
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const wordCount = countPromptWords(prompt);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in with Google to publish your build.');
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
    if (wordCount < MIN_SUBMISSION_PROMPT_WORDS) {
      setError(`Please provide a detailed prompt of at least ${MIN_SUBMISSION_PROMPT_WORDS} words (currently ${wordCount}).`);
      return;
    }
    if (cleanPrompt.length > MAX_PROMPT_CHARS) {
      setError(`Prompt must be ${MAX_PROMPT_CHARS.toLocaleString()} characters or fewer.`);
      return;
    }

    const pickedCover = resolveCoverFromMedia(media);
    const coverImageData = pickedCover?.startsWith('data:image/') ? pickedCover : undefined;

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
        ...(media.length > 0 ? { media } : {}),
      });
      setSubmittedTitle(cleanTitle);
      setTitle('');
      setWebsiteUrl('');
      setSummary('');
      setPrompt('');
      setMedia([]);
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

            {/* Multiple media gallery upload */}
            <MediaManager items={media} onChange={setMedia} />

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
                <span
                  className={`tabular-nums font-semibold ${
                    wordCount >= MIN_SUBMISSION_PROMPT_WORDS
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  {wordCount} / {MIN_SUBMISSION_PROMPT_WORDS} words min
                </span>
              </div>
              <textarea
                rows={5}
                maxLength={MAX_PROMPT_CHARS}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  setError('');
                }}
                placeholder="Write or paste a detailed prompt (minimum 50 words) covering features, visual style, controls/interactions, and expected behavior..."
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
                disabled={submitting}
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
