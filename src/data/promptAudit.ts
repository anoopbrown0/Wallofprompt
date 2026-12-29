export type PromptSource = 'creator' | 'ai-enhanced' | 'ai-generated';

export interface AuditedPromptInput {
  id: string;
  title: string;
  category: 'Game' | 'App' | 'Dashboard';
  genre?: string;
  model?: string;
  author: string;
  description: string;
  prompt: string;
  styles?: string[];
  tags?: string[];
  multiplayer?: boolean;
  highGraphics?: boolean;
  websiteUrl?: string;
}

export interface AuditedPromptResult {
  prompt: string;
  promptWords: number;
  originalPrompt?: string;
  promptSource: PromptSource;
}

export const MIN_PROMPT_WORDS = 50;

export function countWords(text: string): number {
  const cleaned = (text || '').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

const GENERIC_PROMPT_PATTERN =
  /^(play|build|create|make)\s+(a|an)\s+[a-z\s]{2,32}(game|app|website|site|tool)(\s+in\s+(your|the)\s+browser)?\.?$/i;

function getHostLabel(websiteUrl?: string): string {
  if (!websiteUrl) return 'a modern web browser';
  try {
    return new URL(websiteUrl).hostname.replace(/^www\./, '');
  } catch {
    return 'a modern web browser';
  }
}

function cleanDescriptionForPrompt(description: string): string {
  const cleaned = (description || '')
    .replace(/\s+/g, ' ')
    .replace(/\.{3,}$/, '')
    .trim();
  if (!cleaned) return '';
  // Remove trailing "Built with ..." marketing fragments when incomplete
  const noTrailingFragment = cleaned.replace(/\s+Built with\s+[^.]{0,50}$/i, '').trim();
  return noTrailingFragment.endsWith('.') ? noTrailingFragment : `${noTrailingFragment}.`;
}

/**
 * Audits an entry's existing prompt.
 * - Authentic creator prompts with >= 50 specific words are preserved verbatim as `creator`.
 * - Short or generic prompts are preserved separately in `originalPrompt` and paired with
 *   a detailed, project-specific >= 50-word prompt grounded strictly in verified item metadata.
 */
export function auditProjectPrompt(item: AuditedPromptInput): AuditedPromptResult {
  const rawPrompt = (item.prompt || '').replace(/\s+/g, ' ').trim();
  const rawWords = countWords(rawPrompt);
  const isGeneric = GENERIC_PROMPT_PATTERN.test(rawPrompt);

  if (rawWords >= MIN_PROMPT_WORDS && !isGeneric) {
    return {
      prompt: rawPrompt,
      promptWords: rawWords,
      promptSource: 'creator',
    };
  }

  const genreLabel = (item.genre || item.category || 'Interactive').trim();
  const host = getHostLabel(item.websiteUrl);
  const descSentence = cleanDescriptionForPrompt(item.description);
  const styleList = (item.styles || []).filter(Boolean).slice(0, 3);
  const tagList = (item.tags || []).filter(Boolean).slice(0, 3);
  const descriptorList = [...styleList, ...tagList].filter(
    (v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx
  );

  const isGame = item.category === 'Game';
  const isDashboard = item.category === 'Dashboard';

  const opener = isGame
    ? `Build "${item.title}", a responsive browser-playable ${genreLabel.toLowerCase()} game designed for immediate play without downloads or accounts.`
    : isDashboard
      ? `Build "${item.title}", a focused ${genreLabel.toLowerCase()} dashboard and web application structured for clarity, fast scanning, and responsive desktop and mobile use.`
      : `Build "${item.title}", a polished ${genreLabel.toLowerCase()} web application designed for clean usability across desktop, tablet, and mobile screens.`;

  const coreIntent = rawPrompt && !isGeneric
    ? `Core concept: ${rawPrompt.endsWith('.') ? rawPrompt : `${rawPrompt}.`}`
    : '';

  const functionality = descSentence
    ? `Implement the exact experience described here: ${descSentence}`
    : isGame
      ? `Provide responsive keyboard and touch controls, smooth frame pacing, clear scoring or progression feedback, and an instant replay loop.`
      : `Present clear navigation, structured content views, responsive cards, and intuitive interactive states aligned with the core product workflow.`;

  const visualNotes = descriptorList.length > 0
    ? `Follow a cohesive visual direction shaped around ${descriptorList.join(', ')} aesthetics with balanced contrast, crisp typography, and restrained transitions.`
    : item.highGraphics
      ? `Deliver polished real-time visuals with strong figure-ground contrast, smooth animation, clean lighting cues, and an uncluttered viewport HUD.`
      : isGame
        ? `Keep the visual presentation sharp, legible, and atmospheric with a clean game canvas, readable UI overlays, and clear feedback on every action.`
        : `Use crisp typography, generous spacing, refined borders, strong text contrast, and subtle interactive feedback across light and dark viewing contexts.`;

  const mechanicsLine = isGame
    ? item.multiplayer
      ? `Ensure smooth session flow including match entry, real-time state feedback, win/loss resolution, and fast rematch controls tailored for multiplayer play.`
      : `Include an intuitive start screen, responsive input handling, clear state indicators for progress and outcomes, and frictionless restart flow.`
    : `Ensure accessible focus states, fast initial rendering, clean responsive layout breakpoints, and dependable interactive behavior across every section.`;

  const groundingLine = item.model
    ? `Target the quality standard expected from ${item.model} builds, keeping the finished app self-contained for browser delivery on hosts like ${host}.`
    : `Deliver clean, self-contained browser-ready architecture suitable for instant deployment at ${host}, credited in style to ${item.author}'s showcase concept.`;

  const parts = [opener, coreIntent, functionality, visualNotes, mechanicsLine, groundingLine].filter(Boolean);
  let enhanced = parts.join(' ').replace(/\s+/g, ' ').trim();

  // Safety guarantee: ensure strictly >= 50 words even for sparse metadata
  if (countWords(enhanced) < MIN_PROMPT_WORDS) {
    enhanced = `${enhanced} Maintain semantic HTML structure, keyboard accessibility, smooth touch targets on mobile screens, and clear error or empty states so visitors can immediately explore and interact with "${item.title}".`;
  }

  return {
    prompt: enhanced,
    promptWords: countWords(enhanced),
    ...(rawPrompt ? { originalPrompt: rawPrompt } : {}),
    promptSource: rawPrompt ? 'ai-enhanced' : 'ai-generated',
  };
}
