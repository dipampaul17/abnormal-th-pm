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

export interface TokenUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

let totalUsage: TokenUsage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };

function detectLeakage(message: string): string[] {
  const lower = message.toLowerCase();
  const found: string[] = [];
  for (const term of FORBIDDEN_TERMS) {
    if (lower.includes(term.toLowerCase())) {
      found.push(term);
    }
  }
  return found;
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

interface APIResponse {
  content: string;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

async function callAPI(
  system: string,
  userMessage: string,
  apiKey?: string
): Promise<APIResponse> {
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

  if (data.usage) {
    totalUsage = {
      prompt_tokens: totalUsage.prompt_tokens + (data.usage.prompt_tokens || 0),
      completion_tokens: totalUsage.completion_tokens + (data.usage.completion_tokens || 0),
      total_tokens: totalUsage.total_tokens + (data.usage.total_tokens || 0),
    };
  }

  return data;
}

async function getAnalysis(apiKey?: string): Promise<string> {
  if (cachedAnalysis) return cachedAnalysis;

  const context = assembleIncidentContext();
  const resp = await callAPI(
    ANALYSIS_PROMPT,
    `Analyze this incident data and return the structured JSON analysis:\n\n${context}`,
    apiKey
  );

  cachedAnalysis = resp.content;
  return resp.content;
}

export async function generateStatusUpdate(
  stage: LifecycleStage,
  apiKey?: string
): Promise<StatusUpdate> {
  const analysis = await getAnalysis(apiKey);
  const { system, user } = buildGenerationPrompt(stage, analysis);

  const resp = await callAPI(system, user, apiKey);
  const parsed = parseJSON(resp.content) as StatusUpdate;

  parsed.status = stage;

  const leaked = detectLeakage(parsed.message);
  if (leaked.length > 0) {
    parsed.confidence.no_internal_leakage = Math.max(0, parsed.confidence.no_internal_leakage - 0.3);
    parsed.reasoning += ` [LEAKAGE WARNING: Detected forbidden terms: ${leaked.join(', ')}. Review before publishing.]`;
  }

  return parsed;
}

export function getAnalysisCache(): string | null {
  return cachedAnalysis;
}

export function getTokenUsage(): TokenUsage {
  return { ...totalUsage };
}

export function clearAnalysisCache() {
  cachedAnalysis = null;
  totalUsage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
}
