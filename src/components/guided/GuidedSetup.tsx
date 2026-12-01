import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useResumeStore } from '../../store/resumeStore';
import { useUI } from '../../store/uiStore';
import { aboutStepErrors, buildResumeFromAnswers, emptyAnswers, type GuidedAnswers } from '../../lib/guided';
import { clearDraft, loadDraft, saveDraft } from '../../lib/guidedDraft';
import type { StepProps } from './types';
import { AboutStep } from './steps/AboutStep';
import { SummaryStep } from './steps/SummaryStep';
import { ExperienceStep } from './steps/ExperienceStep';
import { EducationStep } from './steps/EducationStep';
import { SkillsStep } from './steps/SkillsStep';
import { ExtrasStep } from './steps/ExtrasStep';
import { TemplateStep } from './steps/TemplateStep';

interface StepDef {
  label: string;
  title: string;
  intro: string;
  Component: (props: StepProps) => ReactNode;
  /** Optional steps show "Skip" when nothing has been entered yet. */
  isOptional: boolean;
}

const STEPS: StepDef[] = [
  { label: 'About you', title: "Let's start with you", intro: 'Your name and how employers can contact you.', Component: AboutStep, isOptional: false },
  { label: 'Summary', title: 'Introduce yourself', intro: 'A short paragraph at the top of your resume.', Component: SummaryStep, isOptional: true },
  { label: 'Experience', title: 'Where have you worked?', intro: 'Jobs, part-time work, internships or OJT. Add your most recent first.', Component: ExperienceStep, isOptional: true },
  { label: 'Education', title: 'Where did you study?', intro: 'Add your highest or current level first.', Component: EducationStep, isOptional: true },
  { label: 'Skills', title: 'What are you good at?', intro: 'Skills help employers quickly see what you can do.', Component: SkillsStep, isOptional: true },
  { label: 'Extras', title: 'Anything else to add?', intro: 'Pick any that apply. You can skip this.', Component: ExtrasStep, isOptional: true },
  { label: 'Design', title: 'Pick a design you like', intro: 'These previews already use your details. You can change the design anytime later.', Component: TemplateStep, isOptional: false },
];
const LAST_STEP = STEPS.length - 1;

const clampStep = (n: number) => Math.min(LAST_STEP, Math.max(0, Math.floor(n)));

