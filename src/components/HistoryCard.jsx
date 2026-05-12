/**
 * HistoryCard - Card component for displaying session history items
 */

import { useNavigate } from 'react-router-dom';
import { Clock, Trash2, ChevronRight, Zap, Mic, Briefcase } from 'lucide-react';
import { MODE_INFO } from '../utils/prompts';
import { CircularScore } from './CircularScore';
import './HistoryCard.css';

const iconMap = {
  Zap: Zap,
  Mic: Mic,
  Briefcase: Briefcase
};

export function HistoryCard({
  session,
  onDelete,
  onClick
}) {
  const navigate = useNavigate();

  if (!session) return null;

  const modeInfo = MODE_INFO[session.mode] || MODE_INFO.impromptu;
  const ModeIcon = iconMap[modeInfo.icon] || Zap;

  const date = new Date(session.timestamp);
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  });

  const minutes = Math.floor(session.duration / 60);
  const seconds = session.duration % 60;
  const formattedDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;

  const handleClick = () => {
    if (onClick) {
      onClick(session);
    } else {
      navigate(`/results/${session.id}`);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(session.id);
    }
  };

  const { clarity_score, confidence_score } = session.analysis || {};
  const avgScore = clarity_score && confidence_score
    ? Math.round((clarity_score + confidence_score) / 2)
    : 0;

  return (
    <div className="history-card" onClick={handleClick}>
      <div className="history-card__main">
        {/* Mode badge */}
        <div className={`history-card__mode history-card__mode--${session.mode}`}>
          <ModeIcon size={14} />
          <span>{modeInfo.title}</span>
        </div>

        {/* Date and time */}
        <div className="history-card__datetime">
          <span className="history-card__date">{formattedDate}</span>
          <span className="history-card__time">{formattedTime}</span>
        </div>

        {/* Duration */}
        <div className="history-card__duration">
          <Clock size={14} />
          <span>{formattedDuration}</span>
        </div>

        {/* Score indicator */}
        <div className="history-card__score">
          <CircularScore
            score={avgScore}
            label="Avg"
            size="small"
            showLabel={true}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="history-card__actions">
        <button
          className="history-card__delete"
          onClick={handleDelete}
          aria-label="Delete session"
        >
          <Trash2 size={16} />
        </button>
        <ChevronRight size={20} className="history-card__arrow" />
      </div>
    </div>
  );
}