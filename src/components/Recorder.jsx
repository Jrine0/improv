/**
 * Recorder - Audio recording component with waveform visualization
 */

import { useState, useEffect, useRef } from 'react';
import { Mic, Square, Loader2, AlertCircle } from 'lucide-react';
import { Waveform } from './Waveform';
import { useAudioAnalyzer } from '../hooks/useAudioAnalyzer';
import './Recorder.css';

export function Recorder({
  isRecording,
  duration,
  audioBlob,
  audioUrl,
  error,
  permissionDenied,
  onStart,
  onStop,
  onReset,
  selectedMode
}) {
  const [stream, setStream] = useState(null);
  const { audioData } = useAudioAnalyzer(stream);
  const buttonRef = useRef(null);

  // Start stream when recording begins
  useEffect(() => {
    let mediaStream = null;

    const startStream = async () => {
      if (isRecording && !stream) {
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
          setStream(mediaStream);
        } catch (err) {
          console.error('Error accessing microphone:', err);
        }
      }
    };

    startStream();

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isRecording, stream]);

  // Clean up stream when not recording
  useEffect(() => {
    if (!isRecording && stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [isRecording, stream]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClick = () => {
    if (isRecording) {
      onStop();
    } else {
      onStart();
    }
  };

  const handleReset = (e) => {
    e.stopPropagation();
    onReset();
  };

  return (
    <div className="recorder">
      {/* Waveform */}
      <div className="recorder__waveform-wrapper">
        <Waveform audioData={audioData} isActive={isRecording} />

        {/* Timer */}
        <div className={`recorder__timer ${isRecording ? 'recorder__timer--active' : ''}`}>
          {formatTime(duration)}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="recorder__error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Permission denied help */}
      {permissionDenied && (
        <div className="recorder__help">
          <p>Please allow microphone access in your browser settings to use SpeakSmart.</p>
          <p>On Chrome: Click the lock icon in the address bar → Site settings → Microphone → Allow</p>
        </div>
      )}

      {/* Controls */}
      <div className="recorder__controls">
        {audioBlob && !isRecording && (
          <button
            className="recorder__button recorder__button--reset"
            onClick={handleReset}
            aria-label="Reset recording"
          >
            Reset
          </button>
        )}

        {/* Main record button */}
        <button
          ref={buttonRef}
          className={`recorder__button recorder__button--record ${
            isRecording ? 'recorder__button--stop' : ''
          } ${error ? 'recorder__button--error' : ''}`}
          onClick={handleClick}
          disabled={!!error}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        >
          <span className="recorder__button-inner">
            {isRecording ? (
              <Square size={24} fill="currentColor" />
            ) : (
              <Mic size={24} />
            )}
          </span>

          {/* Pulse animation ring */}
          {isRecording && <span className="recorder__pulse" />}
        </button>

        {/* Status text */}
        <span className="recorder__status">
          {isRecording
            ? 'Recording...'
            : audioBlob
            ? 'Recording ready'
            : 'Tap to start'}
        </span>
      </div>

      {/* Mode indicator */}
      <p className="recorder__mode-hint">
        {selectedMode === 'impromptu'
          ? 'Speak naturally on any topic'
          : selectedMode === 'rehearsal'
          ? 'Practice your presentation'
          : 'Prepare for your interview'}
      </p>
    </div>
  );
}