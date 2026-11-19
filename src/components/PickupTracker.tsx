import React from 'react';
import './PickupTracker.css';

interface PickupTrackerProps {
  status: 'Menunggu' | 'Selesai';
}

const PickupTracker: React.FC<PickupTrackerProps> = ({ status }) => {
  const isDone = status === 'Selesai';

  return (
    <div className={`bh-tracker ${isDone ? 'is-done' : ''}`}>
      <div className="bh-tracker-rail">
        <span className="bh-tracker-fill" />
        <span className="bh-tracker-courier" role="img" aria-label={isDone ? 'Jemputan selesai' : 'Kurir menuju lokasi'}>
          {isDone ? '🏁' : '🚲'}
        </span>
      </div>
      <div className="bh-tracker-steps">
        <span className="bh-tracker-step is-active">Diajukan</span>
        <span className={`bh-tracker-step ${isDone ? 'is-active' : ''}`}>Dijemput</span>
        <span className={`bh-tracker-step ${isDone ? 'is-active' : ''}`}>Selesai</span>
      </div>
    </div>
  );
};

export default PickupTracker;
