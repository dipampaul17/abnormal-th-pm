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
    <nav className="flex border-b border-gray-200">
      {STAGES.map((stage) => {
        const isActive = stage === activeStage;
        const hasUpdate = updates[stage] !== null;

        return (
          <button
            key={stage}
            onClick={() => onSelect(stage)}
            className={`
              relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors duration-150
              ${isActive
                ? `text-gray-900 border-b-2 ${activeBorderClass[stage]}`
                : 'text-gray-500 hover:text-gray-700 border-b-2 border-transparent'
              }
            `}
          >
            <span className={`w-2 h-2 rounded-full ${isActive ? stageColorClass[stage] : 'bg-gray-300'}`} />
            {STAGE_LABELS[stage]}
            {hasUpdate && (
              <svg className="w-3.5 h-3.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </button>
        );
      })}
    </nav>
  );
}
