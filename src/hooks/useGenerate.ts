import { useState, useCallback, useRef } from 'react';
import type { LifecycleStage, StatusUpdate } from '../types';
import { STAGES } from '../types';
import { generateStatusUpdate, clearAnalysisCache, getAnalysisCache, getTokenUsage } from '../lib/generateComms';
import type { TokenUsage } from '../lib/generateComms';

export function useGenerate() {
  const [updates, setUpdates] = useState<Record<LifecycleStage, StatusUpdate | null>>({
    investigating: null,
    identified: null,
    monitoring: null,
    resolved: null,
  });
  const [editedMessages, setEditedMessages] = useState<Record<LifecycleStage, string>>({
    investigating: '',
    identified: '',
    monitoring: '',
    resolved: '',
  });
  const [approved, setApproved] = useState<Record<LifecycleStage, boolean>>({
    investigating: false,
    identified: false,
    monitoring: false,
    resolved: false,
  });
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState<LifecycleStage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [tokenUsage, setTokenUsage] = useState<TokenUsage>({ prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 });
  const isGenerating = useRef(false);

  const generate = useCallback(
    async (stage: LifecycleStage) => {
      if (isGenerating.current) return;
      isGenerating.current = true;
      setLoading(true);
      setLoadingStage(stage);
      setError(null);
      try {
        const update = await generateStatusUpdate(stage, apiKey || undefined);
        setUpdates((prev) => ({ ...prev, [stage]: update }));
        setEditedMessages((prev) => ({ ...prev, [stage]: update.message }));
        setApproved((prev) => ({ ...prev, [stage]: false }));
        setAnalysis(getAnalysisCache());
        setTokenUsage(getTokenUsage());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Generation failed');
      } finally {
        setLoading(false);
        setLoadingStage(null);
        isGenerating.current = false;
      }
    },
    [apiKey]
  );

  const generateAll = useCallback(async () => {
    if (isGenerating.current) return;
    isGenerating.current = true;
    clearAnalysisCache();
    for (const stage of STAGES) {
      setLoadingStage(stage);
      setLoading(true);
      setError(null);
      try {
        const update = await generateStatusUpdate(stage, apiKey || undefined);
        setUpdates((prev) => ({ ...prev, [stage]: update }));
        setEditedMessages((prev) => ({ ...prev, [stage]: update.message }));
        setApproved((prev) => ({ ...prev, [stage]: false }));
        setAnalysis(getAnalysisCache());
        setTokenUsage(getTokenUsage());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Generation failed');
        setLoading(false);
        setLoadingStage(null);
        isGenerating.current = false;
        return;
      }
    }
    setLoading(false);
    setLoadingStage(null);
    isGenerating.current = false;
  }, [apiKey]);

  const setEditedMessage = useCallback((stage: LifecycleStage, text: string) => {
    setEditedMessages((prev) => ({ ...prev, [stage]: text }));
  }, []);

  const approveStage = useCallback((stage: LifecycleStage) => {
    setApproved((prev) => ({ ...prev, [stage]: !prev[stage] }));
  }, []);

  return {
    updates,
    editedMessages,
    approved,
    loading,
    loadingStage,
    error,
    apiKey,
    setApiKey,
    generate,
    generateAll,
    setEditedMessage,
    approveStage,
    analysis,
    tokenUsage,
  };
}
