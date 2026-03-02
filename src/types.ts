export type LifecycleStage = 'investigating' | 'identified' | 'monitoring' | 'resolved';

export interface Confidence {
  factual_accuracy: number;
  tone_alignment: number;
  no_internal_leakage: number;
}

export interface StatusUpdate {
  title: string;
  status: LifecycleStage;
  timestamp: string;
  message: string;
  affected_services: string[];
  confidence: Confidence;
  reasoning: string;
}

export interface IncidentMeta {
  id: string;
  severity: string;
  service: string;
  started_at: string;
  resolved_at: string;
  duration_minutes: number;
}

export const STAGES: LifecycleStage[] = ['investigating', 'identified', 'monitoring', 'resolved'];

export const STAGE_LABELS: Record<LifecycleStage, string> = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};