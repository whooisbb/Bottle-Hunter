import React from 'react';
import './FlyingPoints.css';

interface FlyingPointsProps {
  amount: number;
  visible: boolean;
}

const SPARKLES = ['✨', '💚', '⭐', '✨'];

const FlyingPoints: React.FC<FlyingPointsProps> = ({ amount, visible }) => {
  if (!visible || amount <= 0) return null;

  return (
    <div className="bh-flying-points" aria-live="polite" key={amount}>
      <span className="bh-flying-coin">🪙</span>
      <strong>+{amount.toLocaleString('id-ID')} poin</strong>
      {SPARKLES.map((sparkle, index) => (
        <span className="bh-flying-spark" key={index} style={{ animationDelay: `${index * 0.1}s` }}>
          {sparkle}
        </span>
      ))}
    </div>
  );
};

export default FlyingPoints;
