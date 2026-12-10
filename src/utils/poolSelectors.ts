import type { CommunityPool, PoolDonor, PoolRtBreakdown } from '../types';

import { isPoolOpen } from './poolLedger';

export interface PoolProgress {
  /** Persentase progres yang sudah dijepit di rentang 0-100. */
  percent: number;
  /** Persentase mentah (bisa > 100 kalau data lama tidak konsisten). */
  rawPercent: number;
  remainingPoints: number;
  collectedPoints: number;
  targetPoints: number;
  packagesFunded: number;
  packageTarget: number;
  isAchieved: boolean;
}

export const getPoolProgress = (pool: CommunityPool): PoolProgress => {
  const targetPoints = pool.targetPoints > 0 ? pool.targetPoints : 1;
  const rawPercent = (pool.collectedPoints / targetPoints) * 100;
  const percent = Math.min(100, Math.max(0, Math.round(rawPercent)));
  const pointsPerPackage = pool.pointsPerPackage > 0 ? pool.pointsPerPackage : 1;

  return {
    percent,
    rawPercent,
    remainingPoints: Math.max(0, pool.targetPoints - pool.collectedPoints),
    collectedPoints: pool.collectedPoints,
    targetPoints: pool.targetPoints,
    packagesFunded: Math.min(pool.packageTarget, Math.floor(pool.collectedPoints / pointsPerPackage)),
    packageTarget: pool.packageTarget,
    isAchieved: pool.collectedPoints >= pool.targetPoints,
  };
};

/** Peringkat donatur, urut dari poin terbanyak. */
export const getDonorRanking = (pool: CommunityPool, limit?: number): PoolDonor[] => {
  const sorted = [...pool.donors].sort((a, b) => b.totalPoints - a.totalPoints || a.name.localeCompare(b.name));
  return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
};

/** Kontribusi per RT lengkap dengan porsi persentase terhadap total poin. */
export const getRtBreakdownWithShare = (pool: CommunityPool): (PoolRtBreakdown & { sharePercent: number })[] => {
  const total = pool.rtBreakdown.reduce((sum, item) => sum + item.totalPoints, 0) || 1;
  return pool.rtBreakdown.map((item) => ({
    ...item,
    sharePercent: Math.round((item.totalPoints / total) * 100),
  }));
};

export type PoolStatusLabel = 'Aktif' | 'Target Tercapai' | 'Ditutup' | 'Kedaluwarsa';

export const getPoolStatusLabel = (pool: CommunityPool, now: Date = new Date()): PoolStatusLabel => {
  if (pool.status === 'ditutup') return 'Ditutup';
  if (pool.status === 'tercapai' || pool.collectedPoints >= pool.targetPoints) return 'Target Tercapai';
  if (!isPoolOpen(pool, now)) return 'Kedaluwarsa';
  return 'Aktif';
};

/** Sisa hari menuju deadline (0 kalau sudah lewat). */
export const getDaysLeft = (pool: CommunityPool, now: Date = new Date()): number => {
  const deadline = new Date(`${pool.deadline}T23:59:59.999`);
  if (Number.isNaN(deadline.getTime())) return 0;
  const diff = deadline.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
};
