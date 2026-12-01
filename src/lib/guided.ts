/* Guided setup: the answers people give in the step-by-step questions, and how they become a Resume.
 * Pure functions only (no DOM / storage), so the result is predictable and easy to check.
 */
import { produce, type Draft } from 'immer';
import type { GenericSectionType, Resume, Section, TemplateId } from '../types/resume';
import {
  createBlankResume,
  createSection,
  newCertification,
  newEducation,
  newExperience,
  newGeneric,
  newProject,
  newSkillGroup,
} from './defaults';
import { applyTemplateToDraft } from './template';

export interface GuidedPersonal {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedIn: string;
  github: string;
  portfolio: string;
}

export interface GuidedExperience {
  jobTitle: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  /** One task or achievement per line; becomes bullet points. */
  highlights: string;
}

export interface GuidedEducation {
  school: string;
  degree: string;
  location: string;
  startYear: string;
  endYear: string;
  /** Honors, thesis, relevant coursework… one per line. */
  details: string;
}

export interface GuidedProject {
  name: string;
  role: string;
  technologies: string;
  url: string;
  description: string;
}

export interface GuidedCertification {
  name: string;
  organization: string;
  issueDate: string;
  credentialUrl: string;
}

/** Shared shape for organizations, awards, volunteer work and languages. */
export interface GuidedEntry {
  title: string;
  subtitle: string;
  date: string;
  endDate: string;
  description: string;
}

/** Optional sections offered on the "Extras" step. */
export type ExtraKey = 'projects' | 'certifications' | 'organizations' | 'awards' | 'volunteer' | 'languages';

export interface GuidedAnswers {
  personal: GuidedPersonal;
  summary: string;
  noExperience: boolean;
  experience: GuidedExperience[];
  education: GuidedEducation[];
  skills: string[];
  extras: ExtraKey[];
  projects: GuidedProject[];
  certifications: GuidedCertification[];
  organizations: GuidedEntry[];
  awards: GuidedEntry[];
  volunteer: GuidedEntry[];
  languages: GuidedEntry[];
  template: TemplateId;
}

export const emptyExperience = (): GuidedExperience => ({
  jobTitle: '', company: '', location: '', startDate: '', endDate: '', current: false, highlights: '',
});
export const emptyEducation = (): GuidedEducation => ({
  school: '', degree: '', location: '', startYear: '', endYear: '', details: '',
});
export const emptyProject = (): GuidedProject => ({ name: '', role: '', technologies: '', url: '', description: '' });
export const emptyCertification = (): GuidedCertification => ({ name: '', organization: '', issueDate: '', credentialUrl: '' });
export const emptyEntry = (): GuidedEntry => ({ title: '', subtitle: '', date: '', endDate: '', description: '' });

export function emptyAnswers(): GuidedAnswers {
  return {
    personal: { fullName: '', professionalTitle: '', email: '', phone: '', location: '', linkedIn: '', github: '', portfolio: '' },
    summary: '',
    noExperience: false,
    experience: [emptyExperience()],
    education: [emptyEducation()],
    skills: [],
    extras: [],
    projects: [emptyProject()],
    certifications: [emptyCertification()],
    organizations: [emptyEntry()],
    awards: [emptyEntry()],
    volunteer: [emptyEntry()],
    languages: [emptyEntry()],
    template: 'blue-minimal',
  };
}

/* ---------- text helpers ---------- */

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/** Leading bullet characters people often type ("- ", "• ", "* ", "1. "). */
const BULLET_PREFIX = /^\s*(?:[-•*·▪–]|\d+[.)])\s+/;

/** Plain text → safe rich-text HTML: one line = paragraph, several lines = bullet list. */
export function textToHtml(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(BULLET_PREFIX, '').trim())
    .filter(Boolean)
    .map(escapeHtml);
  if (lines.length === 0) return '';
  if (lines.length === 1) return `<p>${lines[0]}</p>`;
  return `<ul>${lines.map((line) => `<li>${line}</li>`).join('')}</ul>`;
}

/** Plain text → safe HTML paragraphs (for prose like the summary, where Enter means a new paragraph, not a bullet). */
export function textToParagraphs(text: string): string {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('');
}

const hasText = (...values: string[]) => values.some((v) => v.trim() !== '');
const trimAll = <T extends object>(obj: T): T =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])) as T;

/* ---------- section builders ---------- */

function experienceSection(answers: GuidedAnswers): Section | null {
  if (answers.noExperience) return null;
  const items = answers.experience
    .filter((e) => hasText(e.jobTitle, e.company))
    .map(trimAll)
    .map((e) =>
      newExperience({
        jobTitle: e.jobTitle,
        company: e.company,
        location: e.location,
        startDate: e.startDate,
        endDate: e.current ? '' : e.endDate,
        current: e.current,
        description: textToHtml(e.highlights),
      }),
    );
  return items.length ? { ...createSection('experience'), type: 'experience', items } as Section : null;
}

