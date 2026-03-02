import type { LifecycleStage, StatusUpdate } from '../types';
import { STAGES, STAGE_LABELS } from '../types';

const stageColorClass: Record<LifecycleStage, string> = {
  investigating: 'bg-amber-500',
  identified: 'bg-blue-500',
  monitoring: 'bg-gray-500',
  resolved: 'bg-emerald-500',
};

const activeBorderClass: Record<LifecycleStage, string> = {
  investigating: 'border-amber-500',
  identified: 'border-blue-500',
  monitoring: 'border-gray-500',
  resolved: 'border-emerald-500',
};

export default function LifecycleNav({
  activeStage,
  onSelect,
  updates,
}: {
  activeStage: LifecycleStage;
  onSelect: (stage: LifecycleStage) => void;
  updates: Record<LifecycleStage, StatusUpdate | null>;
}) {
  return (
    <nav className="bg-white border border-gray-200 rounded-xl flex overflow-hidden" role="tablist">
      {STAGES.map((stage, i) => {
        const isActive = stage === activeStage;
        const hasUpdate = updates[stage] !== null;

        return (
          <button
            key={stage}
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(stage)}
            className={`
              relative flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500
              ${i > 0 ? 'border-l border-gray-200' : ''}
              ${isActive
                ? `text-gray-900 bg-gray-50 border-b-2 ${activeBorderClass[stage]}`
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50/50 border-b-2 border-transparent'
              }
            `}
          >
            {hasUpdate ? (
              <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
              </svg>
            ) : (
              <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? stageColorClass[stage] : 'bg-gray-300'}`} />
            )}
            {STAGE_LABELS[stage]}
          </button>
        );
      })}
    </nav>
  );
}
