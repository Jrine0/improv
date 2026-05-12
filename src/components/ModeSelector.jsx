/**
 * ModeSelector - Component for selecting analysis mode
 */

import { Zap, Mic, Briefcase } from 'lucide-react';
import { MODE_INFO } from '../utils/prompts';
import './ModeSelector.css';

const iconMap = {
  Zap: Zap,
  Mic: Mic,
  Briefcase: Briefcase
};

export function ModeSelector({ selectedMode, onModeChange }) {
  const modes = Object.values(MODE_INFO);

  return (
    <div className="mode-selector">
      {modes.map((mode, index) => {
        const Icon = iconMap[mode.icon];
        const isSelected = selectedMode === mode.id;

        return (
          <button
            key={mode.id}
            className={`mode-button ${isSelected ? 'mode-button--selected' : ''}`}
            onClick={() => onModeChange(mode.id)}
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <span className="mode-button__icon">
              <Icon size={20} />
            </span>
            <span className="mode-button__title">{mode.title}</span>
            <span className="mode-button__description">{mode.description}</span>
          </button>
        );
      })}
    </div>
  );
}