/**
 * LoadingSpinner - Loading state component
 */

import { Loader2 } from 'lucide-react';
import './LoadingSpinner.css';

export function LoadingSpinner({ size = 24, text = '' }) {
  return (
    <div className="loading-spinner">
      <Loader2 size={size} className="loading-spinner__icon" />
      {text && <span className="loading-spinner__text">{text}</span>}
    </div>
  );
}

export function LoadingOverlay({ text = 'Analyzing...' }) {
  return (
    <div className="loading-overlay">
      <div className="loading-overlay__content">
        <div className="loading-overlay__spinner">
          <div className="loading-overlay__ring"></div>
          <div className="loading-overlay__ring"></div>
          <div className="loading-overlay__ring"></div>
        </div>
        <p className="loading-overlay__text">{text}</p>
        <div className="loading-overlay__dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
}