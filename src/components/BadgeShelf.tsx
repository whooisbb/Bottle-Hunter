import React from 'react';

import type { ActivityItem } from '../types';
import './BadgeShelf.css';

interface BadgeShelfProps {
  points: number;
  activities: ActivityItem[];
}

interface BadgeDefinition {
  id: string;
  icon: string;
  name: string;
  description: string;
  unlocked: boolean;
}

const BadgeShelf: React.FC<BadgeShelfProps> = ({ points, activities }) => {
  const deposits = activities.filter((item) => item.type === 'deposit').length;
  const donations = activities.filter((item) => item.type === 'donation').length;
  const redeems = activities.filter((item) => item.type === 'redeem').length;

  const badges: BadgeDefinition[] = [
    { id: 'first', icon: '🌱', name: 'Setor Pertama', description: 'Setoran botol perdana', unlocked: deposits >= 1 },
    { id: 'regular', icon: '🔥', name: 'Rajin Setor', description: '3 kali setoran', unlocked: deposits >= 3 },
    { id: 'points2', icon: '💰', name: 'Kantong Poin', description: '2.000 poin terkumpul', unlocked: points >= 2000 },
    { id: 'points5', icon: '🏆', name: 'Kolektor Poin', description: '5.000 poin terkumpul', unlocked: points >= 5000 },
    { id: 'donate', icon: '❤️', name: 'Duta Sedekah', description: 'Pernah sedekah poin', unlocked: donations >= 1 },
    { id: 'redeem', icon: '🎁', name: 'Penukar Rajin', description: 'Pernah tukar hadiah', unlocked: redeems >= 1 },
  ];

  const unlockedCount = badges.filter((badge) => badge.unlocked).length;

  return (
    <div className="bh-badge-shelf">
      <div className="bh-badge-heading">
        <div>
          <strong>Lencana Warga</strong>
          <span>Bukti nyata perjalanan hijau Anda</span>
        </div>
        <span className="bh-badge-counter">{unlockedCount}/{badges.length} terbuka</span>
      </div>

      <div className="bh-badge-grid">
        {badges.map((badge, index) => (
          <div
            className={`bh-badge-item ${badge.unlocked ? 'is-unlocked' : 'is-locked'}`}
            key={badge.id}
            style={{ animationDelay: `${index * 0.09}s` }}
          >
            <div className="bh-badge-medal">
              <span>{badge.icon}</span>
              {!badge.unlocked && <span className="bh-badge-lock">🔒</span>}
            </div>
            <div className="bh-badge-name">{badge.name}</div>
            <div className="bh-badge-desc">{badge.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BadgeShelf;
