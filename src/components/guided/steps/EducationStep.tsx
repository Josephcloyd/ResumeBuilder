import { emptyEducation } from '../../../lib/guided';
import { FieldRow, RepeatList, TextAreaField, TextField } from '../fields';
import type { StepProps } from '../types';

export function EducationStep({ answers, onChange }: StepProps) {
  return (
    <RepeatList
      noun="School"
      items={answers.education}
      makeEmpty={emptyEducation}
      onChange={(education) => onChange({ ...answers, education })}
      renderItem={(school, update) => (
        <>
          <TextField label="School / university" value={school.school} onChange={(v) => update({ school: v })} placeholder="e.g. University of San Carlos" />
          <TextField
            label="Degree, course or level"
            value={school.degree}
            onChange={(degree) => update({ degree })}
            placeholder="e.g. BS Computer Engineering · Senior High School (STEM)"
          />
          <FieldRow>
            <TextField label="Start year" value={school.startYear} onChange={(startYear) => update({ startYear })} placeholder="e.g. 2021" />
            <TextField label="End year (or expected)" value={school.endYear} onChange={(endYear) => update({ endYear })} placeholder="e.g. 2025" />
          </FieldRow>
          <TextField label="Location" value={school.location} onChange={(location) => update({ location })} placeholder="e.g. Cebu City" />
          <TextAreaField
            label="Honors or highlights (optional)"
            rows={3}
            value={school.details}
            onChange={(details) => update({ details })}
            placeholder={"Dean's Lister, 2022–2024\nThesis: Smart irrigation using IoT sensors"}
            hint="One per line."
          />
        </>
      )}
    />
  );
}
