/**
 * History - Page displaying past recording sessions
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History as HistoryIcon, Trash2, Mic, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useHistory } from '../hooks/useHistory';
import { HistoryCard } from '../components/HistoryCard';
import { CircularScore } from '../components/CircularScore';
import './History.css';

export function History() {
  const navigate = useNavigate();
  const { history, deleteSession, clearHistory, getAverageScores, getTrendData } = useHistory();

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const avgScores = getAverageScores();
  const clarityTrend = getTrendData('clarity', 10);
  const confidenceTrend = getTrendData('confidence', 10);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this recording?')) {
      deleteSession(id);
    }
  };

  const handleClearAll = () => {
    clearHistory();
    setShowClearConfirm(false);
  };

  return (
    <div className="history-page">
      {/* Header */}
      <header className="history-page__header">
        <button className="history-page__back" onClick={() => navigate('/')}>
          <span>&larr;</span> Back
        </button>
        <h1 className="history-page__title">
          <HistoryIcon size={24} />
          Recording History
        </h1>
        {history.length > 0 && (
          <button
            className="history-page__clear"
            onClick={() => setShowClearConfirm(true)}
          >
            <Trash2 size={16} />
            Clear All
          </button>
        )}
      </header>

      {history.length === 0 ? (
        /* Empty state */
        <div className="history-page__empty">
          <div className="history-page__empty-icon">
            <Mic size={48} />
          </div>
          <h2>No recordings yet</h2>
          <p>Start practicing to see your speech analysis history here.</p>
          <button className="history-page__empty-cta" onClick={() => navigate('/')}>
            Start Recording
          </button>
        </div>
      ) : (
        <>
          {/* Stats overview */}
          <section className="history-page__stats">
            <div className="history-page__stat-card">
              <span className="history-page__stat-value">{history.length}</span>
              <span className="history-page__stat-label">Sessions</span>
            </div>
            <div className="history-page__stat-card">
              <CircularScore score={avgScores.clarity} label="Avg Clarity" size="small" />
            </div>
            <div className="history-page__stat-card">
              <CircularScore score={avgScores.confidence} label="Avg Confidence" size="small" />
            </div>
            <div className="history-page__stat-card history-page__stat-card--wpm">
              <span className="history-page__stat-value">{avgScores.pace || '—'}</span>
              <span className="history-page__stat-label">Avg WPM</span>
            </div>
          </section>

          {/* Sessions list */}
          <section className="history-page__sessions">
            <h2 className="history-page__section-title">Recent Sessions</h2>
            <div className="history-page__list">
              {history.map((session, index) => (
                <div
                  key={session.id}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <HistoryCard
                    session={session}
                    onDelete={handleDelete}
                    onClick={() => navigate(`/results/${session.id}`)}
                  />
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Clear confirmation modal */}
      {showClearConfirm && (
        <div className="history-page__modal-overlay" onClick={() => setShowClearConfirm(false)}>
          <div className="history-page__modal" onClick={(e) => e.stopPropagation()}>
            <div className="history-page__modal-icon">
              <AlertCircle size={48} />
            </div>
            <h3>Clear All History?</h3>
            <p>This will permanently delete all {history.length} recordings. This action cannot be undone.</p>
            <div className="history-page__modal-actions">
              <button
                className="history-page__modal-btn history-page__modal-btn--cancel"
                onClick={() => setShowClearConfirm(false)}
              >
                Cancel
              </button>
              <button
                className="history-page__modal-btn history-page__modal-btn--confirm"
                onClick={handleClearAll}
              >
                Delete All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}