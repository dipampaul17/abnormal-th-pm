import { useState, useEffect, useRef } from 'react';
import type { LifecycleStage } from './types';
import { STAGES } from './types';
import { useGenerate } from './hooks/useGenerate';
import Layout from './components/Layout';
import IncidentHeader from './components/IncidentHeader';
import TimelineViz from './components/TimelineViz';
import LifecycleNav from './components/LifecycleNav';
import DraftPanel from './components/DraftPanel';
import ReasoningPanel from './components/ReasoningPanel';
import ConfidenceBar from './components/ConfidenceBar';
import RawDataDrawer from './components/RawDataDrawer';
import LoadingState from './components/LoadingState';

export default function App() {
  const [activeStage, setActiveStage] = useState<LifecycleStage>('investigating');
  const {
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
  } = useGenerate();

  // Auto-follow loading stage so user sees each draft as it completes.
  // When generation finishes (loadingStage goes null), reset to first
  // tab so the reviewer naturally starts from Investigating.
  const prevLoadingStage = useRef(loadingStage);
  useEffect(() => {
    if (loadingStage) {
      setActiveStage(loadingStage);
    } else if (prevLoadingStage.current !== null) {
      // Generation just finished — reset to Investigating for review
      setActiveStage('investigating');
    }
    prevLoadingStage.current = loadingStage;
  }, [loadingStage]);

  const currentUpdate = updates[activeStage];
  const hasAny = STAGES.some((s) => updates[s] !== null);
  const isCurrentLoading = loading && loadingStage === activeStage;
  const noApiKey = !apiKey.trim();

  return (
    <Layout apiKey={apiKey} onApiKeyChange={setApiKey} tokenUsage={tokenUsage}>
      <div className="space-y-6">
        <IncidentHeader
          onGenerateAll={generateAll}
          loading={loading}
          hasAny={hasAny}
          disabled={noApiKey}
        />

        <TimelineViz />

        {error && (
          <div className="border border-rose-200 bg-rose-50 rounded-xl px-4 py-3 flex items-start gap-3">
            <svg className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-medium text-rose-800">Generation failed</p>
              <p className="text-xs text-rose-600 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {loading && loadingStage && (
          <LoadingState stage={loadingStage} />
        )}

        <LifecycleNav activeStage={activeStage} onSelect={setActiveStage} updates={updates} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <DraftPanel
              stage={activeStage}
              update={currentUpdate}
              editedMessage={editedMessages[activeStage]}
              isApproved={approved[activeStage]}
              onEdit={(text) => setEditedMessage(activeStage, text)}
              onRegenerate={() => generate(activeStage)}
              onApprove={() => approveStage(activeStage)}
              loading={isCurrentLoading}
              disabled={noApiKey}
            />
            <ConfidenceBar confidence={currentUpdate?.confidence ?? null} />
          </div>
          <div>
            <ReasoningPanel
              update={currentUpdate}
              loading={isCurrentLoading}
              analysis={analysis}
            />
          </div>
        </div>

        <RawDataDrawer />
      </div>
    </Layout>
  );
}
