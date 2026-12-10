export type UserRole = 'warga' | 'petugas' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  address: string;
  rt: string;
  rw: string;
  qrCodeId: string;
  points: number;
}

export interface BottleCategory {
  id: string;
  name: string;
  pointsPerKg: number;
  description: string;
  badge: string;
}

export interface ActivityItem {
  id: string;
  type: 'deposit' | 'redeem' | 'donation';
  title: string;
  description: string;
  points: number; // positive for deposit, negative for redeem/donation
  date: string;
  bonusApplied?: boolean;
  status: 'Berhasil' | 'Diproses';
}

export interface PickupRequest {
  id: string;
  residentId: string;
  residentName: string;
  address: string;
  phone: string;
  sackSize: '1 Karung Kecil' | '1 Karung Besar';
  note?: string;
  status: 'Menunggu' | 'Selesai';
  createdAt: string;
}

export interface HuntingSpot {
  id: string;
  name: string;
  rt: string;
  location: string;
  currentKg: number;
  maxKg: number;
  capacityPercent: number;
  bonusNote: string;
  status: 'Tersedia' | 'Hampir Penuh';
}

export interface SembakoItem {
  id: string;
  name: string;
  category: 'sembako' | 'voucher';
  pointsCost: number;
  stock: number;
  unit: string;
  description: string;
  vendorName?: string;
  icon: string;
}

export type PoolStatus = 'aktif' | 'tercapai' | 'ditutup';

export interface PoolDonor {
  id: string;
  userId: string;
  name: string;
  rt: string;
  totalPoints: number;
  donationCount: number;
  lastDonatedAt: string;
}

export interface PoolDonation {
  id: string;
  poolId: string;
  userId: string;
  userName: string;
  rt: string;
  points: number;
  createdAt: string;
}

export interface PoolRtBreakdown {
  rt: string;
  donorCount: number;
  totalPoints: number;
}

export interface CommunityPool {
  id: string;
  title: string;
  description: string;
  /** Periode kampanye, format YYYY-MM. */
  period: string;
  /** Batas akhir penggalangan poin (ISO date). */
  deadline: string;
  status: PoolStatus;
  targetPoints: number;
  collectedPoints: number;
  /** Jumlah donatur unik, diturunkan dari `donors`. */
  donorCount: number;
  /** Jumlah paket sembako yang ingin dibiayai kampanye ini. */
  packageTarget: number;
  /** Poin yang dibutuhkan untuk membiayai satu paket sembako. */
  pointsPerPackage: number;
  rtBreakdown: PoolRtBreakdown[];
  donors: PoolDonor[];
  history: PoolDonation[];
}

export interface BatchSale {
  id: string;
  batchNo: string;
  date: string;
  partnerName: string;
  totalKg: number;
  revenue: number;
  verifiedBy: string;
  status: 'Terverifikasi' | 'Menunggu';
}

export interface RWLedger {
  month: string;
  totalKgCollected: number;
  totalRevenue: number;
  allocations: {
    sembakoAndPoints: { percent: number; amount: number; description: string };
    officerIncentive: { percent: number; amount: number; description: string };
    operationalRW: { percent: number; amount: number; description: string };
  };
  batches: BatchSale[];
}
