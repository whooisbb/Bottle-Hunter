import React from 'react';
import './VoucherCelebration.css';

const CONFETTI = ['🎉', '✨', '🍃', '💚', '🎊', '⭐', '♻️', '✨', '🎉', '🍃', '💚', '⭐'];

const VoucherCelebration: React.FC = () => (
  <div className="bh-voucher-celebration" aria-hidden="true">
    {CONFETTI.map((particle, index) => (
      <span
        key={index}
        style={
          {
            '--i': index,
            '--x': `${(index % 2 === 0 ? -1 : 1) * (20 + (index % 5) * 26)}px`,
            '--d': `${3 + (index % 4) * 0.6}s`,
          } as React.CSSProperties
        }
      >
        {particle}
      </span>
    ))}
    <div className="bh-voucher-stamp">
      <strong>VALID</strong>
      <span>RW 05</span>
    </div>
  </div>
);

export default VoucherCelebration;