function educationSection(answers: GuidedAnswers): Section | null {
  const items = answers.education
    .filter((e) => hasText(e.school, e.degree))
    .map(trimAll)
    .map((e) =>
      newEducation({
        degree: e.degree,
        school: e.school,
        location: e.location,
        startYear: e.startYear,
        endYear: e.endYear,
        description: textToHtml(e.details),
      }),
    );
  return items.length ? { ...createSection('education'), type: 'education', items } as Section : null;
}

function skillsSection(answers: GuidedAnswers): Section | null {
  const skills = [...new Set(answers.skills.map((s) => s.trim()).filter(Boolean))];
  if (!skills.length) return null;
  return { ...createSection('skills'), type: 'skills', display: 'tags', groups: [newSkillGroup({ name: '', skills })] } as Section;
}

function projectsSection(answers: GuidedAnswers): Section | null {
  const items = answers.projects
    .filter((p) => hasText(p.name))
    .map(trimAll)
    .map((p) =>
      newProject({ name: p.name, role: p.role, technologies: p.technologies, url: p.url, description: textToHtml(p.description) }),
    );
  return items.length ? { ...createSection('projects'), type: 'projects', items } as Section : null;
}

function certificationsSection(answers: GuidedAnswers): Section | null {
  const items = answers.certifications
    .filter((c) => hasText(c.name))
    .map(trimAll)
    .map((c) =>
      newCertification({ name: c.name, organization: c.organization, issueDate: c.issueDate, credentialUrl: c.credentialUrl, imageSize: 'hidden' }),
    );
  return items.length
    ? { ...createSection('certifications'), type: 'certifications', displayMode: 'text', items } as Section
    : null;
}

function genericSection(type: GenericSectionType, entries: GuidedEntry[]): Section | null {
  const items = entries
    .filter((e) => hasText(e.title))
    .map(trimAll)
    .map((e) =>
      newGeneric({ title: e.title, subtitle: e.subtitle, date: e.date, endDate: e.endDate, description: textToHtml(e.description) }),
    );
  return items.length ? { ...createSection(type), type, items } as Section : null;
}

/** Section order: people without work experience lead with projects and education. */
function orderedSections(answers: GuidedAnswers): Section[] {
  const picked = (key: ExtraKey) => answers.extras.includes(key);
  // Core sections stay (empty) even when skipped, so they're ready to fill in the editor later.
  // Empty sections don't show on the page.
  const summary = { ...createSection('summary'), type: 'summary', content: textToParagraphs(answers.summary) } as Section;
  const experience = answers.noExperience ? null : experienceSection(answers) ?? createSection('experience');
  const education = educationSection(answers) ?? createSection('education');
  const projects = picked('projects') ? projectsSection(answers) : null;
  const skills = skillsSection(answers) ?? createSection('skills');
  const certifications = picked('certifications') ? certificationsSection(answers) : null;
  const organizations = picked('organizations') ? genericSection('organizations', answers.organizations) : null;
  const volunteer = picked('volunteer') ? genericSection('volunteer', answers.volunteer) : null;
  const awards = picked('awards') ? genericSection('awards', answers.awards) : null;
  const languages = picked('languages') ? genericSection('languages', answers.languages) : null;

  const core = experience ? [experience, projects, education] : [education, projects];
  return [summary, ...core, skills, certifications, organizations, volunteer, awards, languages].filter(
    (s): s is Section => s !== null,
  );
}

/** Build a complete, ready-to-edit resume from guided-setup answers. Never mutates `answers`. */
export function buildResumeFromAnswers(answers: GuidedAnswers, templateId: TemplateId = answers.template): Resume {
  const p = trimAll(answers.personal);
  const base = createBlankResume(p.fullName ? `${p.fullName} Resume` : 'My Resume');
  return produce(base, (d) => {
    d.personal = { ...d.personal, ...p };
    d.sections = orderedSections(answers) as Draft<Section>[];
    applyTemplateToDraft(d, templateId);
  });
}

/* ---------- step checks ---------- */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Problems that block moving past the "About you" step; empty when the step is fine. */
export function aboutStepErrors(personal: GuidedPersonal): Partial<Record<keyof GuidedPersonal, string>> {
  const errors: Partial<Record<keyof GuidedPersonal, string>> = {};
  if (!personal.fullName.trim()) errors.fullName = 'Please enter your name.';
  if (personal.email.trim() && !EMAIL_PATTERN.test(personal.email.trim())) errors.email = 'This email looks incomplete.';
  return errors;
}
