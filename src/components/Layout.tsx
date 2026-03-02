import type { ReactNode } from 'react';

export default function Layout({
  children,
  apiKey,
  onApiKeyChange,
}: {
  children: ReactNode;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}) {
  return (
    <div className="min-h-screen bg-white">
      {/* Top accent line */}
      <div className="h-0.5 bg-emerald-600" />

      {/* Navigation bar */}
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

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-2">
          <span className="text-xs text-gray-400">Powered by GPT-4o</span>
        </div>
      </footer>
    </div>
  );
}
