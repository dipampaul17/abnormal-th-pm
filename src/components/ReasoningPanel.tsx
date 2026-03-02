import { useState } from 'react';
import type { StatusUpdate } from '../types';

export default function ReasoningPanel({
  update,
  loading,
  analysis,
}: {
  update: StatusUpdate | null;
  loading: boolean;
  analysis: string | null;
}) {
  const [showAnalysis, setShowAnalysis] = useState(false);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">AI Reasoning</h3>
        <div className="space-y-2.5 animate-pulse">
          <div className="h-3 bg-gray-100 rounded w-full" />
          <div className="h-3 bg-gray-100 rounded w-4/5" />
          <div className="h-3 bg-gray-100 rounded w-3/4" />
        </div>
      </div>
    );
  }

  if (!update) {
    return (
      <div className="bg-white border border-dashed border-gray-300 rounded-xl p-5">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">AI Reasoning</h3>
        <p className="text-xs text-gray-400 leading-relaxed">
          The model's reasoning and translation decisions will appear here after generating an update.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">AI Reasoning</h3>
          <p className="text-xs text-gray-600 leading-relaxed">{update.reasoning}</p>
        </div>

        <div className="pt-3 border-t border-gray-100">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Affected Services</h4>
          <div className="flex flex-wrap gap-1.5">
            {update.affected_services.map((svc) => (
              <span key={svc} className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-50 border border-gray-200 text-gray-600 font-medium">
                {svc}
              </span>
            ))}
          </div>
        </div>
      </div>

      {analysis && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setShowAnalysis(!showAnalysis)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
          >
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Internal Analysis
            </span>
            <svg
              className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${showAnalysis ? 'rotate-90' : ''}`}
              fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
          {showAnalysis && (
            <div className="px-4 pb-4 border-t border-gray-100">
              <p className="text-[10px] text-amber-600 mt-3 mb-2 font-medium">For reviewer reference only -- never shared with customers</p>
              <pre className="text-xs text-gray-600 bg-gray-50 border border-gray-100 rounded-lg p-3 overflow-x-auto max-h-64 font-mono leading-relaxed whitespace-pre-wrap">
                {analysis}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
