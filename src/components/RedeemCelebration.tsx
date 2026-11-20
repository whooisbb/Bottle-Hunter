import React from 'react';

import type { SembakoItem } from '../types';
import './RedeemCelebration.css';

interface RedeemCelebrationProps {
  item: SembakoItem | null;
}

const CONFETTI = ['🎉', '✨', '🎊', '💚', '⭐', '🍚', '🫒', '🎉'];

const RedeemCelebration: React.FC<RedeemCelebrationProps> = ({ item }) => {
  if (!item) return null;

  return (
    <div className="bh-redeem-celebration" role="status" aria-live="polite">
      {CONFETTI.map((piece, index) => (
        <span
          key={index}
          style={
            {
              '--i': index,
              '--x': `${(index - 3.5) * 44}px`,
              '--r': `${(index - 3.5) * 58}deg`,
            } as React.CSSProperties
          }
        >
          {piece}
        </span>
      ))}
      <div className="bh-redeem-gift">🎁</div>
      <div className="bh-redeem-copy">
        <strong>Berhasil ditukar!</strong>
        <span>{item.name}</span>
      </div>
    </div>
  );
};

export default RedeemCelebration;
