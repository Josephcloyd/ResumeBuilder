import type { GuidedAnswers, GuidedPersonal } from '../../lib/guided';

export interface StepProps {
  answers: GuidedAnswers;
  /** Replace answers with an updated copy (never mutate). */
  onChange: (next: GuidedAnswers) => void;
  /** Validation messages for the About step, shown after a blocked "Next". */
  errors?: Partial<Record<keyof GuidedPersonal, string>>;
}
