import type { LifecycleStage, StatusUpdate } from '../types';
import { assembleIncidentContext } from './assembleContext';
import { ANALYSIS_PROMPT, buildGenerationPrompt } from './prompts';

let cachedAnalysis: string | null = null;

const FORBIDDEN_TERMS = [
  'rds-prod-main', 'api-gateway', 'connection pool', 'connection_pool',
  'alice.engineer', 'bob.sre', 'alice', 'bob', 'john.dev', 'jane.dev',
  'pagerduty', 'cloudwatch', 'prometheus', 'grafana', 'datadog',
  'pr #', 'pr#', 'pull request', 'commit', 'sha',
  'rollback', 'revert', 'deployment', 'deploy',
  'p99', 'p50', 'p95', '500 error', '5xx', '4xx',
  'http_client', 'timeout: 30s', 'timeout: 10s',
  'connection timeout', 'pool size', 'pool exhaustion',
  'rds', 'ec2', 'ecs', 'kubernetes', 'k8s', 'docker',
  'oncall', 'on-call', 'slack', 'jira', 'github',
  '#incidents', '#incident',
  'abc123', 'def456', 'xyz789',
  '12345', '12340', '12347',
];

export interface LeakageWarning {
  term: string;
  position: number;
}

function detectLeakage(message: string): LeakageWarning[] {
  const lower = message.toLowerCase();
  const warnings: LeakageWarning[] = [];
  for (const term of FORBIDDEN_TERMS) {
    const idx = lower.indexOf(term.toLowerCase());
    if (idx !== -1) {
      warnings.push({ term, position: idx });
    }
  }
  return warnings;
}

function parseJSON(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch { /* fallthrough */ }

  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch { /* fallthrough */ }
  }

  const first = raw.indexOf('{');
  const last = raw.lastIndexOf('}');
  if (first !== -1 && last > first) {
    try {
      return JSON.parse(raw.slice(first, last + 1));
    } catch { /* fallthrough */ }
  }

  throw new Error('Failed to parse JSON from response');
}

async function callAPI(
  system: string,
  userMessage: string,
  apiKey?: string
): Promise<string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiKey) {
    headers['x-api-key'] = apiKey;
  }

  const res = await fetch('/api/generate', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      system,
      messages: [{ role: 'user', content: userMessage }],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || `API error: ${res.status}`);
  }

  const data = await res.json();
  return data.content;
}

async function getAnalysis(apiKey?: string): Promise<string> {
  if (cachedAnalysis) return cachedAnalysis;

  const context = assembleIncidentContext();
  const raw = await callAPI(
    ANALYSIS_PROMPT,
    `Analyze this incident data and return the structured JSON analysis:\n\n${context}`,
    apiKey
  );

  cachedAnalysis = raw;
  return raw;
}

export async function generateStatusUpdate(
  stage: LifecycleStage,
  apiKey?: string
): Promise<StatusUpdate> {
  const analysis = await getAnalysis(apiKey);

  // Generation step receives ONLY the analysis — never raw data
  const { system, user } = buildGenerationPrompt(stage, analysis);

  const raw = await callAPI(system, user, apiKey);
  const parsed = parseJSON(raw) as StatusUpdate;

  parsed.status = stage;

  // Post-generation leakage detection
  const warnings = detectLeakage(parsed.message);
  if (warnings.length > 0) {
    const leaked = warnings.map((w) => w.term).join(', ');
    parsed.confidence.no_internal_leakage = Math.max(0, parsed.confidence.no_internal_leakage - 0.3);
    parsed.reasoning += ` [LEAKAGE WARNING: Detected forbidden terms: ${leaked}. Review and edit before publishing.]`;
  }

  return parsed;
}

export function getAnalysisCache(): string | null {
  return cachedAnalysis;
}

export function clearAnalysisCache() {
  cachedAnalysis = null;
}
