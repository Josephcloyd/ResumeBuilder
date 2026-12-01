import {
  emptyCertification,
  emptyEntry,
  emptyProject,
  type ExtraKey,
  type GuidedAnswers,
  type GuidedEntry,
} from '../../../lib/guided';
import { FieldRow, RepeatList, TextAreaField, TextField } from '../fields';
import type { StepProps } from '../types';

interface ExtraOption {
  key: ExtraKey;
  label: string;
  description: string;
}

const OPTIONS: ExtraOption[] = [
  { key: 'organizations', label: 'Organizations', description: 'Clubs, student councils, associations' },
  { key: 'projects', label: 'Projects', description: 'School, personal or freelance projects' },
  { key: 'certifications', label: 'Certifications', description: 'Licenses, certificates, NC II, courses' },
  { key: 'awards', label: 'Awards', description: 'Honors, recognitions, competitions' },
  { key: 'volunteer', label: 'Volunteer work', description: 'Community service and outreach' },
  { key: 'languages', label: 'Languages', description: 'Languages you speak' },
];

type EntryKey = 'organizations' | 'awards' | 'volunteer';

/** Field labels for the shared title/subtitle/date entry shape. */
const ENTRY_LABELS: Record<EntryKey, { noun: string; title: string; titleHint: string; subtitle: string; subtitleHint: string }> = {
  organizations: { noun: 'Organization', title: 'Your role / position', titleHint: 'e.g. Vice President', subtitle: 'Organization name', subtitleHint: 'e.g. Junior Philippine Computer Society' },
  awards: { noun: 'Award', title: 'Award name', titleHint: "e.g. Dean's Lister", subtitle: 'Given by', subtitleHint: 'e.g. University of San Carlos' },
  volunteer: { noun: 'Volunteer role', title: 'Your role', titleHint: 'e.g. Volunteer Tutor', subtitle: 'Organization', subtitleHint: 'e.g. Philippine Red Cross' },
};

function EntryList({ kind, answers, onChange }: StepProps & { kind: EntryKey }) {
  const labels = ENTRY_LABELS[kind];
  return (
    <RepeatList<GuidedEntry>
      noun={labels.noun}
      items={answers[kind]}
      makeEmpty={emptyEntry}
      onChange={(items) => onChange({ ...answers, [kind]: items })}
      renderItem={(entry, update) => (
        <>
          <FieldRow>
            <TextField label={labels.title} value={entry.title} onChange={(title) => update({ title })} placeholder={labels.titleHint} />
            <TextField label={labels.subtitle} value={entry.subtitle} onChange={(subtitle) => update({ subtitle })} placeholder={labels.subtitleHint} />
          </FieldRow>
          <FieldRow>
            <TextField label={kind === 'awards' ? 'Date received' : 'Start'} value={entry.date} onChange={(date) => update({ date })} placeholder="e.g. 2023" />
            {kind !== 'awards' && (
              <TextField label="End" value={entry.endDate} onChange={(endDate) => update({ endDate })} placeholder="e.g. 2024 or Present" />
            )}
          </FieldRow>
          <TextAreaField label="Details (optional)" rows={2} value={entry.description} onChange={(description) => update({ description })} />
        </>
      )}
    />
  );
}

function ExtraFields({ kind, answers, onChange }: StepProps & { kind: ExtraKey }) {
  if (kind === 'organizations' || kind === 'awards' || kind === 'volunteer') {
    return <EntryList kind={kind} answers={answers} onChange={onChange} />;
  }
  if (kind === 'projects') {
    return (
      <RepeatList
        noun="Project"
        items={answers.projects}
        makeEmpty={emptyProject}
        onChange={(projects) => onChange({ ...answers, projects })}
        renderItem={(project, update) => (
          <>
            <FieldRow>
              <TextField label="Project name" value={project.name} onChange={(name) => update({ name })} placeholder="e.g. Library Booking App" />
              <TextField label="Your role" value={project.role} onChange={(role) => update({ role })} placeholder="e.g. Team Leader" />
            </FieldRow>
            <TextField label="Tools used (optional)" value={project.technologies} onChange={(technologies) => update({ technologies })} placeholder="e.g. Canva, Excel, React" />
            <TextAreaField
              label="What was it about?"
              rows={3}
              value={project.description}
              onChange={(description) => update({ description })}
              hint="One point per line becomes a bullet list."
            />
            <TextField label="Link (optional)" value={project.url} onChange={(url) => update({ url })} placeholder="e.g. github.com/alex/library-app" />
          </>
        )}
      />
    );
  }
  if (kind === 'certifications') {
    return (
      <RepeatList
        noun="Certificate"
        items={answers.certifications}
        makeEmpty={emptyCertification}
        onChange={(certifications) => onChange({ ...answers, certifications })}
        renderItem={(cert, update) => (
          <>
            <TextField label="Certificate name" value={cert.name} onChange={(name) => update({ name })} placeholder="e.g. Computer Systems Servicing NC II" />
            <FieldRow>
              <TextField label="Issued by" value={cert.organization} onChange={(organization) => update({ organization })} placeholder="e.g. TESDA" />
              <TextField label="Date" value={cert.issueDate} onChange={(issueDate) => update({ issueDate })} placeholder="e.g. Mar 2024" />
            </FieldRow>
          </>
        )}
      />
    );
  }
  return (
    <RepeatList<GuidedEntry>
      noun="Language"
      items={answers.languages}
      makeEmpty={emptyEntry}
      onChange={(languages) => onChange({ ...answers, languages })}
      renderItem={(lang, update) => (
        <FieldRow>
          <TextField label="Language" value={lang.title} onChange={(title) => update({ title })} placeholder="e.g. English" />
          <TextField label="How well?" value={lang.subtitle} onChange={(subtitle) => update({ subtitle })} placeholder="e.g. Fluent, Native, Basic" />
        </FieldRow>
      )}
    />
  );
}

function toggleExtra(answers: GuidedAnswers, key: ExtraKey): GuidedAnswers {
  const extras = answers.extras.includes(key) ? answers.extras.filter((k) => k !== key) : [...answers.extras, key];
  return { ...answers, extras };
}

export function ExtrasStep({ answers, onChange }: StepProps) {
  const picked = OPTIONS.filter((o) => answers.extras.includes(o.key));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Extra sections">
        {OPTIONS.map((option) => {
          const isOn = answers.extras.includes(option.key);
          return (
            <button
              key={option.key}
              type="button"
              aria-pressed={isOn}
              onClick={() => onChange(toggleExtra(answers, option.key))}
              className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                isOn ? 'border-brand bg-brand-50 ring-1 ring-brand/30' : 'border-line bg-surface hover:border-brand-300'
              }`}
            >
              <span
                className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border ${
                  isOn ? 'border-brand bg-brand text-white' : 'border-slate-300 bg-surface'
                }`}
                aria-hidden="true"
              >
                {isOn && (
                  <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5"/>
                  </svg>
                )}
              </span>
              <span>
                <span className="block text-sm font-medium text-ink">{option.label}</span>
                <span className="block text-xs text-muted">{option.description}</span>
              </span>
            </button>
          );
        })}
      </div>

      {picked.map((option) => (
        <section key={option.key} aria-labelledby={`extra-${option.key}`} className="space-y-3">
          <h3 id={`extra-${option.key}`} className="text-sm font-semibold text-ink">{option.label}</h3>
          <ExtraFields kind={option.key} answers={answers} onChange={onChange} />
        </section>
      ))}
    </div>
  );
}
