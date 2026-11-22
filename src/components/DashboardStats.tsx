import React, { useMemo } from 'react';

import { useApp } from '../context/AppContext';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { getActivityTimestamp } from '../utils/activityDate';
import './DashboardStats.css';

interface DashboardStatsProps {
  role: 'petugas' | 'admin';
}

interface Stat {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: string;
  tone: 'green' | 'amber' | 'blue' | 'violet';
  note: string;
}

const StatCard: React.FC<{ stat: Stat; index: number }> = ({ stat, index }) => {
  const animated = useAnimatedNumber(stat.value, 850 + index * 130);

  return (
    <div className={`dash-stat is-${stat.tone}`} style={{ '--i': index } as React.CSSProperties}>
      <div className="dash-stat-top">
        <span className="dash-stat-icon" aria-hidden="true">
          {stat.icon}
        </span>
        <span className="dash-stat-spark" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      </div>
      <span className="dash-stat-label">{stat.label}</span>
      <strong className="dash-stat-value">
        {stat.prefix}
        {animated.toLocaleString('id-ID')}
        {stat.suffix}
      </strong>
      <span className="dash-stat-note">{stat.note}</span>
    </div>
  );
};

const DashboardStats: React.FC<DashboardStatsProps> = ({ role }) => {
  const {
    activities,
    pickupRequests,
    users,
    sembakoItems,
    warungVouchers,
    communityPool,
    ledger,
  } = useApp();

  const stats = useMemo<Stat[]>(() => {
    const today = new Date();
    const todayDeposits = activities.filter(
      (activity) =>
        activity.type === 'deposit' &&
        new Date(getActivityTimestamp(activity)).toDateString() === today.toDateString()
    );
    const todayKg = todayDeposits.reduce(
      (sum, activity) => sum + (activity.metadata?.weightKg ?? 0),
      0
    );
    const todayPoints = todayDeposits.reduce((sum, activity) => sum + activity.points, 0);
    const waiting = pickupRequests.filter((request) => request.status === 'Menunggu').length;
    const done = pickupRequests.filter((request) => request.status === 'Selesai').length;

    if (role === 'admin') {
      const totalPoints = Object.values(users).reduce((sum, user) => sum + user.points, 0);
      const totalStock = [...sembakoItems, ...warungVouchers].reduce(
        (sum, item) => sum + item.stock,
        0
      );
      return [
        {
          label: 'Poin beredar',
          value: totalPoints,
          icon: '⭐',
          tone: 'violet',
          note: 'Saldo seluruh akun warga & petugas',
        },
        {
          label: 'Kas penjualan',
          value: ledger.totalRevenue,
          prefix: 'Rp',
          icon: '💰',
          tone: 'green',
          note: 'Total hasil penjualan botol',
        },
        {
          label: 'Stok tersedia',
          value: totalStock,
          icon: '📦',
          tone: 'amber',
          note: 'Paket sembako + voucher warung',
        },
        {
          label: 'Donatur poin',
          value: communityPool.donorCount,
          icon: '❤️',
          tone: 'blue',
          note: 'Warga ikut program solidaritas',
        },
      ];
    }

    return [
      {
        label: 'Antrean menunggu',
        value: waiting,
        suffix: ' tugas',
        icon: '🛵',
        tone: 'amber',
        note: 'Jemputan yang perlu diproses',
      },
      {
        label: 'Jemputan selesai',
        value: done,
        suffix: ' tugas',
        icon: '✅',
        tone: 'green',
        note: 'Sudah ditutup oleh petugas',
      },
      {
        label: 'Setoran hari ini',
        value: Math.round(todayKg),
        suffix: ' Kg',
        icon: '♻️',
        tone: 'blue',
        note: 'Berhasil ditimbang petugas',
      },
      {
        label: 'Poin dikreditkan',
        value: todayPoints,
        icon: '✨',
        tone: 'violet',
        note: 'Masuk ke akun warga hari ini',
      },
    ];
  }, [activities, pickupRequests, users, sembakoItems, warungVouchers, communityPool, ledger, role]);

  return (
    <div className="dash-stats">
      {stats.map((stat, index) => (
        <StatCard key={stat.label} stat={stat} index={index} />
      ))}
    </div>
  );
};

export default DashboardStats;
