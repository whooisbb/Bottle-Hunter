import { describe, expect, it } from 'vitest';

import { INITIAL_COMMUNITY_POOL } from '../data/mockData';
import type { CommunityPool } from '../types';

import {
  getDaysLeft,
  getDonorRanking,
  getPoolProgress,
  getPoolStatusLabel,
  getRtBreakdownWithShare,
} from './poolSelectors';

const NOW = new Date('2026-12-10T10:00:00.000Z');

const buildPool = (overrides: Partial<CommunityPool> = {}): CommunityPool => ({
  id: 'pool-test',
  title: 'Pool Test',
  description: 'Deskripsi test',
  period: '2026-12',
  deadline: '2026-12-31',
  status: 'aktif',
  targetPoints: 1000,
  collectedPoints: 250,
  donorCount: 1,
  packageTarget: 2,
  pointsPerPackage: 500,
  rtBreakdown: [],
  donors: [],
  history: [],
  ...overrides,
});

describe('getPoolProgress', () => {
  it('menghitung persentase, sisa poin, dan paket yang sudah dibiayai', () => {
    const progress = getPoolProgress(buildPool());

    expect(progress.percent).toBe(25);
    expect(progress.remainingPoints).toBe(750);
    expect(progress.packagesFunded).toBe(0);
  });

  it('menjepit persentase ke 100 untuk data yang melebihi target', () => {
    const progress = getPoolProgress(buildPool({ collectedPoints: 1500 }));

    expect(progress.percent).toBe(100);
    expect(progress.rawPercent).toBe(150);
    expect(progress.remainingPoints).toBe(0);
    expect(progress.isAchieved).toBe(true);
  });

  it('tidak pernah menghasilkan persentase negatif', () => {
    expect(getPoolProgress(buildPool({ collectedPoints: -50 })).percent).toBe(0);
  });

  it('menghitung paket sembako dari poin terkumpul', () => {
    const progress = getPoolProgress(buildPool({ collectedPoints: 600, packageTarget: 3 }));
    expect(progress.packagesFunded).toBe(1);
    expect(progress.packageTarget).toBe(3);
  });
});

describe('getDonorRanking', () => {
  const donors = [
    { id: 'a', userId: 'ua', name: 'Ahmad', rt: '01', totalPoints: 300, donationCount: 1, lastDonatedAt: '' },
    { id: 'b', userId: 'ub', name: 'Budi', rt: '02', totalPoints: 900, donationCount: 3, lastDonatedAt: '' },
    { id: 'c', userId: 'uc', name: 'Citra', rt: '03', totalPoints: 600, donationCount: 2, lastDonatedAt: '' },
  ];

  it('mengurutkan donatur dari poin terbesar', () => {
    expect(getDonorRanking(buildPool({ donors })).map((d) => d.name)).toEqual(['Budi', 'Citra', 'Ahmad']);
  });

  it('membatasi jumlah hasil ranking', () => {
    expect(getDonorRanking(buildPool({ donors }), 2)).toHaveLength(2);
  });

  it('tidak mengubah array donatur asli', () => {
    const pool = buildPool({ donors });
    getDonorRanking(pool);
    expect(pool.donors.map((d) => d.name)).toEqual(['Ahmad', 'Budi', 'Citra']);
  });
});

describe('getRtBreakdownWithShare', () => {
  it('menghitung porsi persentase tiap RT', () => {
    const pool = buildPool({
      rtBreakdown: [
        { rt: '01', donorCount: 1, totalPoints: 250 },
        { rt: '02', donorCount: 2, totalPoints: 750 },
      ],
    });

    expect(getRtBreakdownWithShare(pool)).toEqual([
      { rt: '01', donorCount: 1, totalPoints: 250, sharePercent: 25 },
      { rt: '02', donorCount: 2, totalPoints: 750, sharePercent: 75 },
    ]);
  });

  it('aman saat total poin nol', () => {
    const pool = buildPool({ rtBreakdown: [{ rt: '01', donorCount: 0, totalPoints: 0 }] });
    expect(getRtBreakdownWithShare(pool)[0].sharePercent).toBe(0);
  });
});

describe('getPoolStatusLabel', () => {
  it('mengembalikan label sesuai kondisi kampanye', () => {
    expect(getPoolStatusLabel(buildPool(), NOW)).toBe('Aktif');
    expect(getPoolStatusLabel(buildPool({ status: 'tercapai' }), NOW)).toBe('Target Tercapai');
    expect(getPoolStatusLabel(buildPool({ status: 'ditutup' }), NOW)).toBe('Ditutup');
    expect(getPoolStatusLabel(buildPool({ deadline: '2026-12-01' }), NOW)).toBe('Kedaluwarsa');
  });

  it('menandai tercapai saat poin sudah menembus target', () => {
    expect(getPoolStatusLabel(buildPool({ collectedPoints: 1000 }), NOW)).toBe('Target Tercapai');
  });
});

describe('getDaysLeft', () => {
  it('menghitung sisa hari menuju deadline', () => {
    expect(getDaysLeft(buildPool(), NOW)).toBe(22);
  });

  it('mengembalikan 0 untuk deadline yang sudah lewat', () => {
    expect(getDaysLeft(buildPool({ deadline: '2026-11-30' }), NOW)).toBe(0);
  });
});

describe('seed data pool', () => {
  it('konsisten antara donorCount, donors, collectedPoints, dan rtBreakdown', () => {
    const pool = INITIAL_COMMUNITY_POOL;

    expect(pool.donorCount).toBe(pool.donors.length);
    expect(pool.collectedPoints).toBe(pool.donors.reduce((total, donor) => total + donor.totalPoints, 0));
    expect(pool.collectedPoints).toBe(pool.history.reduce((total, entry) => total + entry.points, 0));
    expect(pool.rtBreakdown.reduce((total, rt) => total + rt.totalPoints, 0)).toBe(pool.collectedPoints);
    expect(pool.packageTarget * pool.pointsPerPackage).toBe(pool.targetPoints);
  });

  it('histori donasi tersusun dari yang terbaru', () => {
    const dates = INITIAL_COMMUNITY_POOL.history.map((entry) => entry.createdAt);
    const sorted = [...dates].sort((a, b) => b.localeCompare(a));
    expect(dates).toEqual(sorted);
  });
});
