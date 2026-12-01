/* Keeps unfinished guided-setup answers in localStorage so a refresh doesn't lose them. */
import { TEMPLATES } from './constants';
import { emptyAnswers, type ExtraKey, type GuidedAnswers } from './guided';

const DRAFT_KEY = 'resumeflow:guidedDraft';
const STEP_KEY = 'resumeflow:guidedStep';
const MAX_DRAFT_CHARS = 200_000;
const MAX_ITEMS = 30;
const EXTRA_KEYS: ExtraKey[] = ['projects', 'certifications', 'organizations', 'awards', 'volunteer', 'languages'];

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Copy only known string/boolean fields from `source`, using `template` for shape and defaults. */
function pickFields<T extends object>(template: T, source: unknown): T {
  if (!isRecord(source)) return template;
  const out = { ...template } as Record<string, unknown>;
  for (const [key, fallback] of Object.entries(template)) {
    const value = source[key];
    if (typeof value === typeof fallback && (typeof value === 'string' || typeof value === 'boolean')) out[key] = value;
  }
  return out as T;
}

function pickList<T extends object>(makeEmpty: () => T, source: unknown): T[] {
  if (!Array.isArray(source) || source.length === 0) return [makeEmpty()];
  return source.slice(0, MAX_ITEMS).map((item) => pickFields(makeEmpty(), item));
}

/** Rebuild answers from untrusted stored data, keeping only fields we know about. */
export function parseDraft(raw: unknown): GuidedAnswers {
  const blank = emptyAnswers();
  if (!isRecord(raw)) return blank;
  const template = TEMPLATES.some((t) => t.id === raw.template) ? (raw.template as GuidedAnswers['template']) : blank.template;
  return {
    personal: pickFields(blank.personal, raw.personal),
    summary: typeof raw.summary === 'string' ? raw.summary : '',
    noExperience: raw.noExperience === true,
    experience: pickList(() => blank.experience[0], raw.experience),
    education: pickList(() => blank.education[0], raw.education),
    skills: Array.isArray(raw.skills) ? raw.skills.filter((s): s is string => typeof s === 'string').slice(0, 100) : [],
    extras: Array.isArray(raw.extras) ? EXTRA_KEYS.filter((k) => (raw.extras as unknown[]).includes(k)) : [],
    projects: pickList(() => blank.projects[0], raw.projects),
    certifications: pickList(() => blank.certifications[0], raw.certifications),
    organizations: pickList(() => blank.organizations[0], raw.organizations),
    awards: pickList(() => blank.awards[0], raw.awards),
    volunteer: pickList(() => blank.volunteer[0], raw.volunteer),
    languages: pickList(() => blank.languages[0], raw.languages),
    template,
  };
}

export interface GuidedDraft {
  answers: GuidedAnswers;
  step: number;
}

export function loadDraft(): GuidedDraft | null {
  try {
    const text = localStorage.getItem(DRAFT_KEY);
    if (!text || text.length > MAX_DRAFT_CHARS) return null;
    return { answers: parseDraft(JSON.parse(text)), step: Number(localStorage.getItem(STEP_KEY)) || 0 };
  } catch {
    // corrupted or unavailable storage: start fresh rather than crash
    return null;
  }
}

export function saveDraft(answers: GuidedAnswers, step: number) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
    localStorage.setItem(STEP_KEY, String(step));
  } catch {
    // storage full or blocked (private mode): the setup still works, it just won't survive a refresh
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(STEP_KEY);
  } catch {
    // nothing to clear when storage is unavailable
  }
}
