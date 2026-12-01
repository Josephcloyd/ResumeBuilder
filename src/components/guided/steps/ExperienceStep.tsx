import { emptyExperience } from '../../../lib/guided';
import { FieldRow, RepeatList, TextAreaField, TextField } from '../fields';
import type { StepProps } from '../types';

export function ExperienceStep({ answers, onChange }: StepProps) {
  return (
    <div className="space-y-4">
      <label className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 cursor-pointer hover:border-brand-300">
        <input
          type="checkbox"
          checked={answers.noExperience}
          onChange={(e) => onChange({ ...answers, noExperience: e.target.checked })}
          className="mt-0.5 size-4 rounded accent-brand"
        />
        <span>
          <span className="block text-sm font-medium text-ink">I don't have work experience yet</span>
          <span className="block text-xs text-muted">That's okay! We'll put your education and projects first.</span>
        </span>
      </label>

      {!answers.noExperience && (
        <RepeatList
          noun="Job"
          items={answers.experience}
          makeEmpty={emptyExperience}
          onChange={(experience) => onChange({ ...answers, experience })}
          renderItem={(job, update) => (
            <>
              <FieldRow>
                <TextField label="Job title" value={job.jobTitle} onChange={(jobTitle) => update({ jobTitle })} placeholder="e.g. Sales Associate" />
                <TextField label="Company / organization" value={job.company} onChange={(company) => update({ company })} placeholder="e.g. SM Supermarket" />
              </FieldRow>
              <TextField label="Location" value={job.location} onChange={(location) => update({ location })} placeholder="e.g. Cebu City" />
              <FieldRow>
                <TextField label="Start date" value={job.startDate} onChange={(startDate) => update({ startDate })} placeholder="e.g. Jun 2023" />
                <TextField
                  label="End date"
                  value={job.current ? 'Present' : job.endDate}
                  disabled={job.current}
                  onChange={(endDate) => update({ endDate })}
                  placeholder="e.g. May 2024"
                />
              </FieldRow>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input type="checkbox" checked={job.current} onChange={(e) => update({ current: e.target.checked })} className="rounded accent-brand" />
                I currently work here
              </label>
              <TextAreaField
                label="What did you do there?"
                value={job.highlights}
                onChange={(highlights) => update({ highlights })}
                placeholder={'Assisted customers with purchases and inquiries\nHandled cash and daily sales reports\nTrained 3 new staff members'}
                hint="Write one task or achievement per line. Each line becomes a bullet point."
              />
            </>
          )}
        />
      )}
    </div>
  );
}
