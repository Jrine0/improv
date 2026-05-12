/**
 * Home - Main landing page with recorder
 */

import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Headphones, TrendingUp, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRecorder } from '../hooks/useRecorder';
import { useAnalysis } from '../hooks/useAnalysis';
import { ModeSelector } from '../components/ModeSelector';
import { Recorder } from '../components/Recorder';
import { CircularScore } from '../components/CircularScore';
import { LoadingOverlay } from '../components/LoadingSpinner';
import { Dither } from '../components/Dither';
import { isRecordingLongEnough, blobToBase64, getMinDurationMessage } from '../utils/audioUtils';
import './Home.css';

export function Home() {
  const navigate = useNavigate();
  const { selectedMode, setSelectedMode, addSession, getRecentSessions, getAverageScores, addToast } = useApp();

  const recorder = useRecorder();
  const analysis = useAnalysis();

  const [showResults, setShowResults] = useState(false);

  // Recent sessions for preview
  const recentSessions = getRecentSessions(3);
  const avgScores = getAverageScores();

  // Reset recorder when mode changes
  useEffect(() => {
    if (!recorder.isRecording) {
      recorder.resetRecording();
    }
  }, [selectedMode]);

  // Handle start recording
  const handleStartRecording = useCallback(() => {
    recorder.startRecording();
  }, [recorder]);

  // Handle stop recording and analyze
  const handleStopRecording = useCallback(async () => {
    const blob = await recorder.stopRecording();

    if (!blob) {
      addToast('Recording failed. Please try again.', 'error');
      return;
    }

    if (!isRecordingLongEnough(recorder.duration)) {
      addToast(getMinDurationMessage(), 'warning');
      return;
    }

    try {
      const result = await analysis.analyze(blob, selectedMode);

      // Convert blob to base64 for storage
      const audioBase64 = await blobToBase64(blob);

      // Create session
      const session = {
        mode: selectedMode,
        duration: recorder.duration,
        audioBase64,
        analysis: result
      };

      const savedSession = addSession(session);
      recorder.resetRecording();
      setShowResults(true);

      // Navigate to results after a brief delay
      setTimeout(() => {
        navigate(`/results/${savedSession.id}`);
      }, 500);

    } catch (err) {
      addToast(err.message || 'Analysis failed. Please try again.', 'error');
    }
  }, [recorder, analysis, selectedMode, addSession, navigate, addToast]);

  return (
    <div className="home">
      {/* Dither background effect */}
      <Dither
        waveColor={[0.32, 0.15, 1]}
        disableAnimation={false}
        enableMouseInteraction={true}
        mouseRadius={1}
        colorNum={9}
        pixelSize={3}
        waveAmplitude={0.25}
        waveFrequency={3.5}
        waveSpeed={0.03}
      />

      {/* Background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      {/* Hero section */}
      <header className="home__hero">
        <div className="home__badge">
          <Headphones size={16} />
          <span>AI Speech Coach</span>
        </div>
        <h1 className="home__title">
          Speak with <span className="gradient-text">Confidence</span>
        </h1>
        <p className="home__subtitle">
          Record your speech, get AI-powered analysis and personalized coaching tips
          to improve your communication skills.
        </p>
      </header>

      {/* Mode selector */}
      <section className="home__section home__section--modes">
        <h2 className="home__section-title">Choose Your Practice Mode</h2>
        <ModeSelector
          selectedMode={selectedMode}
          onModeChange={setSelectedMode}
        />
      </section>

      {/* Recorder */}
      <section className="home__section home__section--recorder">
        <Recorder
          isRecording={recorder.isRecording}
          duration={recorder.duration}
          audioBlob={recorder.audioBlob}
          audioUrl={recorder.audioUrl}
          error={recorder.error}
          permissionDenied={recorder.permissionDenied}
          onStart={handleStartRecording}
          onStop={handleStopRecording}
          onReset={recorder.resetRecording}
          selectedMode={selectedMode}
        />
      </section>

      {/* Recent performance preview */}
      {recentSessions.length > 0 && (
        <section className="home__section home__section--preview">
          <div className="home__preview-card">
            <div className="home__preview-header">
              <TrendingUp size={18} />
              <h3>Your Performance</h3>
            </div>
            <div className="home__preview-scores">
              <CircularScore
                score={avgScores.clarity}
                label="Clarity"
                size="small"
              />
              <CircularScore
                score={avgScores.confidence}
                label="Confidence"
                size="small"
              />
              <div className="home__preview-wpm">
                <span className="home__preview-wpm-value">{avgScores.pace || '—'}</span>
                <span className="home__preview-wpm-label">Avg WPM</span>
              </div>
            </div>
            <button
              className="home__view-history"
              onClick={() => navigate('/history')}
            >
              View full history
              <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {/* Loading overlay */}
      {analysis.isAnalyzing && (
        <LoadingOverlay text="Analyzing your speech..." />
      )}
    </div>
  );
}