import { useMemo } from 'react';
import { TEMPLATES } from '../../../lib/constants';
import { buildResumeFromAnswers, type GuidedAnswers } from '../../../lib/guided';
import type { Resume, TemplateId } from '../../../types/resume';
import { TemplateThumb } from '../TemplateThumb';
import type { StepProps } from '../types';

export function TemplateStep({ answers, onChange }: StepProps) {
  // Previews depend on everything except the chosen template, so picking one doesn't rebuild all of them.
  const contentKey = JSON.stringify({ ...answers, template: null });
  const previews = useMemo(() => {
    const content = JSON.parse(contentKey) as GuidedAnswers;
    return new Map<TemplateId, Resume>(TEMPLATES.map((t) => [t.id, buildResumeFromAnswers(content, t.id)]));
  }, [contentKey]);

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
      {TEMPLATES.map((template) => (
        <TemplateThumb
          key={template.id}
          resume={previews.get(template.id)!}
          name={template.name}
          description={template.description}
          isSelected={answers.template === template.id}
          onSelect={() => onChange({ ...answers, template: template.id })}
        />
      ))}
    </div>
  );
}
