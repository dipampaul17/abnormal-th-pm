import cloudwatchLogs from '../data/cloudwatch_logs.json';
import prometheusMetrics from '../data/prometheus_metrics.json';
import pagerdutyIncident from '../data/pagerduty_incident.json';
import githubDeployments from '../data/github_deployments.json';
import { slackThread } from '../data/incidentContext';

function utcToPT(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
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
Created: ${utcToPT(pd.created_at)}
Acknowledged: ${utcToPT(pd.acknowledged_at)}
Resolved: ${utcToPT(pd.resolved_at)}
Assigned To: ${pd.assigned_to}

Timeline:
${pd.timeline.map((e) => `  [${utcToPT(e.timestamp)}] (${e.type}) ${e.message}`).join('\n')}`);

  // CloudWatch Logs
  sections.push(`=== CloudWatch Logs ===
${cloudwatchLogs.logs
  .map(
    (l) =>
      `[${utcToPT(l.timestamp)}] ${l.level} (${l.service}): ${l.message}
  Context: ${JSON.stringify(l.context)}`
  )
  .join('\n')}`);

  // Prometheus Metrics
  sections.push(`=== Prometheus Metrics ===
${prometheusMetrics.metrics
  .map((m) => {
    const label = `${m.metric_name} [${Object.entries(m.labels).map(([k, v]) => `${k}=${v}`).join(', ')}]`;
    const vals = m.values
      .map((v) => `  ${utcToPT(v.timestamp)}: ${v.value}`)
      .join('\n');
    return `${label}\n${vals}`;
  })
  .join('\n\n')}`);

  // GitHub Deployments
  sections.push(`=== GitHub Deployments ===
${githubDeployments.deployments
  .map(
    (d) =>
      `[${utcToPT(d.timestamp)}] ${d.service} — PR #${d.pr_number}: ${d.title}
  Author: ${d.author}
  Description: ${d.description}${d.diff_snippet ? `\n  Diff: ${d.diff_snippet}` : ''}`
  )
  .join('\n\n')}`);

  // Slack Thread
  sections.push(`=== Slack #incidents Thread ===
${slackThread}`);

  return sections.join('\n\n');
}
