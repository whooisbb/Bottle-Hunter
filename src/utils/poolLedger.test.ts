import { describe, expect, it } from 'vitest';

import { INITIAL_COMMUNITY_POOL } from '../data/mockData';
import type { CommunityPool } from '../types';

import type { DonationActor } from './poolLedger';
import { applyDonation, closePool, computeRtBreakdown, createPool, normalizePool } from './poolLedger';

const NOW = new Date('2026-12-10T10:00:00.000Z');

const buildPool = (overrides: Partial<CommunityPool> = {}): CommunityPool => ({
  id: 'pool-test',
  title: 'Pool Test',
  description: 'Deskripsi test',
  period: '2026-12',
  deadline: '2026-12-31',
  status: 'aktif',
  targetPoints: 1000,
  collectedPoints: 0,
  donorCount: 0,
  packageTarget: 1,
  pointsPerPackage: 1000,
  rtBreakdown: [],
  donors: [],
  history: [],
  ...overrides,
});

const actor: DonationActor = {
  userId: 'user-1',
  name: 'Ibu Siti',
  rt: '03',
  availablePoints: 5000,
};

describe('applyDonation', () => {
  it('mencatat donatur baru dan menambah progres pool', () => {
    const { ok, pool } = applyDonation(buildPool(), actor, 250, NOW);

    expect(ok).toBe(true);
    expect(pool.collectedPoints).toBe(250);
    expect(pool.donorCount).toBe(1);
    expect(pool.donors[0]).toMatchObject({
      userId: 'user-1',
      totalPoints: 250,
      donationCount: 1,
      rt: '03',
    });
    expect(pool.history).toHaveLength(1);
    expect(pool.history[0].points).toBe(250);
    expect(pool.rtBreakdown).toEqual([{ rt: '03', donorCount: 1, totalPoints: 250 }]);
  });

  it('tidak menambah donorCount saat donatur yang sama sedekah lagi', () => {
    const first = applyDonation(buildPool(), actor, 100, NOW);
    expect(first.ok).toBe(true);
    if (!first.ok) return;

    const second = applyDonation(first.pool, actor, 300, NOW);

    expect(second.ok).toBe(true);
    if (!second.ok) return;
    expect(second.pool.donorCount).toBe(1);
    expect(second.pool.donors[0].totalPoints).toBe(400);
    expect(second.pool.donors[0].donationCount).toBe(2);
    expect(second.pool.history).toHaveLength(2);
    expect(second.pool.rtBreakdown[0].totalPoints).toBe(400);
  });

  it('menolak sedekah di bawah minimal', () => {
    const outcome = applyDonation(buildPool(), actor, 50, NOW);
    expect(outcome.ok).toBe(false);
    expect(outcome.message).toMatch(/Minimal sedekah/);
    expect(outcome.pool.collectedPoints).toBe(0);
  });

  it('menolak sedekah saat saldo poin tidak cukup', () => {
    const outcome = applyDonation(buildPool(), { ...actor, availablePoints: 150 }, 200, NOW);
    expect(outcome.ok).toBe(false);
    expect(outcome.message).toMatch(/Poin tidak mencukupi/);
  });

  it('menolak jumlah yang melebihi sisa target', () => {
    const outcome = applyDonation(buildPool({ collectedPoints: 900 }), actor, 200, NOW);
    expect(outcome.ok).toBe(false);
    expect(outcome.message).toMatch(/Sisa kebutuhan kampanye/);
  });

  it('menolak sedekah pada kampanye yang sudah ditutup', () => {
    const outcome = applyDonation(buildPool({ status: 'ditutup' }), actor, 100, NOW);
    expect(outcome.ok).toBe(false);
    expect(outcome.message).toMatch(/sudah ditutup/);
  });

  it('menolak sedekah setelah deadline lewat', () => {
    const outcome = applyDonation(buildPool({ deadline: '2026-12-01' }), actor, 100, NOW);
    expect(outcome.ok).toBe(false);
    expect(outcome.message).toMatch(/sudah berakhir/);
  });

  it('menandai pool tercapai dan menjepit nilai di target', () => {
    const outcome = applyDonation(buildPool({ collectedPoints: 900 }), actor, 100, NOW);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.pool.collectedPoints).toBe(1000);
    expect(outcome.pool.status).toBe('tercapai');
  });
});

