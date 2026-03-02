import { useState } from 'react';
import type { LifecycleStage, StatusUpdate } from '../types';
import { STAGE_LABELS } from '../types';

const statusBadgeClass: Record<LifecycleStage, string> = {
  investigating: 'bg-amber-50 text-amber-700 border-amber-200',
  identified: 'bg-blue-50 text-blue-700 border-blue-200',
  monitoring: 'bg-gray-50 text-gray-700 border-gray-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function DraftPanel({
  stage,
  update,
  editedMessage,
  isApproved,
  onEdit,
  onRegenerate,
  onApprove,
  loading,
  disabled,
}: {
  stage: LifecycleStage;
  update: StatusUpdate | null;
  editedMessage: string;
  isApproved: boolean;
  onEdit: (text: string) => void;
  onRegenerate: () => void;
  onApprove: () => void;
  loading: boolean;
  disabled?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(editedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!update && !loading) {
    return (
      <div className="border border-gray-200 rounded-xl p-8 text-center">
        <div className="text-gray-400 mb-2">
          <svg className="w-10 h-10 mx-auto" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        </div>
        <p className="text-sm text-gray-500">Click "Generate All Updates" or select a stage to generate a draft.</p>
      </div>
    );
  }

  return (
    <div className={`border rounded-xl transition-colors duration-150 ${isApproved ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-gray-200'}`}>
      {/* Header */}
      {update && (
        <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-gray-900">{update.title}</h3>
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${statusBadgeClass[stage]}`}>
              {STAGE_LABELS[stage]}
            </span>
          </div>
          <span className="text-xs text-gray-400 font-mono">{update.timestamp}</span>
        </div>
      )}

      {/* Body */}
      <div className="p-5">
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-gray-100 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-full" />
            <div className="h-4 bg-gray-100 rounded w-5/6" />
            <div className="h-4 bg-gray-100 rounded w-2/3" />
            <div className="h-4 bg-gray-50 rounded w-4/5 mt-4" />
            <div className="h-4 bg-gray-50 rounded w-full" />
          </div>
        ) : isEditing ? (
          <textarea
            value={editedMessage}
            onChange={(e) => onEdit(e.target.value)}
            onBlur={() => setIsEditing(false)}
            autoFocus
            className="w-full min-h-[200px] text-sm text-gray-800 leading-relaxed border border-gray-200 rounded-lg p-3 focus:outline-none focus:border-emerald-500 resize-y"
          />
        ) : (
          <div
            onClick={() => setIsEditing(true)}
            className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap cursor-text hover:bg-gray-50 rounded-lg p-1 -m-1 transition-colors duration-150 min-h-[100px]"
          >
            {editedMessage}
          </div>
        )}
      </div>

      {/* Actions */}
      {update && !loading && (
        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={onRegenerate}
              disabled={disabled}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
              </svg>
              Regenerate
            </button>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-150"
            >
              {copied ? (
                <>
                  <svg className="w-3.5 h-3.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Copied
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">{editedMessage.length} chars</span>
            <button
              onClick={onApprove}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg transition-colors duration-150 ${
                isApproved
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'text-emerald-700 border border-emerald-300 hover:bg-emerald-50'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              {isApproved ? 'Approved' : 'Approve'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
