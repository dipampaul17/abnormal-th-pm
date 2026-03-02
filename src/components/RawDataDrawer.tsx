import { useState } from 'react';
import cloudwatchLogs from '../data/cloudwatch_logs.json';
import prometheusMetrics from '../data/prometheus_metrics.json';
import pagerdutyIncident from '../data/pagerduty_incident.json';
import githubDeployments from '../data/github_deployments.json';
import { slackThread } from '../data/incidentContext';

const sections = [
  { key: 'pagerduty', label: 'PagerDuty Incident', data: JSON.stringify(pagerdutyIncident, null, 2) },
  { key: 'cloudwatch', label: 'CloudWatch Logs', data: JSON.stringify(cloudwatchLogs, null, 2) },
  { key: 'prometheus', label: 'Prometheus Metrics', data: JSON.stringify(prometheusMetrics, null, 2) },
  { key: 'github', label: 'GitHub Deployments', data: JSON.stringify(githubDeployments, null, 2) },
  { key: 'slack', label: 'Slack Thread', data: slackThread },
];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`w-4 h-4 text-gray-400 transition-transform duration-150 ${open ? 'rotate-90' : ''}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}

export default function RawDataDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());

  const toggleSection = (key: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-5 py-3 flex items-center justify-between text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
      >
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125v-3.75" />
          </svg>
          Raw Incident Data
          <span className="text-[10px] font-normal text-gray-400 ml-1">({sections.length} sources)</span>
        </span>
        <ChevronIcon open={isOpen} />
      </button>

      {isOpen && (
        <div className="border-t border-gray-100">
          {sections.map((s) => (
            <div key={s.key} className="border-b border-gray-100 last:border-0">
              <button
                onClick={() => toggleSection(s.key)}
                className="w-full px-5 py-2.5 flex items-center gap-2 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
              >
                <ChevronIcon open={openSections.has(s.key)} />
                {s.label}
              </button>
              {openSections.has(s.key) && (
                <div className="px-5 pb-3">
                  <pre className="text-xs text-gray-600 bg-gray-50 border border-gray-100 rounded-lg p-3 overflow-x-auto max-h-64 font-mono leading-relaxed">
                    {s.data}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
