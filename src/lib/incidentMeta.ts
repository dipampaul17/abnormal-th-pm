import pagerdutyIncident from '../data/pagerduty_incident.json';
import githubDeployments from '../data/github_deployments.json';
import type { IncidentMeta } from '../types';

function utcToPTShort(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
}

function utcToTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
}

export function getIncidentMeta(): IncidentMeta {
  const pd = pagerdutyIncident.incident;
  const start = new Date(pd.created_at);
  const end = new Date(pd.resolved_at);
  const durationMs = end.getTime() - start.getTime();

  return {
    id: pd.id,
    severity: pd.severity,
    service: 'API',
    started_at: utcToPTShort(pd.created_at),
    resolved_at: utcToPTShort(pd.resolved_at),
    duration_minutes: Math.round(durationMs / 60000),
  };
}

export interface TimelineEvent {
  time: string;
  label: string;
  color: string;
  ring: string;
}

export function getTimelineEvents(): TimelineEvent[] {
  const events: TimelineEvent[] = [];

  // Causative deployment
  const causeDeploy = githubDeployments.deployments.find(
    (d) => d.pr_number === 12345
  );
  if (causeDeploy) {
    events.push({
      time: utcToTime(causeDeploy.timestamp),
      label: 'Deploy',
      color: 'bg-blue-500',
      ring: 'ring-blue-100',
    });
  }

  // Alert triggered
  const pd = pagerdutyIncident.incident;
  const trigger = pd.timeline.find((e) => e.type === 'trigger');
  if (trigger) {
    events.push({
      time: utcToTime(trigger.timestamp),
      label: 'Alert',
      color: 'bg-rose-500',
      ring: 'ring-rose-100',
    });
  }

  // Acknowledged
  const ack = pd.timeline.find((e) => e.type === 'acknowledge');
  if (ack) {
    events.push({
      time: utcToTime(ack.timestamp),
      label: 'Acknowledged',
      color: 'bg-amber-500',
      ring: 'ring-amber-100',
    });
  }

  // Rollback deployment
  const rollback = githubDeployments.deployments.find(
    (d) => d.pr_number === 12347
  );
  if (rollback) {
    events.push({
      time: utcToTime(rollback.timestamp),
      label: 'Fix Deployed',
      color: 'bg-emerald-500',
      ring: 'ring-emerald-100',
    });
  }

  // Resolved
  const resolve = pd.timeline.find((e) => e.type === 'resolve');
  if (resolve) {
    events.push({
      time: utcToTime(resolve.timestamp),
      label: 'Resolved',
      color: 'bg-emerald-600',
      ring: 'ring-emerald-100',
    });
  }

  return events;
}
