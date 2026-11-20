import React from 'react';
import './LevelUpOverlay.css';

const SPARKS = ['✨', '🎉', '⭐', '🎊', '✨', '🌱', '🎉', '⭐'];

interface LevelUpOverlayProps {
  visible: boolean;
  level: number;
  levelName: string;
}

const LevelUpOverlay: React.FC<LevelUpOverlayProps> = ({ visible, level, levelName }) => {
  if (!visible) return null;

  return (
    <div className="bh-levelup" role="status" aria-live="polite">
      {SPARKS.map((spark, index) => (
        <span
          key={index}
          style={
            {
              '--i': index,
              '--x': `${(index - 3.5) * 38}px`,
            } as React.CSSProperties
          }
        >
          {spark}
        </span>
      ))}
      <div className="bh-levelup-badge">🏆</div>
      <div className="bh-levelup-text">
        <span className="bh-levelup-title">LEVEL UP!</span>
        <span className="bh-levelup-subtitle">
          Level {level} · {levelName}
        </span>
      </div>
    </div>
  );
};

export default LevelUpOverlay;
