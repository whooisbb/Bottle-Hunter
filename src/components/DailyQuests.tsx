import React, { useMemo } from 'react';

import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { ActivityItem } from '../types';
import './DailyQuests.css';

interface DailyQuestsProps {
  activities: ActivityItem[];
}

interface Quest {
  id: string;
  icon: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  reward: string;
}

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

const isToday = (dateText: string): boolean => {
  const value = dateText.trim().toLowerCase();
  if (value.startsWith('baru saja') || value.startsWith('hari ini')) return true;
  if (value.startsWith('kemarin')) return false;

  const match = value.match(/(\d{1,2})\s+([a-z]{3})\s+(\d{4})/);
  if (!match) return false;

  const month = MONTHS[match[2].slice(0, 3)];
  if (month === undefined) return false;

  const now = new Date();
  return (
    Number(match[3]) === now.getFullYear() &&
    month === now.getMonth() &&
    Number(match[1]) === now.getDate()
  );
};

const DailyQuests: React.FC<DailyQuestsProps> = ({ activities }) => {
  const quests = useMemo<Quest[]>(() => {
    const today = activities.filter((activity) => isToday(activity.date));
    const deposits = today.filter((activity) => activity.type === 'deposit');
    const earned = deposits.reduce((sum, activity) => sum + Math.max(0, activity.points), 0);

    return [
      {
        id: 'setor',
        icon: '♻️',
        title: 'Setor 1 kali hari ini',
        description: 'Datang ke drop point atau panggil petugas',
        progress: Math.min(1, deposits.length),
        target: 1,
        reward: '+50 poin',
      },
      {
        id: 'poin',
        icon: '⭐',
        title: 'Kumpulkan 500 poin hari ini',
        description: 'Dari hasil setoran botol kamu',
        progress: Math.min(500, earned),
        target: 500,
        reward: '+100 poin',
      },
      {
        id: 'bonus',
        icon: '🏅',
        title: 'Setor botol pipih & bersih',
        description: 'Dapat bonus +20% poin dari petugas',
        progress: Math.min(1, deposits.filter((activity) => activity.bonusApplied).length),
        target: 1,
        reward: 'Badge Pilih',
      },
    ];
  }, [activities]);

  const completed = quests.filter((quest) => quest.progress >= quest.target).length;
  const earnedToday = quests.find((quest) => quest.id === 'poin')?.progress ?? 0;
  const animatedEarned = useAnimatedNumber(earnedToday, 800);
  const overall = Math.round((completed / quests.length) * 100);
  const now = new Date();
  const dateLabel = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="bh-quests">
      <div className="bh-quests-card">
        <div className="bh-quests-head">
          <div>
            <strong>Misi Harian</strong>
            <span>{dateLabel}</span>
          </div>
          <span className={`bh-quests-chip ${completed === quests.length ? 'is-done' : ''}`}>
            {completed === quests.length ? '🎉 Selesai semua!' : `${completed}/${quests.length} selesai`}
          </span>
        </div>

        <div className="bh-quests-overall">
          <div className="bh-quests-overall-label">
            <span>Progres harianmu</span>
            <strong>{overall}%</strong>
          </div>
          <div className="bh-quests-overall-track">
            <span style={{ width: `${overall}%` }} />
          </div>
          <div className="bh-quests-overall-foot">
            <span>♻️ Poin hari ini: {animatedEarned.toLocaleString('id-ID')}</span>
            <span>{completed === quests.length ? 'Misi besok menanti!' : 'Terus semangat!'}</span>
          </div>
        </div>

        <div className="bh-quests-list">
          {quests.map((quest, index) => {
            const done = quest.progress >= quest.target;
            const percent = Math.min(100, Math.round((quest.progress / quest.target) * 100));
            return (
              <div
                key={quest.id}
                className={`bh-quest ${done ? 'is-done' : ''}`}
                style={{ animationDelay: `${index * 0.09}s` }}
              >
                <div className="bh-quest-icon" aria-hidden="true">
                  {done ? '✓' : quest.icon}
                </div>
                <div className="bh-quest-body">
                  <div className="bh-quest-title">
                    <strong>{quest.title}</strong>
                    <span className="bh-quest-reward">{quest.reward}</span>
                  </div>
                  <div className="bh-quest-desc">{quest.description}</div>
                  <div className="bh-quest-track">
                    <span style={{ width: `${percent}%`, animationDelay: `${index * 0.09 + 0.15}s` }} />
                  </div>
                  <div className="bh-quest-progress">
                    {quest.progress.toLocaleString('id-ID')} / {quest.target.toLocaleString('id-ID')}
                    {done ? ' · Selesai' : ''}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DailyQuests;