describe('normalizePool', () => {
  it('migrasi data lama tanpa field baru', () => {
    const legacy = {
      id: 'pool-rw05',
      title: 'Legacy',
      description: 'Data lama',
      targetPoints: 20000,
      collectedPoints: 14200,
      donorCount: 38,
    };

    const pool = normalizePool(legacy, INITIAL_COMMUNITY_POOL);

    expect(pool.collectedPoints).toBe(14200);
    expect(pool.donorCount).toBe(38);
    expect(pool.period).toBe(INITIAL_COMMUNITY_POOL.period);
    expect(pool.deadline).toBe(INITIAL_COMMUNITY_POOL.deadline);
    expect(pool.status).toBe('aktif');
    expect(pool.donors).toEqual([]);
    expect(pool.history).toEqual([]);
    expect(pool.pointsPerPackage).toBe(1000);
  });

  it('menurunkan donorCount dari daftar donatur', () => {
    const a = applyDonation(buildPool(), actor, 100, NOW);
    expect(a.ok).toBe(true);
    if (!a.ok) return;

    const pool = normalizePool({ ...a.pool, donorCount: 99 }, INITIAL_COMMUNITY_POOL);
    expect(pool.donorCount).toBe(1);
    expect(pool.rtBreakdown).toEqual([{ rt: '03', donorCount: 1, totalPoints: 100 }]);
  });

  it('memakai fallback untuk data rusak', () => {
    expect(normalizePool(null, INITIAL_COMMUNITY_POOL)).toBe(INITIAL_COMMUNITY_POOL);
    expect(normalizePool('bukan objek', INITIAL_COMMUNITY_POOL)).toBe(INITIAL_COMMUNITY_POOL);
  });
});

describe('computeRtBreakdown', () => {
  it('menggabungkan donatur per RT dan mengurutkan berdasarkan RT', () => {
    const donors = [
      { id: 'd1', userId: 'u1', name: 'A', rt: '05', totalPoints: 300, donationCount: 1, lastDonatedAt: '' },
      { id: 'd2', userId: 'u2', name: 'B', rt: '01', totalPoints: 100, donationCount: 1, lastDonatedAt: '' },
      { id: 'd3', userId: 'u3', name: 'C', rt: '05', totalPoints: 200, donationCount: 2, lastDonatedAt: '' },
    ];

    expect(computeRtBreakdown(donors)).toEqual([
      { rt: '01', donorCount: 1, totalPoints: 100 },
      { rt: '05', donorCount: 2, totalPoints: 500 },
    ]);
  });
});

describe('createPool & closePool', () => {
  it('membuat kampanye baru yang kosong', () => {
    const pool = createPool(
      {
        id: 'pool-baru',
        title: 'Kampanye Baru',
        description: 'Deskripsi',
        period: '2027-01',
        deadline: '2027-01-31',
        targetPoints: 5000,
        packageTarget: 5,
      },
      NOW,
    );

    expect(pool).toMatchObject({
      id: 'pool-baru',
      status: 'aktif',
      collectedPoints: 0,
      donorCount: 0,
      pointsPerPackage: 1000,
      donors: [],
      history: [],
    });
  });

  it('menutup kampanye tanpa menghapus data donasi', () => {
    const donated = applyDonation(buildPool(), actor, 500, NOW);
    expect(donated.ok).toBe(true);
    if (!donated.ok) return;

    const closed = closePool(donated.pool);
    expect(closed.status).toBe('ditutup');
    expect(closed.collectedPoints).toBe(500);
    expect(closed.donors).toHaveLength(1);
  });
});
