import { useState, useEffect } from 'react';
import { api } from '../api.js';

const SummaryPanel = ({ roomId }) => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [summaries, setSummaries] = useState([]);

  useEffect(() => {
    if (roomId) {
      loadLatestSummary();
      loadAllSummaries();
    }
  }, [roomId]);

  const loadLatestSummary = async () => {
    try {
      setLoading(true);
      const response = await api.getLatestSummary(roomId);
      if (response.success && response.summary) {
        setSummary(response.summary);
      }
    } catch (err) {
      console.error('Error loading summary:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAllSummaries = async () => {
    try {
      const response = await api.getAllSummaries(roomId, 5);
      if (response.success) {
        setSummaries(response.summaries || []);
      }
    } catch (err) {
      console.error('Error loading summaries:', err);
    }
  };

  const handleGenerateSummary = async () => {
    try {
      setGenerating(true);
      setError('');
      const response = await api.generateSummary(roomId);
      if (response.success) {
        setSummary({
          summaryId: response.summaryId,
          content: response.summary,
          nextSuggestion: response.nextSteps?.join('\n') || '',
          createdAt: response.summaryId
        });
        await loadAllSummaries();
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate summary. Make sure OPENROUTER_API_KEY is set.');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#36393f]">
      {/* Header */}
      <div className="h-14 bg-[#36393f] border-b border-black/20 px-6 flex justify-between items-center shadow-sm">
        <h2 className="text-xl font-bold text-white">AI Summary</h2>
        <button
          onClick={handleGenerateSummary}
          disabled={generating}
          className="px-4 py-2 bg-gradient-to-r from-[#5865F2] to-purple-600 text-white rounded-lg hover:from-[#4752C4] hover:to-purple-700 transition-all transform hover:scale-105 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 animate-pulse"
        >
          {generating ? (
            <>
              <div className="animate-spin">⚡</div>
              Generating...
            </>
          ) : (
            <>🤖 Summarize Progress</>
          )}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="mx-6 mt-4 bg-red-600/20 border border-red-600/50 text-red-300 px-4 py-2 rounded-lg text-sm animate-slideDown">
          {error}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 hide-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            <div className="animate-spin text-4xl">⏳</div>
          </div>
        ) : summary ? (
          <div className="space-y-6 max-w-4xl mx-auto">
            {/* Latest Summary */}
            <div className="bg-gradient-to-br from-[#2f3136] to-[#25272a] rounded-xl border border-[#5865F2]/30 p-8 shadow-xl hover-glow animate-slideUp">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  <span>✨</span> Latest Summary
                </h3>
                <span className="text-xs text-gray-400">
                  {formatDate(summary.createdAt)}
                </span>
              </div>
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-200 whitespace-pre-wrap leading-relaxed text-lg">
                  {summary.content}
                </p>
              </div>
              {summary.nextSuggestion && (
                <div className="mt-6 pt-6 border-t border-gray-700">
                  <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <span>🎯</span> Next Steps:
                  </h4>
                  <div className="text-gray-200 whitespace-pre-wrap bg-[#1E2124]/50 rounded-lg p-4">
                    {summary.nextSuggestion}
                  </div>
                </div>
              )}
            </div>

            {/* Previous Summaries */}
            {summaries.length > 1 && (
              <div className="mt-8">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span>📚</span> Previous Summaries
                </h3>
                <div className="space-y-3">
                  {summaries.slice(0, 4).map((s, index) => {
                    if (s.summaryId === summary.summaryId) return null;
                    return (
                      <div key={s.summaryId || index} className="bg-[#2f3136] rounded-lg border border-gray-700/50 p-4 hover:border-[#5865F2]/50 transition-all animate-slideUp">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold text-gray-400">Summary</span>
                          <span className="text-xs text-gray-500">
                            {formatDate(s.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-300 line-clamp-3">
                          {s.content || s.summary}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-gray-400 mt-20 animate-fadeIn">
            <div className="text-6xl mb-4">🤖</div>
            <p className="text-xl mb-2">No summary yet</p>
            <p className="text-sm mb-6">Generate an AI-powered summary of your team's progress</p>
            <button
              onClick={handleGenerateSummary}
              disabled={generating}
              className="px-8 py-4 bg-gradient-to-r from-[#5865F2] to-purple-600 text-white rounded-lg hover:from-[#4752C4] hover:to-purple-700 transition-all transform hover:scale-105 font-medium disabled:opacity-50 flex items-center gap-2 mx-auto"
            >
              {generating ? (
                <>
                  <div className="animate-spin">⚡</div>
                  Generating...
                </>
              ) : (
                <>🤖 Generate First Summary</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryPanel;
