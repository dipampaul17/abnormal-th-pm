import type { Confidence } from '../types';

function Bar({ label, value }: { label: string; value: number }) {
  const pct = Math.round(value * 100);
  const color = value > 0.8 ? 'bg-emerald-500' : value > 0.6 ? 'bg-amber-500' : 'bg-rose-500';

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-500 w-32 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-mono text-gray-600 w-10 text-right">{pct}%</span>
    </div>
  );
}

export default function ConfidenceBar({ confidence }: { confidence: Confidence | null }) {
  if (!confidence) return null;

  return (
    <div className="border border-gray-200 rounded-xl p-4 space-y-2.5">
      <h4 className="text-xs font-semibold text-gray-700 mb-1">Confidence Scores</h4>
      <Bar label="Factual Accuracy" value={confidence.factual_accuracy} />
      <Bar label="Tone Alignment" value={confidence.tone_alignment} />
      <Bar label="No Internal Leakage" value={confidence.no_internal_leakage} />
    </div>
  );
}
