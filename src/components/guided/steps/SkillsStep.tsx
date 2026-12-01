import { useId, useState } from 'react';
import type { StepProps } from '../types';

const MAX_SKILLS = 40;
const EXAMPLES = ['Microsoft Office', 'Customer Service', 'Communication', 'Teamwork', 'Data Entry', 'Problem Solving'];

export function SkillsStep({ answers, onChange }: StepProps) {
  const inputId = useId();
  const [draft, setDraft] = useState('');
  const { skills } = answers;

  /** Add one or more comma-separated skills, ignoring duplicates (case-insensitive). */
  const addSkills = (text: string) => {
    const known = new Set(skills.map((s) => s.toLowerCase()));
    const fresh: string[] = [];
    for (const part of text.split(',')) {
      const skill = part.trim().slice(0, 60);
      if (!skill || known.has(skill.toLowerCase())) continue;
      known.add(skill.toLowerCase());
      fresh.push(skill);
    }
    if (fresh.length) onChange({ ...answers, skills: [...skills, ...fresh].slice(0, MAX_SKILLS) });
    setDraft('');
  };

  const removeSkill = (skill: string) => onChange({ ...answers, skills: skills.filter((s) => s !== skill) });

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor={inputId} className="field-label">Type a skill, then press Enter</label>
        <div className="flex gap-2">
          <input
            id={inputId}
            autoFocus
            value={draft}
            maxLength={120}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault(); // don't submit the step
                addSkills(draft);
              }
            }}
            onBlur={() => draft.trim() && addSkills(draft)}
            placeholder="e.g. Microsoft Excel"
            className="input h-10"
            aria-describedby={`${inputId}-hint`}
          />
          <button type="button" onClick={() => addSkills(draft)} disabled={!draft.trim()} className="btn btn-secondary h-10 shrink-0">
            Add
          </button>
        </div>
        <p id={`${inputId}-hint`} className="mt-1 text-xs text-muted">
          Tools, software, languages, or strengths. You can add several at once separated by commas.
        </p>
      </div>

      {skills.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Your skills">
          {skills.map((skill) => (
            <li key={skill} className="inline-flex items-center gap-1 rounded-full border border-brand-100 bg-brand-50 py-1 pl-3 pr-1 text-sm text-brand">
              {skill}
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                className="inline-flex size-6 items-center justify-center rounded-full hover:bg-brand-100"
                aria-label={`Remove ${skill}`}
              >
                <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12"/>
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div>
          <p className="mb-2 text-xs text-muted">Need ideas? Tap to add:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button key={example} type="button" onClick={() => addSkills(example)} className="btn btn-secondary btn-sm rounded-full">
                + {example}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
