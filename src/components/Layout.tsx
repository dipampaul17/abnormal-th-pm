import type { ReactNode } from 'react';

interface TokenUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export default function Layout({
  children,
  apiKey,
  onApiKeyChange,
  tokenUsage,
}: {
  children: ReactNode;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  tokenUsage?: TokenUsage;
}) {
  const cost = tokenUsage
    ? ((tokenUsage.prompt_tokens * 2.5 + tokenUsage.completion_tokens * 10) / 1_000_000).toFixed(4)
    : null;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="h-0.5 bg-emerald-600" />

      <header className="bg-gray-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-sm tracking-wide">Incident Comms AI</span>
          </div>

          <div className="flex items-center gap-4">
            <input
              type="password"
              placeholder="OpenAI API Key"
              value={apiKey}
              onChange={(e) => onApiKeyChange(e.target.value)}
              className="bg-gray-900 border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-gray-300 placeholder:text-gray-600 w-52 focus:outline-none focus:border-emerald-600 transition-colors duration-150"
            />
            <span className="text-xs text-gray-500 hidden sm:block">Abnormal Security</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        {children}
      </main>

      <footer className="border-t border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <span className="text-xs text-gray-400">Powered by GPT-4o</span>
          {tokenUsage && tokenUsage.total_tokens > 0 && (
            <span className="text-xs text-gray-400 font-mono">
              {tokenUsage.total_tokens.toLocaleString()} tokens · ~${cost}
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}
