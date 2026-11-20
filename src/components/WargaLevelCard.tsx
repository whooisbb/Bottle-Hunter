import { IonCard, IonCardContent, IonIcon } from '@ionic/react';
import { trendingUpOutline } from 'ionicons/icons';
import React from 'react';

import { getLevelInfo } from '../data/levels';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import './WargaLevelCard.css';

interface WargaLevelCardProps {
  points: number;
}

const WargaLevelCard: React.FC<WargaLevelCardProps> = ({ points }) => {
  const info = getLevelInfo(points);
  const animatedProgress = useAnimatedNumber(info.progress, 1000);
  const animatedRemaining = useAnimatedNumber(info.remaining);
  const isMaxLevel = info.next === null;

  return (
    <IonCard className="bh-level-card">
      <IonCardContent className="bh-level-content">
        <div className="bh-level-header">
          <div className="bh-level-medal" style={{ background: `${info.current.color}1A`, color: info.current.color }}>
            {info.current.icon}
          </div>
          <div className="bh-level-identity">
            <div className="bh-level-eyebrow">Level {info.current.level} Warga</div>
            <div className="bh-level-name">{info.current.name}</div>
          </div>
          <span className="bh-level-chip">
            <IonIcon icon={trendingUpOutline} />
            {isMaxLevel ? 'Level Maks' : `Menuju L${info.next?.level}`}
          </span>
        </div>

        <div className="bh-level-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={info.progress}>
          <span className="bh-level-fill" style={{ width: `${animatedProgress}%` }} />
          <span className="bh-level-star" style={{ left: `calc(${animatedProgress}% - 10px)` }}>
            ⭐
          </span>
        </div>

        <div className="bh-level-footer">
          <span>
            <strong>{isMaxLevel ? 'Semua level tercapai!' : `${animatedRemaining.toLocaleString('id-ID')} poin lagi`}</strong>
            {!isMaxLevel && ` menuju ${info.next?.name}`}
          </span>
          <span className="bh-level-points">{points.toLocaleString('id-ID')} poin</span>
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default WargaLevelCard;
