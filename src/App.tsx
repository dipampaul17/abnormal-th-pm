import { useState } from 'react';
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
              <p className="text-sm font-medium text-rose-800">Generation Error</p>
              <p className="text-xs text-rose-600 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {noApiKey && !error && (
          <div className="border border-amber-200 bg-amber-50 rounded-xl px-4 py-3 flex items-start gap-3">
            <svg className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-medium text-amber-800">API Key Required</p>
              <p className="text-xs text-amber-600 mt-0.5">Enter your OpenAI API key in the header to generate status updates.</p>
            </div>
          </div>
        )}

        {loading && loadingStage && loadingStage !== activeStage && (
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
