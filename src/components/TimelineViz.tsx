import { getTimelineEvents } from '../lib/incidentMeta';

const events = getTimelineEvents();

export default function TimelineViz() {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 overflow-x-auto">
      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Incident Timeline &mdash; Jan 15, 2025 (PT)</h4>
      <div className="relative flex items-center justify-between min-w-[500px] px-2">
        <div className="absolute top-3 left-6 right-6 h-px bg-gray-200" />
        {events.map((evt, i) => (
          <div key={i} className="relative flex flex-col items-center z-10">
            <div className={`w-6 h-6 rounded-full ${evt.color} ring-4 ${evt.ring} flex items-center justify-center shadow-sm`}>
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>
            <span className="mt-2 text-xs font-medium text-gray-700 whitespace-nowrap">{evt.label}</span>
            <span className="text-[10px] text-gray-400 font-mono">{evt.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
