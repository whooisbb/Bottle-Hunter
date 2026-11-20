import React from 'react';

import type { ActivityItem } from '../types';
import './StreakCard.css';

interface StreakCardProps {
  activities: ActivityItem[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  mei: 4,
  jun: 5,
  jul: 6,
  agu: 7,
  aug: 7,
  sep: 8,
  okt: 9,
  nov: 10,
  des: 11,
};
const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

const getDayOffset = (text: string): number | null => {
  const value = text.trim().toLowerCase();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (value.startsWith('baru saja') || value.startsWith('hari ini')) return 0;
  if (value.startsWith('kemarin')) return 1;

  const match = value.match(/(\d{1,2})\s+([a-z]{3})\s+(\d{4})/);
  if (!match) return null;

  const month = MONTHS[match[2].slice(0, 3)];
  if (month === undefined) return null;

  const date = new Date(Number(match[3]), month, Number(match[1]));
  date.setHours(0, 0, 0, 0);
  return Math.round((today.getTime() - date.getTime()) / DAY_MS);
};

const StreakCard: React.FC<StreakCardProps> = ({ activities }) => {
  const depositDays = new Set(
    activities
      .filter((activity) => activity.type === 'deposit')
      .map((activity) => getDayOffset(activity.date))
      .filter((offset): offset is number => offset !== null && offset >= 0)
  );

  let cursor = depositDays.has(0) ? 0 : depositDays.has(1) ? 1 : -1;
  let streak = 0;
  while (cursor >= 0 && depositDays.has(cursor)) {
    streak += 1;
    cursor += 1;
  }

  const week = Array.from({ length: 7 }, (_, index) => {
    const offset = 6 - index;
    const date = new Date();
    date.setDate(date.getDate() - offset);
    return {
      offset,
      label: offset === 0 ? 'Hari ini' : offset === 1 ? 'Kemarin' : DAY_NAMES[date.getDay()],
      active: depositDays.has(offset),
    };
  });

  const activeThisWeek = week.filter((day) => day.active).length;

  return (
    <div className="bh-streak-card">
      <div className="bh-streak-main">
        <div className={`bh-streak-flame ${streak >= 3 ? 'is-hot' : ''}`} aria-hidden="true">
          🔥
        </div>
        <div className="bh-streak-info">
          <div className="bh-streak-title">Streak Setor Harian</div>
          <div className="bh-streak-number">
            {streak} <span>hari beruntun</span>
          </div>
          <div className="bh-streak-caption">{activeThisWeek} dari 7 hari aktif minggu ini</div>
        </div>
        <span className="bh-streak-chip">+ bonus semangat</span>
      </div>

      <div className="bh-streak-week">
        {week.map((day, index) => (
          <div className="bh-streak-day" key={day.offset} style={{ animationDelay: `${index * 0.07}s` }}>
            <span className={`bh-streak-dot ${day.active ? 'is-active' : ''}`}>
              {day.active ? '✓' : ''}
            </span>
            <span className="bh-streak-label">{day.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StreakCard;
