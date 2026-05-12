/**
 * TranscriptView - Displays transcribed text with filler word highlighting
 */

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import './TranscriptView.css';

export function TranscriptView({ transcript, fillerWords }) {
  const [copied, setCopied] = useState(false);

  if (!transcript) {
    return (
      <div className="transcript transcript--empty">
        <p>No transcript available</p>
      </div>
    );
  }

  // Create a map of filler words for quick lookup
  const fillerMap = new Map();
  fillerWords?.forEach(({ word, count }) => {
    if (count > 0) {
      fillerMap.set(word.toLowerCase(), count);
    }
  });

  // Highlight filler words in transcript
  const highlightTranscript = () => {
    if (fillerMap.size === 0) {
      return <p className="transcript__text">{transcript}</p>;
    }

    // Create regex pattern for all filler words
    const patterns = Array.from(fillerMap.keys())
      .sort((a, b) => b.length - a.length) // Sort by length (longest first)
      .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

    if (patterns.length === 0) {
      return <p className="transcript__text">{transcript}</p>;
    }

    const regex = new RegExp(`\\b(${patterns.join('|')})\\b`, 'gi');
    const parts = transcript.split(regex);

    return (
      <p className="transcript__text">
        {parts.map((part, index) => {
          const isFiller = fillerMap.has(part.toLowerCase());
          if (isFiller) {
            const count = fillerMap.get(part.toLowerCase());
            return (
              <span
                key={index}
                className="transcript__filler"
                title={`Used ${count} time${count !== 1 ? 's' : ''}`}
              >
                {part}
              </span>
            );
          }
          return <span key={index}>{part}</span>;
        })}
      </p>
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy transcript:', err);
    }
  };

  return (
    <div className="transcript">
      <div className="transcript__header">
        <h3 className="transcript__title">Transcript</h3>
        <button
          className="transcript__copy"
          onClick={handleCopy}
          aria-label="Copy transcript"
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="transcript__content">{highlightTranscript()}</div>
    </div>
  );
}