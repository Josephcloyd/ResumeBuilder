import React, { useId } from 'react';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  type?: 'text' | 'email' | 'tel' | 'url';
  autoComplete?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  maxLength?: number;
}

/** Labelled single-line input with optional hint and error message. */
export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  required,
  type = 'text',
  autoComplete,
  disabled,
  autoFocus,
  maxLength = 200,
}: TextFieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        disabled={disabled}
        autoFocus={autoFocus}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`input h-10 disabled:bg-slate-100 disabled:text-slate-400 ${error ? 'border-red-400' : ''}`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">{error}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
}

export function TextAreaField({ label, value, onChange, placeholder, hint, rows = 4 }: TextAreaFieldProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={4000}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="input resize-y"
      />
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

interface RepeatListProps<T> {
  items: T[];
  onChange: (items: T[]) => void;
  makeEmpty: () => T;
  /** e.g. "Job" → "Job 1", "Add another job" */
  noun: string;
  renderItem: (item: T, update: (patch: Partial<T>) => void, index: number) => React.ReactNode;
  max?: number;
}

/** A list of cards the user can add to and remove from; all updates are immutable. */
export function RepeatList<T extends object>({ items, onChange, makeEmpty, noun, renderItem, max = 10 }: RepeatListProps<T>) {
  const updateAt = (index: number, patch: Partial<T>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const removeAt = (index: number) => {
    const rest = items.filter((_, i) => i !== index);
    onChange(rest.length ? rest : [makeEmpty()]);
  };

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <fieldset key={index} className="rounded-xl border border-line bg-slate-50/60 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {noun} {index + 1}
            </legend>
            {(items.length > 1 || Object.values(item).some((v) => typeof v === 'string' && v.trim())) && (
              <button
                type="button"
                onClick={() => removeAt(index)}
                className="text-xs font-medium text-red-600 hover:text-red-700"
                aria-label={`Remove ${noun.toLowerCase()} ${index + 1}`}
              >
                {items.length > 1 ? 'Remove' : 'Clear'}
              </button>
            )}
          </div>
          {renderItem(item, (patch) => updateAt(index, patch), index)}
        </fieldset>
      ))}
      {items.length < max && (
        <button type="button" onClick={() => onChange([...items, makeEmpty()])} className="btn btn-soft btn-sm w-full sm:w-auto">
          <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14"/><path d="M5 12h14"/>
          </svg>
          Add another {noun.toLowerCase()}
        </button>
      )}
    </div>
  );
}

/** Two equal columns on wider screens, stacked on phones. */
export function FieldRow({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
}