export function GuidedSetup() {
  const createFromGuided = useResumeStore((s) => s.createFromGuided);
  const { setView, setEditorTab, setOpenSection, setMobilePane, ask, toast } = useUI();

  const [initial] = useState(loadDraft);
  const [answers, setAnswers] = useState<GuidedAnswers>(() => initial?.answers ?? emptyAnswers());
  const [step, setStep] = useState(() => clampStep(initial?.step ?? 0));
  const [errors, setErrors] = useState<StepProps['errors']>({});
  const [isCreating, setIsCreating] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasMounted = useRef(false);

  useEffect(() => saveDraft(answers, step), [answers, step]);

  // New step: back to the top, and move focus to its heading for keyboard / screen-reader users
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    scrollRef.current?.scrollTo({ top: 0 });
    headingRef.current?.focus();
  }, [step]);

  const current = STEPS[step];
  const StepComponent = current.Component;

  const updateAnswers = (next: GuidedAnswers) => {
    setAnswers(next);
    if (step === 0 && Object.keys(errors ?? {}).length) setErrors(aboutStepErrors(next.personal));
  };

  const finish = async () => {
    setIsCreating(true);
    try {
      await createFromGuided(buildResumeFromAnswers(answers));
      clearDraft();
      setEditorTab('content');
      setOpenSection('personal');
      setMobilePane('preview');
      setView('builder');
      toast('Your resume is ready! Edit any part on the left side.', 'success');
    } catch (error) {
      console.error('Guided setup failed to create resume', error);
      toast("Couldn't create your resume. Please try again.", 'error');
      setIsCreating(false);
    }
  };

  const goNext = (event?: FormEvent) => {
    event?.preventDefault();
    if (step === 0) {
      const found = aboutStepErrors(answers.personal);
      setErrors(found);
      if (Object.keys(found).length) {
        // wait for the error state to render before focusing the first invalid field
        requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
        return;
      }
    }
    if (step === LAST_STEP) void finish();
    else setStep(step + 1);
  };

  const goBack = () => setStep(Math.max(0, step - 1));

  /** Enter in a text box only advances on the short "About you" step; elsewhere it would skip half-filled entries. */
  const handleKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    const isTextInput = event.target instanceof HTMLInputElement && event.target.type !== 'checkbox';
    if (event.key === 'Enter' && isTextInput && step !== 0) event.preventDefault();
  };

  const leave = async () => {
    const ok = await ask({
      title: 'Leave guided setup?',
      message: 'Your answers are kept on this device, so you can continue where you left off.',
      confirmLabel: 'Leave',
      cancelLabel: 'Keep going',
    });
    if (ok) setView('resumes');
  };

  const startOver = async () => {
    const ok = await ask({
      title: 'Start over?',
      message: 'This clears every answer you have entered in the guided setup.',
      confirmLabel: 'Clear answers',
      danger: true,
    });
    if (!ok) return;
    setAnswers(emptyAnswers());
    setErrors({});
    setStep(0);
  };

  const hasStarted = JSON.stringify(answers) !== JSON.stringify(emptyAnswers());
  const nextLabel = step === LAST_STEP ? 'Create my resume' : 'Next';
  const isTemplateStep = step === LAST_STEP;

  return (
    <form onSubmit={goNext} onKeyDown={handleKeyDown} noValidate className="flex h-full flex-col bg-canvas">
      <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-thin">
        <div className={`mx-auto w-full px-4 py-6 sm:py-10 ${isTemplateStep ? 'max-w-5xl' : 'max-w-2xl'}`}>
          {/* Progress */}
          <div className="mb-6 space-y-3">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-brand">
                Step {step + 1} of {STEPS.length}
                <span className="font-normal text-muted"> · {current.label}</span>
              </span>
              <div className="flex items-center gap-1">
                {hasStarted && (
                  <button type="button" onClick={() => void startOver()} className="btn btn-ghost btn-sm text-xs">
                    Start over
                  </button>
                )}
                <button type="button" onClick={() => void leave()} className="btn btn-ghost btn-sm text-xs">
                  Exit
                </button>
              </div>
            </div>
            <ol className="grid gap-1" style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }} aria-label="Setup progress">
              {STEPS.map((s, i) => (
                <li key={s.label} className="min-w-0">
                  <button
                    type="button"
                    disabled={i > step}
                    onClick={() => setStep(i)}
                    aria-current={i === step ? 'step' : undefined}
                    aria-label={`Step ${i + 1}: ${s.label}${i < step ? ' (done)' : ''}`}
                    className="group block w-full disabled:cursor-default"
                  >
                    <span className={`block h-1.5 rounded-full transition-colors ${i <= step ? 'bg-brand' : 'bg-slate-200'}`} />
                    <span
                      className={`mt-1.5 hidden truncate text-[11px] md:block ${
                        i === step ? 'font-semibold text-ink' : i < step ? 'text-muted group-hover:text-ink' : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* Step content */}
          <div className={isTemplateStep ? '' : 'card p-5 sm:p-7'}>
            <h1 ref={headingRef} tabIndex={-1} className="text-xl font-bold tracking-tight text-ink outline-none sm:text-2xl">
              {current.title}
            </h1>
            <p className="mb-6 mt-1 text-sm text-muted">{current.intro}</p>
            <StepComponent answers={answers} onChange={updateAnswers} errors={errors} />
          </div>
        </div>
      </div>

      {/* Navigation (right padding keeps buttons clear of the floating "Report a bug" bubble) */}
      <div className="shrink-0 border-t border-line bg-surface px-4 py-3">
        <div className={`mx-auto flex w-full items-center justify-between gap-2 pr-16 sm:pr-44 xl:pr-0 ${isTemplateStep ? 'max-w-5xl' : 'max-w-2xl'}`}>
          <button type="button" onClick={goBack} disabled={step === 0 || isCreating} className="btn btn-secondary">
            Back
          </button>
          <div className="flex items-center gap-2">
            {current.isOptional && (
              <button type="button" onClick={() => setStep(step + 1)} className="btn btn-ghost hidden sm:inline-flex">
                Skip
              </button>
            )}
            <button type="submit" disabled={isCreating} className="btn btn-primary min-w-28">
              {isCreating ? 'Creating…' : nextLabel}
              {!isCreating && (
                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {isTemplateStep ? <path d="M20 6 9 17l-5-5"/> : <path d="m9 18 6-6-6-6"/>}
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
