/**
 * Results - Page displaying analysis results
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Mic,
  Zap,
  Briefcase,
  Clock,
  Volume2,
  Target,
  Sparkles,
  MessageSquare,
  TrendingDown,
  Save
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useHistory } from '../hooks/useHistory';
import { CircularScore } from '../components/CircularScore';
import { TranscriptView } from '../components/TranscriptView';
import { AnalysisCard, AnalysisCardSimple } from '../components/AnalysisCard';
import { getWPMRating, getTotalFillerCount, formatDuration } from '../utils/audioUtils';
import { MODE_INFO } from '../utils/prompts';
import './Results.css';

export function Results() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getSessionById, deleteSession } = useHistory();

  const [session, setSession] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const foundSession = getSessionById(id);
    setSession(foundSession);

    if (!foundSession) {
      navigate('/');
    }
  }, [id, getSessionById, navigate]);

  if (!session) {
    return (
      <div className="results results--loading">
        <div className="loading-spinner">
          <div className="loading-spinner__icon" />
        </div>
      </div>
    );
  }

  const { analysis, mode, duration, timestamp } = session;
  const {
    transcript,
    pace_wpm,
    clarity_score,
    confidence_score,
    filler_words,
    top_tips
  } = analysis;

  const modeInfo = MODE_INFO[mode] || MODE_INFO.impromptu;
  const wpmRating = getWPMRating(pace_wpm);
  const totalFillers = getTotalFillerCount(filler_words);

  // Filter filler words with count > 0
  const usedFillers = filler_words.filter((fw) => fw.count > 0)
    .sort((a, b) => b.count - a.count);

  const handleNewRecording = () => {
    navigate('/');
  };

  const handleViewHistory = () => {
    navigate('/history');
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this recording?')) {
      deleteSession(id);
      navigate('/history');
    }
  };

  return (
    <div className="results">
      {/* Header */}
      <header className="results__header">
        <button className="results__back" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>

        <div className="results__title-section">
          <div className={`results__mode-badge results__mode-badge--${mode}`}>
            {modeInfo.title}
          </div>
          <h1 className="results__title">Analysis Results</h1>
          <p className="results__date">
            {new Date(timestamp).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit'
            })}
          </p>
        </div>
      </header>

      {/* Main scores */}
      <section className="results__scores">
        <div className="results__score-item">
          <CircularScore
            score={clarity_score}
            label="Clarity"
            size="large"
            color="primary"
          />
        </div>
        <div className="results__score-item">
          <CircularScore
            score={confidence_score}
            label="Confidence"
            size="large"
            color="success"
          />
        </div>
        <div className="results__pace-card">
          <div className="results__pace-value">{pace_wpm}</div>
          <div className="results__pace-label">WPM</div>
          <div className={`results__pace-rating results__pace-rating--${wpmRating.color}`}>
            {wpmRating.label}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="results__tabs">
        <button
          className={`results__tab ${activeTab === 'overview' ? 'results__tab--active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`results__tab ${activeTab === 'transcript' ? 'results__tab--active' : ''}`}
          onClick={() => setActiveTab('transcript')}
        >
          Transcript
        </button>
        <button
          className={`results__tab ${activeTab === 'tips' ? 'results__tab--active' : ''}`}
          onClick={() => setActiveTab('tips')}
        >
          Coaching Tips
        </button>
      </div>

      {/* Tab content */}
      <div className="results__content">
        {activeTab === 'overview' && (
          <div className="results__overview">
            {/* Stats grid */}
            <div className="results__stats-grid">
              <AnalysisCardSimple
                title="Recording Info"
                icon={Mic}
              >
                <div className="results__stats-list">
                  <div className="results__stat">
                    <Clock size={16} />
                    <span>Duration: {formatDuration(duration)}</span>
                  </div>
                  <div className="results__stat">
                    <Volume2 size={16} />
                    <span>Pace: {pace_wpm} WPM ({wpmRating.label})</span>
                  </div>
                  <div className="results__stat">
                    <TrendingDown size={16} />
                    <span>Filler words: {totalFillers}</span>
                  </div>
                </div>
              </AnalysisCardSimple>

              {/* Filler words */}
              <AnalysisCardSimple
                title="Filler Words"
                icon={MessageSquare}
              >
                {usedFillers.length > 0 ? (
                  <div className="results__fillers">
                    {usedFillers.map(({ word, count }) => (
                      <div key={word} className="results__filler">
                        <span className="results__filler-word">{word}</span>
                        <span className="results__filler-count">{count}x</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="results__empty">No filler words detected. Great job!</p>
                )}
              </AnalysisCardSimple>
            </div>
          </div>
        )}

        {activeTab === 'transcript' && (
          <div className="results__transcript">
            <TranscriptView transcript={transcript} fillerWords={filler_words} />
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="results__tips">
            <AnalysisCardSimple
              title="Personalized Coaching"
              icon={Sparkles}
            >
              <ul className="results__tips-list">
                {top_tips.map((tip, index) => (
                  <li key={index} className="results__tip-item">
                    <span className="results__tip-number">{index + 1}</span>
                    <span className="results__tip-text">{tip}</span>
                  </li>
                ))}
              </ul>
            </AnalysisCardSimple>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="results__actions">
        <button className="results__action results__action--secondary" onClick={handleNewRecording}>
          <Mic size={18} />
          New Recording
        </button>
        <button className="results__action results__action--secondary" onClick={handleViewHistory}>
          View History
        </button>
        <button className="results__action results__action--danger" onClick={handleDelete}>
          Delete
        </button>
      </div>
    </div>
  );
}