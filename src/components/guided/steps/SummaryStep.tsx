import { TextAreaField } from '../fields';
import type { StepProps } from '../types';

export function SummaryStep({ answers, onChange }: StepProps) {
  return (
    <div className="space-y-4">
      <TextAreaField
        label="Short introduction"
        rows={6}
        value={answers.summary}
        onChange={(summary) => onChange({ ...answers, summary })}
        placeholder="e.g. Hardworking Computer Engineering student with hands-on experience in web development and technical support. Looking for an internship where I can grow and contribute to a team."
        hint="2–4 sentences: who you are, what you're good at, and what you're looking for. You can skip this and add it later."
      />
    </div>
  );
}
