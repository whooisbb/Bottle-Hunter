export type UserRole = 'operator' | 'rw' | 'rt' | 'petugas' | 'warga';

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  pin: string;
  role: UserRole;
  address: string;
  rt: string; // e.g. "03"
  rw: string; // e.g. "05"
  rtNumber?: string; // e.g. "RT 03"
  rwNumber?: string; // e.g. "RW 05"
  kelurahan?: string; // e.g. "Kelurahan Sukamaju"
  qrCodeId: string; // e.g. "BH-RW05-RT03-014"
  points: number;
  createdAt?: string;
  isActive?: boolean;
  validationStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export type AuditActionType =
  | 'PENIMBANGAN'
  | 'EDIT_SEMBAKO'
  | 'EDIT_TRANSPARANSI'
  | 'KELOLA_AKUN'
  | 'DOKUMENTASI_SEDEKAH'
  | 'EDIT_DROP_POINT';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  rwNumber?: string;
  rtNumber?: string;
  actionType: AuditActionType;
  description: string;
}

export interface SedekahDistributionReport {
  id: string;
  monthYear: string; // e.g. "November 2026"
  rwNumber: string; // e.g. "RW 05"
  totalPointsDistributed: number;
  packageSummary: string;
  beneficiaryCount: number;
  notes: string;
  photoUrl: string; // Data URL or Image URL
  publishedBy: string;
  publishedAt: string;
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
  points: number; // positive for deposit (pemasukan), negative for redeem/donation (pengeluaran)
  date: string;
  monthKey: string; // e.g. '2026-11', '2026-10', '2026-09'
  monthLabel: string; // e.g. 'November 2026'
  bonusApplied?: boolean;
  status: 'Berhasil' | 'Diproses';
  residentId?: string;
  residentName?: string;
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
  monthKey: string;
  monthLabel: string;
}

export interface HuntingSpot {
  id: string;
  rwNumber: string; // e.g. "RW 05"
  name: string;
  rt: string;
  location: string;
  currentKg: number;
  maxKg: number;
  capacityPercent: number;
  bonusNote: string;
  status: 'Tersedia' | 'Hampir Penuh' | 'Penuh';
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
  monthKey: string;
  monthLabel: string;
}

export interface RWLedger {
  monthKey: string;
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

export interface MonthOption {
  key: string;
  label: string;
}

export const formatMonthLabel = (date: Date): string => {
  const month = date.toLocaleDateString('id-ID', { month: 'long' });
  return `${month.charAt(0).toUpperCase() + month.slice(1)} ${date.getFullYear()}`;
};

export const toMonthKey = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

export const getCurrentMonthKey = (): string => toMonthKey(new Date());

export const getCurrentMonthLabel = (): string => formatMonthLabel(new Date());

export const buildAvailableMonths = (baseDate: Date = new Date()): MonthOption[] => {
  const months: MonthOption[] = [{ key: 'ALL', label: 'Semua Bulan' }];
  for (let i = 0; i < 4; i += 1) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth() - i, 1);
    months.push({ key: toMonthKey(d), label: formatMonthLabel(d) });
  }
  // Pastikan bulan data historis tetap bisa dipilih.
  ['2026-11', '2026-10', '2026-09'].forEach((key) => {
    if (!months.some((m) => m.key === key)) {
      const [y, mm] = key.split('-').map(Number);
      const d = new Date(y, mm - 1, 1);
      months.push({ key, label: formatMonthLabel(d) });
    }
  });
  return months;
};

export const AVAILABLE_MONTHS: MonthOption[] = buildAvailableMonths();
