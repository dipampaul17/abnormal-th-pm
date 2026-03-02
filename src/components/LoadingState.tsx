import type { LifecycleStage } from '../types';
import { STAGES, STAGE_LABELS } from '../types';

export default function LoadingState({ stage }: { stage: LifecycleStage | null }) {
  if (!stage) return null;

  const currentIndex = STAGES.indexOf(stage);
  const stepLabel = `${currentIndex + 1} of ${STAGES.length}`;

  return (
    <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-3">
      <svg className="animate-spin h-4 w-4 text-emerald-600 shrink-0" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-emerald-800">
          Generating {STAGE_LABELS[stage]} update
          <span className="text-emerald-600 font-normal ml-1.5">({stepLabel})</span>
        </p>
        <div className="flex gap-1.5 mt-2">
          {STAGES.map((s, i) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                i < currentIndex ? 'bg-emerald-500' : i === currentIndex ? 'bg-emerald-400 animate-pulse' : 'bg-emerald-200'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
