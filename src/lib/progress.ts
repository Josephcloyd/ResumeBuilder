import type { Resume, Section } from '../types/resume';
import { isHtmlEmpty } from './format';

export interface SectionProgress {
  filled: boolean;
  /** Short badge text shown next to the section title in the editor */
  label: string;
}

const plural = (n: number, word: string, words = `${word}s`) => `${n} ${n === 1 ? word : words}`;

export function sectionProgress(section: Section): SectionProgress {
  if ('items' in section) {
    const n = section.items.length;
    return { filled: n > 0, label: n ? plural(n, 'entry', 'entries') : 'Empty' };
  }
  if ('groups' in section) {
    const n = section.groups.reduce((sum, g) => sum + g.skills.filter((s) => s.trim()).length, 0);
    return { filled: n > 0, label: n ? plural(n, 'skill') : 'Empty' };
  }
  const filled = !isHtmlEmpty(section.content);
  return { filled, label: filled ? 'Done' : 'Empty' };
}

/** True when nothing has been typed into the resume yet (no personal details, every section empty). */
export function isResumeBlank(resume: Resume): boolean {
  const p = resume.personal;
  const textFields = [p.fullName, p.professionalTitle, p.email, p.phone, p.location, p.linkedIn, p.github, p.portfolio, p.website];
  const hasPersonal = p.profileImage !== null || textFields.some((v) => v.trim() !== '');
  return !hasPersonal && resume.sections.every((s) => !sectionProgress(s).filled);
}

export function personalProgress(resume: Resume): SectionProgress {
  const { fullName, email, phone } = resume.personal;
  const filled = [fullName, email, phone].every((v) => v.trim());
  return { filled, label: filled ? 'Done' : 'Incomplete' };
}
