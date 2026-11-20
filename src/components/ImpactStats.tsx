import { IonIcon } from '@ionic/react';
import { flowerOutline, leafOutline, sparklesOutline } from 'ionicons/icons';
import React from 'react';

import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import './ImpactStats.css';

interface ImpactStatsProps {
  totalKg: number;
}

const ImpactStats: React.FC<ImpactStatsProps> = ({ totalKg }) => {
  const bottles = useAnimatedNumber(Math.round(totalKg * 33), 1300);
  const co2 = useAnimatedNumber(Math.round(totalKg * 2.5), 1300);
  const trees = useAnimatedNumber(Math.max(1, Math.round(totalKg / 18)), 1300);

  const stats = [
    { icon: sparklesOutline, value: bottles.toLocaleString('id-ID'), unit: 'botol', label: 'Botol Terselamatkan', tone: 'green' },
    { icon: leafOutline, value: co2.toLocaleString('id-ID'), unit: 'kg', label: 'CO₂ Dihindari', tone: 'teal' },
    { icon: flowerOutline, value: trees.toLocaleString('id-ID'), unit: 'pohon', label: 'Setara Penanaman', tone: 'lime' },
  ];

  return (
    <div className="bh-impact-card">
      <div className="bh-impact-heading">
        <span className="bh-impact-shine" aria-hidden="true">✦</span>
        <div>
          <strong>Dampak Nyata Aksi Warga</strong>
          <span>Angka di bawah terus bertambah setiap setoran masuk</span>
        </div>
      </div>
      <div className="bh-impact-grid">
        {stats.map((stat, index) => (
          <div className={`bh-impact-item is-${stat.tone}`} key={stat.label} style={{ animationDelay: `${index * 0.12}s` }}>
            <span className="bh-impact-icon">
              <IonIcon icon={stat.icon} />
            </span>
            <div className="bh-impact-value">
              {stat.value} <small>{stat.unit}</small>
            </div>
            <div className="bh-impact-label">{stat.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ImpactStats;
