import type { Draft } from 'immer';
import type { Resume, TemplateId } from '../types/resume';
import { templateById } from './constants';

/** Accents that belong to specific templates; replaced when switching to a template without its own accent. */
const TEMPLATE_ONLY_ACCENTS = ['#111827', '#1E3A8A'];
const DEFAULT_ACCENT = '#2563EB';

/** Apply a template's layout, fonts and accent to a resume draft (shared by the store and guided setup). */
export function applyTemplateToDraft(d: Draft<Resume>, id: TemplateId) {
  const t = templateById(id);
  d.design.template = id;
  d.layout.columns = t.columns;
  if (t.headingAlignment) d.layout.headingAlignment = t.headingAlignment;
  Object.assign(d.fonts, t.fonts);
  if (t.accent) d.design.accentColor = t.accent;
  else if (TEMPLATE_ONLY_ACCENTS.includes(d.design.accentColor)) d.design.accentColor = DEFAULT_ACCENT;
}
