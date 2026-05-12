/**
 * AnalysisCard - Reusable card component for displaying analysis sections
 */

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './AnalysisCard.css';

export function AnalysisCard({
  title,
  icon: Icon,
  children,
  className = '',
  defaultExpanded = true
}) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className={`analysis-card ${className} ${isExpanded ? 'analysis-card--expanded' : ''}`}>
      <button
        className="analysis-card__header"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
      >
        <div className="analysis-card__title-wrapper">
          {Icon && (
            <span className="analysis-card__icon">
              <Icon size={18} />
            </span>
          )}
          <h3 className="analysis-card__title">{title}</h3>
        </div>
        <ChevronDown
          size={20}
          className={`analysis-card__chevron ${isExpanded ? 'analysis-card__chevron--up' : ''}`}
        />
      </button>
      {isExpanded && <div className="analysis-card__content">{children}</div>}
    </div>
  );
}

export function AnalysisCardSimple({
  title,
  icon: Icon,
  children,
  className = ''
}) {
  return (
    <div className={`analysis-card analysis-card--simple ${className}`}>
      <div className="analysis-card__header analysis-card__header--static">
        <div className="analysis-card__title-wrapper">
          {Icon && (
            <span className="analysis-card__icon">
              <Icon size={18} />
            </span>
          )}
          <h3 className="analysis-card__title">{title}</h3>
        </div>
      </div>
      <div className="analysis-card__content">{children}</div>
    </div>
  );
}