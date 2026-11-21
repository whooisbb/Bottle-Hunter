import React from 'react';

import type { SembakoItem } from '../types';
import './RedeemCelebration.css';

interface RedeemCelebrationProps {
  item: SembakoItem | null;
}

const CONFETTI = ['🎉', '✨', '🎊', '💚', '⭐', '🍚', '🫒', '🎁', '✨', '🌱', '🎉', '💫'];
const RAYS = Array.from({ length: 10 }, (_, index) => index);

const RedeemCelebration: React.FC<RedeemCelebrationProps> = ({ item }) => {
  if (!item) return null;

  return (
    <div className="bh-redeem-layer" role="status" aria-live="polite">
      <span className="bh-redeem-scrim" aria-hidden="true" />
      <div className="bh-redeem-celebration">
        <div className="bh-redeem-rays" aria-hidden="true">
          {RAYS.map((index) => (
            <span key={index} style={{ '--i': index } as React.CSSProperties} />
          ))}
        </div>

        {CONFETTI.map((piece, index) => (
          <span
            key={index}
            style={
              {
                '--i': index,
                '--x': `${(index - 5.5) * 38}px`,
                '--r': `${(index - 5.5) * 52}deg`,
                '--delay': `${(index % 6) * 65}ms`,
              } as React.CSSProperties
            }
          >
            {piece}
          </span>
        ))}

        <div className="bh-redeem-gift">
          🎁
          <span className="bh-redeem-spark is-a">✦</span>
          <span className="bh-redeem-spark is-b">✦</span>
        </div>
        <div className="bh-redeem-copy">
          <strong>Berhasil ditukar!</strong>
          <span>{item.name}</span>
          <small>Tersimpan di riwayat aktivitas</small>
        </div>
      </div>
    </div>
  );
};

export default RedeemCelebration;
