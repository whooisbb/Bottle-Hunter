import React, { useState } from 'react';

import type { HuntingSpot } from '../types';
import './DropPointRadar.css';

interface DropPointRadarProps {
  spots: HuntingSpot[];
}

const MARKER_POSITIONS = [
  { top: '24%', left: '26%' },
  { top: '30%', left: '73%' },
  { top: '68%', left: '21%' },
  { top: '71%', left: '70%' },
];

const DropPointRadar: React.FC<DropPointRadarProps> = ({ spots }) => {
  const [selectedId, setSelectedId] = useState(spots[0]?.id ?? '');
  const selected = spots.find((spot) => spot.id === selectedId) ?? spots[0];

  return (
    <div className="bh-radar-card">
      <div className="bh-radar-head">
        <div>
          <strong>Radar Drop Point RW 05</strong>
          <span>Ketuk titik untuk lihat kapasitas & bonus</span>
        </div>
        <span className="bh-radar-count">{spots.length} titik aktif</span>
      </div>

      <div className="bh-radar-map">
        <span className="bh-radar-ring is-outer" />
        <span className="bh-radar-ring is-inner" />
        <span className="bh-radar-cross is-h" />
        <span className="bh-radar-cross is-v" />
        <span className="bh-radar-sweep" />
        <span className="bh-radar-center">RW 05</span>

        {spots.map((spot, index) => {
          const position = MARKER_POSITIONS[index % MARKER_POSITIONS.length];
          const isSelected = spot.id === selected?.id;
          const isFull = spot.capacityPercent >= 80;
          return (
            <button
              type="button"
              key={spot.id}
              className={`bh-radar-marker ${isSelected ? 'is-selected' : ''} ${isFull ? 'is-full' : ''}`}
              style={{ top: position.top, left: position.left, animationDelay: `${index * 0.18}s` }}
              onClick={() => setSelectedId(spot.id)}
              aria-label={`${spot.name}, ${spot.status}`}
            >
              <span className="bh-radar-pulse" />
              <span className="bh-radar-pin">{isFull ? '⚠️' : '♻️'}</span>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="bh-radar-detail" key={selected.id}>
          <div className="bh-radar-detail-head">
            <div>
              <strong>{selected.name}</strong>
              <span>{selected.location}</span>
            </div>
            <span className={`bh-radar-status ${selected.capacityPercent >= 80 ? 'is-full' : ''}`}>
              {selected.status}
            </span>
          </div>
          <div className="bh-radar-capacity">
            <span className="bh-radar-capacity-fill" style={{ width: `${selected.capacityPercent}%` }} />
          </div>
          <div className="bh-radar-note">{selected.bonusNote}</div>
        </div>
      )}
    </div>
  );
};

export default DropPointRadar;
