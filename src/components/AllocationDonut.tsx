import React from 'react';

import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import './AllocationDonut.css';

export interface DonutSegment {
  label: string;
  percent: number;
  color: string;
}

interface AllocationDonutProps {
  total: number;
  segments: DonutSegment[];
}

const AllocationDonut: React.FC<AllocationDonutProps> = ({ total, segments }) => {
  const animatedTotal = useAnimatedNumber(total, 1200);

  return (
    <div className="bh-donut-wrap">
      <div className="bh-donut-figure">
        <svg viewBox="0 0 120 120" className="bh-donut" role="img" aria-label="Alokasi dana 70 persen sembako, 20 persen insentif, 10 persen operasional">
          <circle cx="60" cy="60" r="48" className="bh-donut-track" />
          {segments.map((segment, index) => {
            const start = segments
              .slice(0, index)
              .reduce((sum, item) => sum + item.percent, 0);
            return (
              <circle
                key={segment.label}
                cx="60"
                cy="60"
                r="48"
                pathLength={100}
                className="bh-donut-segment"
                style={
                  {
                    stroke: segment.color,
                    strokeDasharray: `${segment.percent} ${100 - segment.percent}`,
                    strokeDashoffset: -start,
                    animationDelay: `${0.15 + index * 0.18}s`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </svg>
        <div className="bh-donut-center">
          <span>Total Dana</span>
          <strong>Rp{animatedTotal.toLocaleString('id-ID')}</strong>
        </div>
      </div>
      <div className="bh-donut-legend">
        {segments.map((segment) => (
          <div className="bh-donut-legend-row" key={segment.label}>
            <span className="bh-donut-dot" style={{ background: segment.color }} />
            <span className="bh-donut-legend-label">{segment.label}</span>
            <strong style={{ color: segment.color }}>{segment.percent}%</strong>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AllocationDonut;
