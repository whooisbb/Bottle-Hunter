import { IonButton, IonCard, IonCardContent, IonIcon } from '@ionic/react';
import { checkmarkCircleOutline, giftOutline, sparklesOutline } from 'ionicons/icons';
import React from 'react';
import { useNavigate } from 'react-router-dom';

import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { SembakoItem } from '../types';
import './RewardProgress.css';

interface RewardProgressProps {
  points: number;
  items: SembakoItem[];
}

const RewardProgress: React.FC<RewardProgressProps> = ({ points, items }) => {
  const navigate = useNavigate();
  const animatedPoints = useAnimatedNumber(points);

  const goals = items
    .filter((item) => item.stock > 0)
    .sort((a, b) => a.pointsCost - b.pointsCost);

  const nextReward = goals.find((item) => item.pointsCost > points) ?? goals[goals.length - 1];
  const animatedProgress = useAnimatedNumber(
    nextReward ? Math.min(100, Math.round((points / nextReward.pointsCost) * 100)) : 0,
    1100
  );
  const animatedRemaining = useAnimatedNumber(
    nextReward ? Math.max(0, nextReward.pointsCost - points) : 0
  );

  if (!nextReward) return null;

  const isReady = points >= nextReward.pointsCost;

  return (
    <IonCard className="bh-reward-card">
      <IonCardContent className="bh-reward-content">
        <div className="bh-reward-header">
          <div className="bh-reward-title-wrap">
            <span className="bh-reward-icon">
              <IonIcon icon={giftOutline} />
            </span>
            <div>
              <div className="bh-reward-eyebrow">Target Hadiah Berikutnya</div>
              <div className="bh-reward-name">{nextReward.name}</div>
            </div>
          </div>

          <span className={`bh-reward-badge ${isReady ? 'is-ready' : ''}`}>
            <IonIcon icon={isReady ? checkmarkCircleOutline : sparklesOutline} />
            {isReady ? 'Siap ditukar!' : `${animatedRemaining.toLocaleString('id-ID')} poin lagi`}
          </span>
        </div>

        <div className="bh-reward-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round((points / nextReward.pointsCost) * 100))}>
          <div className="bh-reward-fill" style={{ width: `${animatedProgress}%` }} />
          <span className="bh-reward-bottle" style={{ left: `calc(${animatedProgress}% - 13px)` }}>
            ♻️
          </span>
        </div>

        <div className="bh-reward-footer">
          <div className="bh-reward-count">
            <strong>{animatedPoints.toLocaleString('id-ID')}</strong>
            <span> / {nextReward.pointsCost.toLocaleString('id-ID')} poin</span>
          </div>
          <IonButton
            className="bh-reward-button"
            size="small"
            fill={isReady ? 'solid' : 'outline'}
            color="success"
            onClick={() => navigate('/redeem')}
          >
            {isReady ? 'Tukar Sekarang' : 'Lihat Hadiah'}
          </IonButton>
        </div>
      </IonCardContent>
    </IonCard>
  );
};

export default RewardProgress;
