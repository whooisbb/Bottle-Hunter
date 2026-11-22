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
  /** Pemilik transaksi. Kosong pada data lama yang belum memiliki field ini. */
  userId?: string;
  /** Nomor voucher/batch untuk keperluan struk. */
  reference?: string;
  /** Waktu transaksi sebenarnya (ms). Menjadi sumber kebenaran untuk filter/streak. */
  timestamp?: number;
  /** Saldo pemilik setelah transaksi ini dicatat. */
  balanceAfter?: number;
  metadata?: {
    weightKg?: number;
    category?: string;
    bonusPoints?: number;
    vendor?: string;
  };
}

export type NotificationKind = 'pickup' | 'voucher' | 'activity' | 'system';

export interface AppNotification {
  id: string;
  userId: string;
  kind: NotificationKind;
  title: string;
  body: string;
  date: string;
  timestamp: number;
  read: boolean;
  href?: string;
  reference?: string;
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

export interface CommunityPool {
  id: string;
  title: string;
  description: string;
  targetPoints: number;
  collectedPoints: number;
  donorCount: number;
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

export interface MonthlyFinanceEntry {
  key: string;
  label: string;
  year: number;
  poinMasuk: number;
  poinKeluar: number;
  catatan?: string;
}
