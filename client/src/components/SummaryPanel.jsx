import { useState, useEffect } from 'react';
import { api } from '../api.js';

const SummaryPanel = ({ roomId }) => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generating, setGenerating] = useState(false);
  const [summaries, setSummaries] = useState([]);

  // Load latest summary on mount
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
        // Reload all summaries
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
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">AI Summary</h2>
        <button
          onClick={handleGenerateSummary}
          disabled={generating}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {generating ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Generating...
            </>
          ) : (
            <>🤖 Summarize Day</>
          )}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 m-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="text-center text-gray-500 mt-8">
            Loading summary...
          </div>
        ) : summary ? (
          <div className="space-y-4">
            {/* Latest Summary */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">Latest Summary</h3>
                <span className="text-xs text-gray-500">
                  {formatDate(summary.createdAt)}
                </span>
              </div>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {summary.content}
                </p>
              </div>
              {summary.nextSuggestion && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="font-semibold text-gray-800 mb-2">Next Steps:</h4>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">
                    {summary.nextSuggestion}
                  </div>
                </div>
              )}
            </div>

            {/* Previous Summaries */}
            {summaries.length > 1 && (
              <div className="mt-6">
                <h3 className="text-lg font-bold text-gray-800 mb-3">Previous Summaries</h3>
                <div className="space-y-3">
                  {summaries.slice(0, 4).map((s, index) => {
                    if (s.summaryId === summary.summaryId) return null;
                    return (
                      <div key={s.summaryId || index} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold text-gray-600">Summary</span>
                          <span className="text-xs text-gray-500">
                            {formatDate(s.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 line-clamp-3">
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
          <div className="text-center text-gray-500 mt-8">
            <div className="mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-lg mb-2">No summary yet</p>
            <p className="text-sm mb-4">Generate an AI-powered summary of your team's progress</p>
            <button
              onClick={handleGenerateSummary}
              disabled={generating}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50"
            >
              {generating ? 'Generating...' : 'Generate First Summary'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryPanel;

