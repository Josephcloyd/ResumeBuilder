import { memo, useEffect, useRef, useState } from 'react';
import type { Resume } from '../../types/resume';
import { pageGeometry } from '../../lib/units';
import { ResumeDoc } from '../resume/ResumeDoc';

interface TemplateThumbProps {
  resume: Resume;
  name: string;
  description: string;
  isSelected: boolean;
  onSelect: () => void;
}

/** Scaled-down first page of the user's own resume in one template; rendered only once scrolled into view. */
export const TemplateThumb = memo(function TemplateThumb({ resume, name, description, isSelected, onSelect }: TemplateThumbProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const geom = pageGeometry(resume);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const resize = new ResizeObserver(() => setWidth(frame.clientWidth));
    resize.observe(frame);
    const reveal = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          reveal.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    reveal.observe(frame);
    return () => {
      resize.disconnect();
      reveal.disconnect();
    };
  }, []);

  const scale = width ? width / geom.width : 0;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={`group flex flex-col overflow-hidden rounded-xl border bg-surface text-left transition-all hover:-translate-y-0.5 hover:shadow-card ${
        isSelected ? 'border-brand ring-2 ring-brand shadow-card' : 'border-line'
      }`}
    >
      <div
        ref={frameRef}
        className="rf-thumb relative w-full overflow-hidden border-b border-line bg-white"
        style={{ aspectRatio: `${geom.width} / ${geom.height}` }}
        aria-hidden="true"
        inert
      >
        {isVisible && scale > 0 && (
          <div style={{ width: geom.width, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
            <ResumeDoc resume={resume} />
          </div>
        )}
        {isSelected && (
          <span className="absolute right-2 top-2 rounded bg-brand px-2 py-0.5 text-[10px] font-bold text-white shadow-soft">
            Selected
          </span>
        )}
      </div>
      <span className="block p-3">
        <span className="block text-sm font-semibold text-ink">{name}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">{description}</span>
      </span>
    </button>
  );
});
