import type { GuidedPersonal } from '../../../lib/guided';
import { FieldRow, TextField } from '../fields';
import type { StepProps } from '../types';

export function AboutStep({ answers, onChange, errors = {} }: StepProps) {
  const { personal } = answers;
  const set = (field: keyof GuidedPersonal) => (value: string) =>
    onChange({ ...answers, personal: { ...personal, [field]: value } });

  return (
    <div className="space-y-4">
      <TextField
        label="Full name"
        required
        autoFocus
        value={personal.fullName}
        onChange={set('fullName')}
        placeholder="e.g. Alex Rivera"
        autoComplete="name"
        error={errors.fullName}
      />
      <TextField
        label="Job title or what you're studying"
        value={personal.professionalTitle}
        onChange={set('professionalTitle')}
        placeholder="e.g. Computer Engineering Student · Customer Service Associate"
        hint="This appears right under your name."
      />
      <FieldRow>
        <TextField
          label="Email"
          type="email"
          value={personal.email}
          onChange={set('email')}
          placeholder="e.g. alex.rivera@example.com"
          autoComplete="email"
          error={errors.email}
        />
        <TextField
          label="Phone number"
          type="tel"
          value={personal.phone}
          onChange={set('phone')}
          placeholder="e.g. +63 912 345 6789"
          autoComplete="tel"
        />
      </FieldRow>
      <TextField
        label="City / location"
        value={personal.location}
        onChange={set('location')}
        placeholder="e.g. Cebu City, Philippines"
        autoComplete="address-level2"
      />

      <details className="group rounded-xl border border-line bg-slate-50/60 p-4 open:space-y-3">
        <summary className="cursor-pointer select-none text-sm font-medium text-ink">
          Online profiles <span className="text-xs font-normal text-muted">(optional)</span>
        </summary>
        <FieldRow>
          <TextField label="LinkedIn" value={personal.linkedIn} onChange={set('linkedIn')} placeholder="linkedin.com/in/alexrivera" />
          <TextField label="GitHub" value={personal.github} onChange={set('github')} placeholder="github.com/alexrivera" />
        </FieldRow>
        <TextField label="Portfolio or website" value={personal.portfolio} onChange={set('portfolio')} placeholder="alexrivera.dev" />
      </details>
    </div>
  );
}
