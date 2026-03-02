import cloudwatchLogs from '../data/cloudwatch_logs.json';
import prometheusMetrics from '../data/prometheus_metrics.json';
import pagerdutyIncident from '../data/pagerduty_incident.json';
import githubDeployments from '../data/github_deployments.json';
import { slackThread } from '../data/incidentContext';

// Data timestamps use Z suffix but represent Pacific Time (the Slack thread
// confirms "2:23 PM Pacific Time" = 2025-01-15T14:23:00Z). Format in UTC
// to preserve literal hour values, then label as PT.
function toPT(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso)) + ' PT';
}

export function assembleIncidentContext(): string {
  const sections: string[] = [];

  // PagerDuty
  const pd = pagerdutyIncident.incident;
  sections.push(`=== PagerDuty Incident ===
ID: ${pd.id}
Title: ${pd.title}
Severity: ${pd.severity}
Status: ${pd.status}
Service: ${pd.service}
Created: ${toPT(pd.created_at)}
Acknowledged: ${toPT(pd.acknowledged_at)}
Resolved: ${toPT(pd.resolved_at)}
Assigned To: ${pd.assigned_to}

Timeline:
${pd.timeline.map((e) => `  [${toPT(e.timestamp)}] (${e.type}) ${e.message}`).join('\n')}`);

  // CloudWatch Logs
  sections.push(`=== CloudWatch Logs ===
${cloudwatchLogs.logs
  .map(
    (l) =>
      `[${toPT(l.timestamp)}] ${l.level} (${l.service}): ${l.message}
  Context: ${JSON.stringify(l.context)}`
  )
  .join('\n')}`);

  // Prometheus Metrics
  sections.push(`=== Prometheus Metrics ===
${prometheusMetrics.metrics
  .map((m) => {
    const label = `${m.metric_name} [${Object.entries(m.labels).map(([k, v]) => `${k}=${v}`).join(', ')}]`;
    const vals = m.values
      .map((v) => `  ${toPT(v.timestamp)}: ${v.value}`)
      .join('\n');
    return `${label}\n${vals}`;
  })
  .join('\n\n')}`);

  // GitHub Deployments
  sections.push(`=== GitHub Deployments ===
${githubDeployments.deployments
  .map(
    (d) =>
      `[${toPT(d.timestamp)}] ${d.service} — PR #${d.pr_number}: ${d.title}
  Author: ${d.author}
  Description: ${d.description}${d.diff_snippet ? `\n  Diff: ${d.diff_snippet}` : ''}`
  )
  .join('\n\n')}`);

  // Slack Thread
  sections.push(`=== Slack #incidents Thread ===
${slackThread}`);

  return sections.join('\n\n');
}
