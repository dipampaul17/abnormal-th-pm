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

  const hasKey = apiKey.trim().length > 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="h-0.5 bg-emerald-600" />

      <header className="bg-gray-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-semibold text-sm tracking-wide">Incident Comms AI</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <input
                type="password"
                placeholder="sk-..."
                aria-label="OpenAI API Key"
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                className="bg-gray-900 border border-gray-700 rounded-lg pl-3 pr-8 py-1.5 text-xs text-gray-300 placeholder:text-gray-600 w-48 focus:outline-none focus:ring-2 focus:ring-emerald-600/50 focus:border-emerald-600 transition-all duration-150"
              />
              {hasKey ? (
                <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
                </svg>
              )}
            </div>
            <span className="text-[10px] text-gray-500 hidden sm:block leading-tight">
              {hasKey ? 'Key set' : 'Step 1: Enter API key'}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {children}
      </main>

      <footer className="border-t border-gray-200 bg-white py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <span className="text-xs text-gray-400">Powered by GPT-4o &middot; Abnormal Security</span>
          {tokenUsage && tokenUsage.total_tokens > 0 && (
            <span className="text-xs text-gray-400 font-mono">
              {tokenUsage.total_tokens.toLocaleString()} tokens &middot; ~${cost}
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}
