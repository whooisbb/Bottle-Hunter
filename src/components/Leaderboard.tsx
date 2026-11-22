import React, { useMemo } from 'react';

import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import './Leaderboard.css';

interface LeaderboardProps {
  name: string;
  rt: string;
  points: number;
  currentUserId?: string;
  residents: { id: string; name: string; rt: string; points: number; avatar: string }[];
}

interface Entry {
  id: string;
  name: string;
  rt: string;
  points: number;
  avatar: string;
  isMe: boolean;
  rank: number;
}

const MEDALS = ['🥇', '🥈', '🥉'];

const Leaderboard: React.FC<LeaderboardProps> = ({
  name,
  rt,
  points,
  currentUserId = 'me',
  residents,
}) => {
  const entries = useMemo<Entry[]>(
    () =>
      [
        // User yang sedang login sudah punya entri statis di data warga; jangan duplikat.
        ...residents
          .filter((resident) => resident.id !== currentUserId && resident.id !== 'me')
          .map((resident) => ({ ...resident, isMe: false })),
        { id: 'me', name: `${name} (Kamu)`, rt, points, avatar: '🙋‍♀️', isMe: true },
      ]
        .sort((a, b) => b.points - a.points)
        .map((entry, index) => ({ ...entry, rank: index + 1 })),
    [name, rt, points, currentUserId, residents]
  );

  const myRank = entries.find((entry) => entry.isMe)?.rank ?? 0;
  const maxPoints = Math.max(1, ...entries.map((entry) => entry.points));
  const animatedPoints = useAnimatedNumber(points, 1000);

  return (
    <div className="bh-lb">
      <div className="bh-lb-card">
        <div className="bh-lb-head">
          <div>
            <strong>Papan Peringkat Warga</strong>
            <span>RW 05 · Ranking poin warga</span>
          </div>
          <span className="bh-lb-rank">#{myRank}</span>
        </div>

        <div className="bh-lb-podium">
          {entries.slice(0, 3).map((entry, index) => (
            <div
              key={entry.id}
              className={`bh-lb-podium-item is-place-${index + 1} ${entry.isMe ? 'is-me' : ''}`}
              style={{ animationDelay: `${index * 0.12}s` }}
            >
              <div className="bh-lb-medal" aria-hidden="true">{MEDALS[index]}</div>
              <div className="bh-lb-avatar">{entry.avatar}</div>
              <div className="bh-lb-name">{entry.name.split(' (')[0]}</div>
              <div className="bh-lb-points">
                {entry.isMe ? animatedPoints.toLocaleString('id-ID') : entry.points.toLocaleString('id-ID')}
              </div>
              <div className="bh-lb-rt">RT {entry.rt}</div>
            </div>
          ))}
        </div>

        <div className="bh-lb-list-label">Peringkat lainnya</div>
        <div className="bh-lb-list">
          {entries.slice(3).map((entry, index) => (
            <div
              key={entry.id}
              className={`bh-lb-row ${entry.isMe ? 'is-me' : ''}`}
              style={{ animationDelay: `${index * 0.07}s` }}
            >
              <span className="bh-lb-row-rank">{entry.rank}</span>
              <span className="bh-lb-row-avatar" aria-hidden="true">{entry.avatar}</span>
              <div className="bh-lb-row-body">
                <div className="bh-lb-row-name">
                  {entry.name}
                  {entry.isMe && <span className="bh-lb-you">Kamu</span>}
                </div>
                <div className="bh-lb-row-track">
                  <span style={{ width: `${(entry.points / maxPoints) * 100}%` }} />
                </div>
              </div>
              <span className="bh-lb-row-points">{entry.points.toLocaleString('id-ID')}</span>
            </div>
          ))}
        </div>

        <div className="bh-lb-foot">🏅 Setor lebih banyak botol untuk naik peringkat!</div>
      </div>
    </div>
  );
};

export default Leaderboard;
