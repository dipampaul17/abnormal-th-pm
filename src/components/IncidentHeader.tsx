import { getIncidentMeta } from '../lib/incidentMeta';

const meta = getIncidentMeta();

export default function IncidentHeader({
  onGenerateAll,
  loading,
  hasAny,
  disabled,
}: {
  onGenerateAll: () => void;
  loading: boolean;
  hasAny: boolean;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            {meta.severity}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Resolved
          </span>
        </div>
        <h1 className="text-xl font-semibold text-gray-900">API Performance Degradation</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
          <span>Incident <span className="font-mono">{meta.id}</span></span>
          <span>Service: <span className="font-medium text-gray-700">{meta.service}</span></span>
          <span>Duration: <span className="font-medium text-gray-700">{meta.duration_minutes} min</span></span>
          <span className="font-mono">{meta.started_at} — {meta.resolved_at}</span>
        </div>
      </div>

      <button
        onClick={onGenerateAll}
        disabled={loading || disabled}
        className="shrink-0 inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Generating...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            </svg>
            {hasAny ? 'Regenerate All' : 'Generate All Updates'}
          </>
        )}
      </button>
    </div>
  );
}
