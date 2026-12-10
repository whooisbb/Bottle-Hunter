import type { CommunityPool, PoolDonation, PoolDonor, PoolRtBreakdown, PoolStatus } from '../types';

/** Minimal poin yang boleh disedekahkan dalam satu transaksi. */
export const MIN_DONATION_POINTS = 100;

/** Poin default untuk membiayai satu paket sembako. */
export const DEFAULT_POINTS_PER_PACKAGE = 1000;

export interface DonationActor {
  userId: string;
  name: string;
  rt: string;
  availablePoints: number;
}

export type DonationOutcome =
  { ok: true; pool: CommunityPool; message: string } | { ok: false; pool: CommunityPool; message: string };

export interface CreatePoolInput {
  id?: string;
  title: string;
  description: string;
  period: string;
  deadline: string;
  targetPoints: number;
  packageTarget: number;
  pointsPerPackage?: number;
}

const toPositiveNumber = (value: unknown, fallback: number): number => {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

export const computeRtBreakdown = (donors: PoolDonor[]): PoolRtBreakdown[] => {
  const byRt = new Map<string, PoolRtBreakdown>();
  donors.forEach((donor) => {
    const current = byRt.get(donor.rt) || { rt: donor.rt, donorCount: 0, totalPoints: 0 };
    byRt.set(donor.rt, {
      rt: donor.rt,
      donorCount: current.donorCount + 1,
      totalPoints: current.totalPoints + donor.totalPoints,
    });
  });
  return Array.from(byRt.values()).sort((a, b) => a.rt.localeCompare(b.rt));
};

/** Akhir hari dari tanggal deadline (23:59:59.999 waktu lokal). */
export const getDeadlineDate = (deadline: string): Date => {
  const parsed = new Date(`${deadline}T23:59:59.999`);
  return Number.isNaN(parsed.getTime()) ? new Date(deadline) : parsed;
};

export const isPoolOpen = (pool: CommunityPool, now: Date = new Date()): boolean =>
  pool.status === 'aktif' &&
  pool.collectedPoints < pool.targetPoints &&
  now.getTime() <= getDeadlineDate(pool.deadline).getTime();

/**
 * Menormalkan data pool dari localStorage, termasuk data versi lama yang belum
 * punya donors/history/period/deadline/status.
 */
export const normalizePool = (raw: unknown, fallback: CommunityPool): CommunityPool => {
  if (!raw || typeof raw !== 'object') return fallback;

  const legacy = raw as Partial<CommunityPool>;
  const donors = Array.isArray(legacy.donors) ? legacy.donors.filter(Boolean) : [];
  const history = Array.isArray(legacy.history) ? legacy.history.filter(Boolean) : [];
  const collectedFallback = donors.reduce((total, donor) => total + (donor.totalPoints || 0), 0);

  const collectedPoints = toPositiveNumber(legacy.collectedPoints, collectedFallback);
  const targetPoints = toPositiveNumber(legacy.targetPoints, fallback.targetPoints);
  const packageTarget = toPositiveNumber(legacy.packageTarget, fallback.packageTarget);
  const pointsPerPackage = toPositiveNumber(legacy.pointsPerPackage, DEFAULT_POINTS_PER_PACKAGE);

  const status: PoolStatus =
    legacy.status === 'ditutup' || legacy.status === 'tercapai' || legacy.status === 'aktif'
      ? legacy.status
      : collectedPoints >= targetPoints
        ? 'tercapai'
        : 'aktif';

  return {
    ...fallback,
    ...legacy,
    id: legacy.id || fallback.id,
    period: legacy.period || fallback.period,
    deadline: legacy.deadline || fallback.deadline,
    status,
    targetPoints,
    collectedPoints,
    packageTarget,
    pointsPerPackage,
    donors,
    history,
    // donorCount selalu diturunkan dari daftar donatur agar tidak dobel hitung.
    donorCount: donors.length > 0 ? donors.length : Math.round(toPositiveNumber(legacy.donorCount, 0)),
    rtBreakdown:
      donors.length > 0 ? computeRtBreakdown(donors) : Array.isArray(legacy.rtBreakdown) ? legacy.rtBreakdown : [],
  };
};

const validateDonation = (pool: CommunityPool, actor: DonationActor, amount: number, now: Date): string | null => {
  if (pool.status === 'ditutup') {
    return 'Kampanye sedekah poin ini sudah ditutup.';
  }
  if (pool.status === 'tercapai' || pool.collectedPoints >= pool.targetPoints) {
    return 'Target kampanye sudah tercapai. Terima kasih atas solidaritas warga!';
  }
  if (!isPoolOpen(pool, now)) {
    return 'Masa penggalangan poin kampanye ini sudah berakhir.';
  }
  if (!Number.isInteger(amount) || amount < MIN_DONATION_POINTS) {
    return `Minimal sedekah ${MIN_DONATION_POINTS.toLocaleString('id-ID')} poin.`;
  }
  if (amount > actor.availablePoints) {
    return `Poin tidak mencukupi. Saldo Anda ${actor.availablePoints.toLocaleString('id-ID')} poin.`;
  }
  const remainingPoints = pool.targetPoints - pool.collectedPoints;
  if (amount > remainingPoints) {
    return `Sisa kebutuhan kampanye hanya ${remainingPoints.toLocaleString(
      'id-ID',
    )} poin. Silakan sesuaikan jumlah sedekah.`;
  }
  return null;
};

/**
 * Menerapkan satu transaksi sedekah poin ke data pool.
 * Fungsi murni: tidak menyentuh state maupun localStorage.
 */
export const applyDonation = (
  pool: CommunityPool,
  actor: DonationActor,
  amount: number,
  now: Date = new Date(),
): DonationOutcome => {
  const error = validateDonation(pool, actor, amount, now);
  if (error) {
    return { ok: false, pool, message: error };
  }

  const timestamp = now.toISOString();
  const existingDonor = pool.donors.find((donor) => donor.userId === actor.userId);
  const donors: PoolDonor[] = existingDonor
    ? pool.donors.map((donor) =>
        donor.userId === actor.userId
          ? {
              ...donor,
              totalPoints: donor.totalPoints + amount,
              donationCount: donor.donationCount + 1,
              lastDonatedAt: timestamp,
            }
          : donor,
      )
    : [
        ...pool.donors,
        {
          id: `pool-donor-${actor.userId}-${pool.donors.length + 1}`,
          userId: actor.userId,
          name: actor.name,
          rt: actor.rt,
          totalPoints: amount,
          donationCount: 1,
          lastDonatedAt: timestamp,
        },
      ];

  const donation: PoolDonation = {
    id: `pool-donation-${actor.userId}-${now.getTime()}`,
    poolId: pool.id,
    userId: actor.userId,
    userName: actor.name,
    rt: actor.rt,
    points: amount,
    createdAt: timestamp,
  };

  const collectedPoints = Math.min(pool.collectedPoints + amount, pool.targetPoints);

  return {
    ok: true,
    pool: {
      ...pool,
      collectedPoints,
      donors,
      donorCount: donors.length,
      rtBreakdown: computeRtBreakdown(donors),
      history: [donation, ...pool.history],
      status: collectedPoints >= pool.targetPoints ? 'tercapai' : 'aktif',
    },
    message: `Terima kasih! Sedekah ${amount.toLocaleString(
      'id-ID',
    )} poin berhasil disalurkan ke kas solidaritas warga.`,
  };
};

export const closePool = (pool: CommunityPool): CommunityPool => ({
  ...pool,
  status: 'ditutup',
});

export const createPool = (input: CreatePoolInput, now: Date = new Date()): CommunityPool => {
  const pointsPerPackage = input.pointsPerPackage || DEFAULT_POINTS_PER_PACKAGE;
  return {
    id: input.id || `pool-${now.getTime()}`,
    title: input.title,
    description: input.description,
    period: input.period,
    deadline: input.deadline,
    status: 'aktif',
    targetPoints: input.targetPoints,
    collectedPoints: 0,
    donorCount: 0,
    packageTarget: input.packageTarget,
    pointsPerPackage,
    rtBreakdown: [],
    donors: [],
    history: [],
  };
};
