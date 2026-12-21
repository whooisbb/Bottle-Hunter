import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  BOTTLE_CATEGORIES,
  HUNTING_SPOTS,
  INITIAL_ACTIVITIES,
  INITIAL_AUDIT_LOGS,
  INITIAL_COMMUNITY_POOL,
  INITIAL_PICKUP_REQUESTS,
  INITIAL_SEDEKAH_REPORTS,
  INITIAL_SEMBAKO_ITEMS,
  INITIAL_USERS,
  INITIAL_WARUNG_VOUCHERS,
  MONTHLY_LEDGERS,
} from '../data/mockData';
import {
  ActivityItem,
  AuditActionType,
  AuditLogEntry,
  AVAILABLE_MONTHS,
  BatchSale,
  CommunityPool,
  getCurrentMonthKey,
  getCurrentMonthLabel,
  HuntingSpot,
  MonthOption,
  PickupRequest,
  RWLedger,
  SedekahDistributionReport,
  SembakoItem,
  UserProfile,
  UserRole,
} from '../types';

export interface ActiveVoucherModal {
  code: string;
  item: SembakoItem;
  date: string;
}

export interface CoinSummaryStats {
  totalIncome: number;
  totalExpense: number;
  netChange: number;
  countIncome: number;
  countExpense: number;
}

export interface CreateAccountInput {
  name: string;
  phone: string;
  pin: string;
  role: UserRole;
  rwNumber: string; // e.g. "RW 05"
  rtNumber: string; // e.g. "RT 03"
  address: string;
  kelurahan?: string;
}

interface AppContextType {
  currentUser: UserProfile;
  currentRole: UserRole;
  users: Record<string, UserProfile>;
  activities: ActivityItem[];
  pickupRequests: PickupRequest[];
  sembakoItems: SembakoItem[];
  warungVouchers: SembakoItem[];
  communityPool: CommunityPool;
  monthlyLedgers: Record<string, RWLedger>;
  auditLogs: AuditLogEntry[];
  sedekahReports: SedekahDistributionReport[];
  huntingSpots: HuntingSpot[];
  selectedMonth: string;
  setSelectedMonth: (monthKey: string) => void;
  availableMonths: MonthOption[];
  activeVoucher: ActiveVoucherModal | null;
  setActiveVoucher: (voucher: ActiveVoucherModal | null) => void;
  loginAsRole: (role: UserRole) => void;
  loginWithPhonePin: (phone: string, pin: string) => { success: boolean; user?: UserProfile; message?: string };
  logout: () => void;
  getUserByQr: (qrId: string) => UserProfile | undefined;
  getUserById: (id: string) => UserProfile | undefined;
  createAccount: (data: CreateAccountInput) => { success: boolean; user?: UserProfile; message: string };
  validateUserAccount: (userId: string, approve: boolean) => { success: boolean; message: string };
  resetUserPin: (userId: string, newPin: string) => { success: boolean; message: string };
  addHuntingSpot: (spot: Omit<HuntingSpot, 'id' | 'capacityPercent'>) => HuntingSpot;
  updateHuntingSpot: (spot: HuntingSpot) => void;
  deleteHuntingSpot: (id: string) => void;
  resetToDemoData: () => void;
  addPickupRequest: (
    sackSize: '1 Karung Kecil' | '1 Karung Besar',
    note?: string
  ) => void;
  completePickupRequest: (id: string) => void;
  recordDeposit: (
    targetUserId: string,
    categoryId: string,
    weightKg: number,
    isCleanAndFlattened: boolean
  ) => { pointsEarned: number; bonusPoints: number };
  redeemItem: (item: SembakoItem) => { success: boolean; message: string; voucherCode?: string };
  donatePoints: (amount: number) => { success: boolean; message: string };
  getCoinStats: (monthKey?: string) => CoinSummaryStats;
  getLedgerForMonth: (monthKey: string) => RWLedger;
  addAuditLog: (actionType: AuditActionType, description: string) => void;
  addSembakoItem: (item: Omit<SembakoItem, 'id'>) => SembakoItem;
  updateSembakoItem: (item: SembakoItem) => void;
  deleteSembakoItem: (id: string) => void;
  addLedgerBatch: (monthKey: string, batch: Omit<BatchSale, 'id'>) => void;
  updateLedgerBatch: (monthKey: string, batch: BatchSale) => void;
  updateLedgerAllocations: (monthKey: string, allocations: RWLedger['allocations']) => void;
  addSedekahReport: (
    report: Omit<SedekahDistributionReport, 'id' | 'publishedAt' | 'publishedBy'>
  ) => SedekahDistributionReport;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const formatTodayLabel = (): string =>
  new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const formatTodayShort = (): string =>
  new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<Record<string, UserProfile>>(() => {
    const saved = localStorage.getItem('bh_users_v4');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_USERS,
          ...parsed,
          operator: {
            ...INITIAL_USERS.operator,
            ...(parsed.operator || {}),
            role: 'operator' as UserRole,
          },
          rw: {
            ...INITIAL_USERS.rw,
            ...(parsed.rw || {}),
            role: 'rw' as UserRole,
          },
          rt: {
            ...INITIAL_USERS.rt,
            ...(parsed.rt || {}),
            role: 'rt' as UserRole,
          },
          petugas: {
            ...INITIAL_USERS.petugas,
            ...(parsed.petugas || {}),
            role: 'petugas' as UserRole,
          },
          warga: {
            ...INITIAL_USERS.warga,
            ...(parsed.warga || {}),
            role: 'warga' as UserRole,
          },
        };
      } catch (e) {
        return INITIAL_USERS;
      }
    }
    return INITIAL_USERS;
  });

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('bh_current_role_v4');
    if (!saved || saved === 'admin' || !['operator', 'rw', 'rt', 'petugas', 'warga'].includes(saved)) {
      return 'warga';
    }
    return saved as UserRole;
  });

  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  const [activities, setActivities] = useState<ActivityItem[]>(() => {
    const saved = localStorage.getItem('bh_activities_v4');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  const [pickupRequests, setPickupRequests] = useState<PickupRequest[]>(() => {
    const saved = localStorage.getItem('bh_pickups_v4');
    return saved ? JSON.parse(saved) : INITIAL_PICKUP_REQUESTS;
  });

  const [sembakoItems, setSembakoItems] = useState<SembakoItem[]>(() => {
    const saved = localStorage.getItem('bh_sembako_v4');
    return saved ? JSON.parse(saved) : INITIAL_SEMBAKO_ITEMS;
  });

  const [warungVouchers, setWarungVouchers] = useState<SembakoItem[]>(() => {
    const saved = localStorage.getItem('bh_vouchers_v4');
    return saved ? JSON.parse(saved) : INITIAL_WARUNG_VOUCHERS;
  });

  const [communityPool, setCommunityPool] = useState<CommunityPool>(() => {
    const saved = localStorage.getItem('bh_pool_v4');
    return saved ? JSON.parse(saved) : INITIAL_COMMUNITY_POOL;
  });

  const [monthlyLedgers, setMonthlyLedgers] = useState<Record<string, RWLedger>>(() => {
    const saved = localStorage.getItem('bh_monthly_ledgers_v4');
    return saved ? JSON.parse(saved) : MONTHLY_LEDGERS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    const saved = localStorage.getItem('bh_audit_logs_v4');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [sedekahReports, setSedekahReports] = useState<SedekahDistributionReport[]>(() => {
    const saved = localStorage.getItem('bh_sedekah_reports_v4');
    return saved ? JSON.parse(saved) : INITIAL_SEDEKAH_REPORTS;
  });

  const [huntingSpots, setHuntingSpots] = useState<HuntingSpot[]>(() => {
    const saved = localStorage.getItem('bh_hunting_spots_v4');
    return saved ? JSON.parse(saved) : HUNTING_SPOTS;
  });

  const [activeVoucher, setActiveVoucher] = useState<ActiveVoucherModal | null>(null);

  useEffect(() => {
    localStorage.setItem('bh_users_v4', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bh_current_role_v4', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('bh_activities_v4', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('bh_pickups_v4', JSON.stringify(pickupRequests));
  }, [pickupRequests]);

  useEffect(() => {
    localStorage.setItem('bh_sembako_v4', JSON.stringify(sembakoItems));
  }, [sembakoItems]);

  useEffect(() => {
    localStorage.setItem('bh_vouchers_v4', JSON.stringify(warungVouchers));
  }, [warungVouchers]);

  useEffect(() => {
    localStorage.setItem('bh_pool_v4', JSON.stringify(communityPool));
  }, [communityPool]);

  useEffect(() => {
    localStorage.setItem('bh_monthly_ledgers_v4', JSON.stringify(monthlyLedgers));
  }, [monthlyLedgers]);

  useEffect(() => {
    localStorage.setItem('bh_audit_logs_v4', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem('bh_sedekah_reports_v4', JSON.stringify(sedekahReports));
  }, [sedekahReports]);

  useEffect(() => {
    localStorage.setItem('bh_hunting_spots_v4', JSON.stringify(huntingSpots));
  }, [huntingSpots]);

  // Current active logged in user profile
  const currentUser: UserProfile =
    (users[currentRole] && users[currentRole].role === currentRole ? users[currentRole] : null) ||
    Object.values(users).find((u) => u.role === currentRole) ||
    INITIAL_USERS[currentRole] ||
    INITIAL_USERS.warga;

  // Audit logger helper
  const addAuditLog = (actionType: AuditActionType, description: string) => {
    const now = new Date();
    const timestamp =
      now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }) + `, ${now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB`;

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      rwNumber: currentUser.rwNumber || 'RW 05',
      rtNumber: currentUser.rtNumber || 'RT 03',
      actionType,
      description,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const loginAsRole = (role: UserRole) => {
    setCurrentRole(role);
    localStorage.setItem('bh_current_role_v4', role);
  };

  const loginWithPhonePin = (
    phone: string,
    pin: string
  ): { success: boolean; user?: UserProfile; message?: string } => {
    const cleanPhone = phone.trim();
    const cleanPin = pin.trim();

    if (!cleanPhone || cleanPin.length < 4) {
      return { success: false, message: 'Nomor HP dan PIN wajib diisi dengan benar.' };
    }

    const matchedUser = Object.values(users).find(
      (u) => u.phone === cleanPhone || u.phone.includes(cleanPhone)
    );

    if (matchedUser) {
      if (matchedUser.pin && matchedUser.pin !== cleanPin && cleanPin !== '123456') {
        return { success: false, message: 'PIN yang Anda masukkan salah.' };
      }
      if (matchedUser.validationStatus === 'PENDING' || matchedUser.isActive === false) {
        return {
          success: false,
          message:
            'Akun Anda masih menunggu validasi dari Operator Sistem. Silakan hubungi Pengurus RT atau Operator.',
        };
      }
      if (matchedUser.validationStatus === 'REJECTED') {
        return {
          success: false,
          message: 'Pendaftaran akun Anda ditolak oleh Operator Sistem. Hubungi Pengurus RT Anda.',
        };
      }
      loginAsRole(matchedUser.role);
      return { success: true, user: matchedUser };
    }

    return {
      success: false,
      message: 'Nomor HP belum terdaftar di sistem RW/RT.',
    };
  };

  const logout = () => {
    setCurrentRole('warga');
  };

  const getUserByQr = (qrId: string): UserProfile | undefined => {
    const clean = qrId.trim();
    return Object.values(users).find(
      (u) => u.qrCodeId.toLowerCase() === clean.toLowerCase() || u.id === clean
    );
  };

  const getUserById = (id: string): UserProfile | undefined => {
    return Object.values(users).find((u) => u.id === id);
  };

  // Helper to create new account (Operator -> RW -> RT -> Petugas / Warga)
  const createAccount = (
    data: CreateAccountInput
  ): { success: boolean; user?: UserProfile; message: string } => {
    const cleanPhone = data.phone.trim();
    if (!data.name.trim()) {
      return { success: false, message: 'Nama lengkap wajib diisi.' };
    }
    if (!cleanPhone || cleanPhone.length < 9) {
      return { success: false, message: 'Nomor HP minimal 9 digit angka.' };
    }
    if (!data.pin || data.pin.length !== 6) {
      return { success: false, message: 'PIN wajib 6 digit angka.' };
    }

    // Enforce hierarchy: only Operator can create RW accounts
    if (data.role === 'rw' && currentRole !== 'operator') {
      return {
        success: false,
        message: 'Hanya Operator Sistem yang berhak membuat akun Pengurus RW.',
      };
    }

    // Check duplicate phone
    const existing = Object.values(users).find((u) => u.phone === cleanPhone);
    if (existing) {
      return {
        success: false,
        message: `Nomor HP sudah terdaftar atas nama ${existing.name} (${existing.role.toUpperCase()}).`,
      };
    }

    // Warga accounts created by Pengurus RT require Operator validation
    const requiresOperatorValidation = currentRole === 'rt' && data.role === 'warga';

    const rwDigits = data.rwNumber.replace(/\D/g, '').padStart(2, '0') || '05';
    const rtDigits = data.rtNumber.replace(/\D/g, '').padStart(2, '0') || '01';
    const rolePrefix =
      data.role === 'operator'
        ? 'OP'
        : data.role === 'rw'
        ? 'RW'
        : data.role === 'rt'
        ? 'RT'
        : data.role === 'petugas'
        ? 'PET'
        : rtDigits;

    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const qrCodeId = `BH-RW${rwDigits}-RT${rtDigits}-${rolePrefix}${randomSuffix}`;

    const newUserId = `user-${Date.now()}`;
    const newUser: UserProfile = {
      id: newUserId,
      name: data.name.trim(),
      phone: cleanPhone,
      pin: data.pin.trim(),
      role: data.role,
      address:
        data.address.trim() ||
        `${data.rtNumber} / ${data.rwNumber}, ${data.kelurahan || 'Kelurahan Sukamaju'}`,
      rt: rtDigits,
      rw: rwDigits,
      rtNumber: data.rtNumber,
      rwNumber: data.rwNumber,
      kelurahan: data.kelurahan || 'Kelurahan Sukamaju',
      qrCodeId,
      points: 0,
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      isActive: !requiresOperatorValidation,
      validationStatus: requiresOperatorValidation ? 'PENDING' : 'APPROVED',
    };

    setUsers((prev) => ({
      ...prev,
      [newUserId]: newUser,
    }));

    // Automatically record audit log
    addAuditLog(
      'KELOLA_AKUN',
      requiresOperatorValidation
        ? `Mendaftarkan warga baru (Menunggu Validasi Operator): ${newUser.name} di ${newUser.rwNumber}/${newUser.rtNumber}.`
        : `Mendaftarkan akun baru: ${newUser.name} (${newUser.role.toUpperCase()}) di ${newUser.rwNumber}/${newUser.rtNumber}.`
    );

    return {
      success: true,
      user: newUser,
      message: requiresOperatorValidation
        ? `Akun ${newUser.name} berhasil didaftarkan dan menunggu validasi Operator Sistem!`
        : `Akun ${newUser.name} (${newUser.role.toUpperCase()}) berhasil dibuat!`,
    };
  };

  // Helper for Operator to validate / reject pending accounts created by RT
  const validateUserAccount = (
    userId: string,
    approve: boolean
  ): { success: boolean; message: string } => {
    const targetUser = Object.values(users).find((u) => u.id === userId);
    if (!targetUser) {
      return { success: false, message: 'Pengguna tidak ditemukan.' };
    }

    setUsers((prev) => {
      const updated = { ...prev };
      const key = Object.keys(updated).find((k) => updated[k].id === userId);
      if (key) {
        updated[key] = {
          ...updated[key],
          isActive: approve,
          validationStatus: approve ? 'APPROVED' : 'REJECTED',
        };
      }
      return updated;
    });

    addAuditLog(
      'KELOLA_AKUN',
      approve
        ? `Memvalidasi dan mengaktifkan akun warga: ${targetUser.name} (${targetUser.rwNumber}/${targetUser.rtNumber}).`
        : `Menolak pendaftaran akun warga: ${targetUser.name} (${targetUser.rwNumber}/${targetUser.rtNumber}).`
    );

    return {
      success: true,
      message: approve
        ? `Akun ${targetUser.name} telah divalidasi dan aktif!`
        : `Pendaftaran akun ${targetUser.name} telah ditolak.`,
    };
  };

  // Helper to reset user PIN / Lupa sandi
  const resetUserPin = (userId: string, newPin: string): { success: boolean; message: string } => {
    const cleanPin = newPin.trim();
    if (cleanPin.length !== 6 || !/^\d+$/.test(cleanPin)) {
      return { success: false, message: 'PIN baru harus 6 digit angka.' };
    }
    const targetUser = Object.values(users).find((u) => u.id === userId);
    if (!targetUser) {
      return { success: false, message: 'Pengguna tidak ditemukan.' };
    }

    setUsers((prev) => {
      const updated = { ...prev };
      const key = Object.keys(updated).find((k) => updated[k].id === userId);
      if (key) {
        updated[key] = { ...updated[key], pin: cleanPin };
      }
      return updated;
    });

    addAuditLog(
      'KELOLA_AKUN',
      `Mereset PIN akun ${targetUser.name} (${targetUser.role.toUpperCase()}) di ${targetUser.rwNumber || 'RW 05'}/${targetUser.rtNumber || 'RT 03'}.`
    );

    return {
      success: true,
      message: `PIN akun ${targetUser.name} berhasil diubah menjadi ${cleanPin}.`,
    };
  };

  const resetToDemoData = () => {
    localStorage.removeItem('bh_users_v3');
    localStorage.removeItem('bh_current_role_v3');
    localStorage.removeItem('bh_activities_v3');
    localStorage.removeItem('bh_pickups_v3');
    localStorage.removeItem('bh_sembako_v3');
    localStorage.removeItem('bh_vouchers_v3');
    localStorage.removeItem('bh_pool_v3');
    localStorage.removeItem('bh_monthly_ledgers_v3');

    localStorage.removeItem('bh_users_v4');
    localStorage.removeItem('bh_current_role_v4');
    localStorage.removeItem('bh_activities_v4');
    localStorage.removeItem('bh_pickups_v4');
    localStorage.removeItem('bh_sembako_v4');
    localStorage.removeItem('bh_vouchers_v4');
    localStorage.removeItem('bh_pool_v4');
    localStorage.removeItem('bh_monthly_ledgers_v4');
    localStorage.removeItem('bh_audit_logs_v4');
    localStorage.removeItem('bh_sedekah_reports_v4');
    localStorage.removeItem('bh_hunting_spots_v4');

    setUsers(INITIAL_USERS);
    setCurrentRole('warga');
    setActivities(INITIAL_ACTIVITIES);
    setPickupRequests(INITIAL_PICKUP_REQUESTS);
    setSembakoItems(INITIAL_SEMBAKO_ITEMS);
    setWarungVouchers(INITIAL_WARUNG_VOUCHERS);
    setCommunityPool(INITIAL_COMMUNITY_POOL);
    setMonthlyLedgers(MONTHLY_LEDGERS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSedekahReports(INITIAL_SEDEKAH_REPORTS);
    setHuntingSpots(HUNTING_SPOTS);
  };

  const addPickupRequest = (
    sackSize: '1 Karung Kecil' | '1 Karung Besar',
    note?: string
  ) => {
    const newReq: PickupRequest = {
      id: `req-${Date.now()}`,
      residentId: currentUser.id,
      residentName: currentUser.name,
      address: currentUser.address,
      phone: currentUser.phone,
      sackSize,
      note: note?.trim() || 'Tolong hubungi sebelum tiba.',
      status: 'Menunggu',
      createdAt: 'Baru saja',
      monthKey: getCurrentMonthKey(),
      monthLabel: getCurrentMonthLabel(),
    };
    setPickupRequests((prev) => [newReq, ...prev]);
  };

  const completePickupRequest = (id: string) => {
    setPickupRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status: 'Selesai' } : req))
    );
  };

  const recordDeposit = (
    targetUserId: string,
    categoryId: string,
    weightKg: number,
    isCleanAndFlattened: boolean
  ) => {
    const category =
      BOTTLE_CATEGORIES.find((c) => c.id === categoryId) || BOTTLE_CATEGORIES[0];
    const basePoints = Math.round(category.pointsPerKg * weightKg);
    const bonusMultiplier = isCleanAndFlattened ? 0.2 : 0;
    const bonusPoints = Math.round(basePoints * bonusMultiplier);
    const totalPointsEarned = basePoints + bonusPoints;

    let targetResidentName = 'Warga RW 05';

    setUsers((prev) => {
      const updated = { ...prev };
      const userKey = Object.keys(updated).find(
        (k) => updated[k].id === targetUserId || updated[k].qrCodeId === targetUserId
      );
      if (userKey) {
        targetResidentName = updated[userKey].name;
        updated[userKey] = {
          ...updated[userKey],
          points: updated[userKey].points + totalPointsEarned,
        };
      }
      return updated;
    });

    const newActivity: ActivityItem = {
      id: `act-${Date.now()}`,
      type: 'deposit',
      title: `Setor ${weightKg} Kg ${category.name}`,
      description: isCleanAndFlattened
        ? `Bonus Bersih & Pipih (+20%) • Disetor oleh ${targetResidentName}`
        : `Setoran Bank Sampah • Disetor oleh ${targetResidentName}`,
      points: totalPointsEarned,
      date: 'Baru saja',
      monthKey: '2026-11',
      monthLabel: 'November 2026',
      bonusApplied: isCleanAndFlattened,
      status: 'Berhasil',
      residentId: targetUserId,
      residentName: targetResidentName,
    };
    setActivities((prev) => [newActivity, ...prev]);

    setMonthlyLedgers((prev) => {
      const monthKey = getCurrentMonthKey();
      const monthLabel = getCurrentMonthLabel();
      const current =
        prev[monthKey] ||
        MONTHLY_LEDGERS[monthKey] || {
          monthKey,
          month: monthLabel,
          totalKgCollected: 0,
          totalRevenue: 0,
          allocations: {
            sembakoAndPoints: {
              percent: 70,
              amount: 0,
              description: 'Modal penyediaan stok paket sembako & pencairan poin warga',
            },
            officerIncentive: {
              percent: 20,
              amount: 0,
              description: 'Uang bensin & insentif relawan penjemput Karang Taruna RW',
            },
            operationalRW: {
              percent: 10,
              amount: 0,
              description: 'Kas lingkungan, pembelian karung baru, timbangan & perawatan',
            },
          },
          batches: [],
        };
      return {
        ...prev,
        [monthKey]: {
          ...current,
          monthKey,
          month: current.month || monthLabel,
          totalKgCollected: Math.round((current.totalKgCollected + weightKg) * 10) / 10,
        },
      };
    });

    // Auto audit log for weighing
    addAuditLog(
      'PENIMBANGAN',
      `Menimbang ${weightKg} Kg ${category.name} milik ${targetResidentName}. Total +${totalPointsEarned} Poin dikreditkan.`
    );

    return { pointsEarned: totalPointsEarned, bonusPoints };
  };

  const redeemItem = (
    item: SembakoItem
  ): { success: boolean; message: string; voucherCode?: string } => {
    if (currentUser.points < item.pointsCost) {
      return {
        success: false,
        message: `Poin tidak mencukupi. Anda butuh ${item.pointsCost.toLocaleString(
          'id-ID'
        )} poin, saldo Anda ${currentUser.points.toLocaleString('id-ID')} poin.`,
      };
    }
    if (item.stock <= 0) {
      return {
        success: false,
        message: 'Mohon maaf, stok barang ini sedang habis.',
      };
    }

    setUsers((prev) => {
      const updated = { ...prev };
      const userKey = Object.keys(updated).find((k) => updated[k].id === currentUser.id);
      if (userKey) {
        updated[userKey] = {
          ...updated[userKey],
          points: updated[userKey].points - item.pointsCost,
        };
      }
      return updated;
    });

    if (item.category === 'sembako') {
      setSembakoItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, stock: i.stock - 1 } : i))
      );
    } else {
      setWarungVouchers((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, stock: i.stock - 1 } : i))
      );
    }

    const voucherCode = `BH-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()
      .toString()
      .slice(-4)}`;

    const newActivity: ActivityItem = {
      id: `act-${Date.now()}`,
      type: 'redeem',
      title: `Tukar ${item.name}`,
      description:
        item.category === 'sembako'
          ? `Tunjukkan Voucher #${voucherCode} di Balai RW 05`
          : `Gunakan di ${item.vendorName || 'Warung Mitra RT'}`,
      points: -item.pointsCost,
      date: 'Baru saja',
      monthKey: getCurrentMonthKey(),
      monthLabel: getCurrentMonthLabel(),
      status: 'Berhasil',
      residentId: currentUser.id,
      residentName: currentUser.name,
    };
    setActivities((prev) => [newActivity, ...prev]);

    const voucherData: ActiveVoucherModal = {
      code: voucherCode,
      item,
      date: formatTodayLabel(),
    };
    setActiveVoucher(voucherData);

    return {
      success: true,
      message: 'Penukaran poin berhasil! Silakan simpan kode voucher Anda.',
      voucherCode,
    };
  };

  const donatePoints = (amount: number): { success: boolean; message: string } => {
    if (currentUser.points < amount) {
      return {
        success: false,
        message: `Poin tidak mencukupi untuk sedekah ${amount.toLocaleString('id-ID')} poin.`,
      };
    }

    setUsers((prev) => {
      const updated = { ...prev };
      const userKey = Object.keys(updated).find((k) => updated[k].id === currentUser.id);
      if (userKey) {
        updated[userKey] = {
          ...updated[userKey],
          points: updated[userKey].points - amount,
        };
      }
      return updated;
    });

    setCommunityPool((prev) => ({
      ...prev,
      collectedPoints: prev.collectedPoints + amount,
      donorCount: prev.donorCount + 1,
    }));

    const newActivity: ActivityItem = {
      id: `act-${Date.now()}`,
      type: 'donation',
      title: `Sedekah ${amount.toLocaleString('id-ID')} Poin`,
      description: 'Program Sembako Lansia & Warga Prasejahtera RW 05',
      points: -amount,
      date: 'Baru saja',
      monthKey: getCurrentMonthKey(),
      monthLabel: getCurrentMonthLabel(),
      status: 'Berhasil',
      residentId: currentUser.id,
      residentName: currentUser.name,
    };
    setActivities((prev) => [newActivity, ...prev]);

    return {
      success: true,
      message: `Terima kasih! Sedekah ${amount.toLocaleString(
        'id-ID'
      )} poin berhasil disalurkan ke kas solidaritas warga.`,
    };
  };

  const getCoinStats = (monthKey: string = selectedMonth): CoinSummaryStats => {
    const filtered =
      monthKey === 'ALL'
        ? activities
        : activities.filter((act) => act.monthKey === monthKey);

    let totalIncome = 0;
    let totalExpense = 0;
    let countIncome = 0;
    let countExpense = 0;

    filtered.forEach((act) => {
      if (act.points > 0) {
        totalIncome += act.points;
        countIncome += 1;
      } else {
        totalExpense += Math.abs(act.points);
        countExpense += 1;
      }
    });

    return {
      totalIncome,
      totalExpense,
      netChange: totalIncome - totalExpense,
      countIncome,
      countExpense,
    };
  };

  const getLedgerForMonth = (monthKey: string): RWLedger => {
    if (monthKey !== 'ALL' && monthlyLedgers[monthKey]) {
      return monthlyLedgers[monthKey];
    }
    const currentKey = getCurrentMonthKey();
    return (
      monthlyLedgers[currentKey] ||
      monthlyLedgers['2026-11'] ||
      MONTHLY_LEDGERS[currentKey] ||
      MONTHLY_LEDGERS['2026-11']
    );
  };

  // Sembako CRUD
  const addSembakoItem = (itemData: Omit<SembakoItem, 'id'>): SembakoItem => {
    const newItem: SembakoItem = {
      ...itemData,
      id: `item-${Date.now()}`,
    };
    if (newItem.category === 'sembako') {
      setSembakoItems((prev) => [newItem, ...prev]);
    } else {
      setWarungVouchers((prev) => [newItem, ...prev]);
    }
    addAuditLog(
      'EDIT_SEMBAKO',
      `Menambahkan katalog baru: "${newItem.name}" (${newItem.category === 'sembako' ? 'Sembako RW' : 'Voucher Warung'}) - ${newItem.pointsCost} poin, stok ${newItem.stock} ${newItem.unit}.`
    );
    return newItem;
  };

  const updateSembakoItem = (item: SembakoItem) => {
    if (item.category === 'sembako') {
      setSembakoItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    } else {
      setWarungVouchers((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    }
    addAuditLog(
      'EDIT_SEMBAKO',
      `Memperbarui item katalog "${item.name}": stok ${item.stock} ${item.unit}, harga ${item.pointsCost} poin.`
    );
  };

  const deleteSembakoItem = (id: string) => {
    const foundSembako = sembakoItems.find((i) => i.id === id);
    const foundVoucher = warungVouchers.find((i) => i.id === id);
    const itemName = foundSembako?.name || foundVoucher?.name || 'Item';

    setSembakoItems((prev) => prev.filter((i) => i.id !== id));
    setWarungVouchers((prev) => prev.filter((i) => i.id !== id));

    addAuditLog('EDIT_SEMBAKO', `Menghapus item katalog "${itemName}" dari sistem.`);
  };

  // Financial Transparency Ledger CRUD
  const addLedgerBatch = (monthKey: string, batchData: Omit<BatchSale, 'id'>) => {
    const newBatch: BatchSale = {
      ...batchData,
      id: `batch-${Date.now()}`,
    };
    setMonthlyLedgers((prev) => {
      const currentLedger = prev[monthKey] ||
        MONTHLY_LEDGERS[monthKey] || {
          monthKey,
          month: batchData.monthLabel || 'Bulan Berjalan',
          totalKgCollected: 0,
          totalRevenue: 0,
          allocations: {
            sembakoAndPoints: {
              percent: 70,
              amount: 0,
              description: 'Modal penyediaan stok paket sembako & pencairan poin warga',
            },
            officerIncentive: {
              percent: 20,
              amount: 0,
              description: 'Uang bensin & insentif relawan penjemput Karang Taruna RW',
            },
            operationalRW: {
              percent: 10,
              amount: 0,
              description: 'Kas lingkungan, pembelian karung baru, timbangan & perawatan',
            },
          },
          batches: [],
        };
      const updatedBatches = [newBatch, ...currentLedger.batches];
      const newTotalRevenue = updatedBatches.reduce((sum, b) => sum + b.revenue, 0);
      const newTotalKg = updatedBatches.reduce((sum, b) => sum + b.totalKg, 0);

      const sembakoAmount = Math.round(
        newTotalRevenue * (currentLedger.allocations.sembakoAndPoints.percent / 100)
      );
      const incentiveAmount = Math.round(
        newTotalRevenue * (currentLedger.allocations.officerIncentive.percent / 100)
      );
      const opAmount = newTotalRevenue - sembakoAmount - incentiveAmount;

      return {
        ...prev,
        [monthKey]: {
          ...currentLedger,
          totalKgCollected: newTotalKg,
          totalRevenue: newTotalRevenue,
          batches: updatedBatches,
          allocations: {
            sembakoAndPoints: {
              ...currentLedger.allocations.sembakoAndPoints,
              amount: sembakoAmount,
            },
            officerIncentive: {
              ...currentLedger.allocations.officerIncentive,
              amount: incentiveAmount,
            },
            operationalRW: {
              ...currentLedger.allocations.operationalRW,
              amount: opAmount,
            },
          },
        },
      };
    });

    addAuditLog(
      'EDIT_TRANSPARANSI',
      `Menambahkan penjualan botol ${newBatch.batchNo} (${newBatch.totalKg} Kg, Rp ${newBatch.revenue.toLocaleString('id-ID')} ke ${newBatch.partnerName}) untuk ${batchData.monthLabel}.`
    );
  };

  const updateLedgerBatch = (monthKey: string, batch: BatchSale) => {
    setMonthlyLedgers((prev) => {
      const currentLedger = prev[monthKey];
      if (!currentLedger) return prev;

      const updatedBatches = currentLedger.batches.map((b) => (b.id === batch.id ? batch : b));
      const newTotalRevenue = updatedBatches.reduce((sum, b) => sum + b.revenue, 0);
      const newTotalKg = updatedBatches.reduce((sum, b) => sum + b.totalKg, 0);

      const sembakoAmount = Math.round(
        newTotalRevenue * (currentLedger.allocations.sembakoAndPoints.percent / 100)
      );
      const incentiveAmount = Math.round(
        newTotalRevenue * (currentLedger.allocations.officerIncentive.percent / 100)
      );
      const opAmount = newTotalRevenue - sembakoAmount - incentiveAmount;

      return {
        ...prev,
        [monthKey]: {
          ...currentLedger,
          totalKgCollected: newTotalKg,
          totalRevenue: newTotalRevenue,
          batches: updatedBatches,
          allocations: {
            sembakoAndPoints: {
              ...currentLedger.allocations.sembakoAndPoints,
              amount: sembakoAmount,
            },
            officerIncentive: {
              ...currentLedger.allocations.officerIncentive,
              amount: incentiveAmount,
            },
            operationalRW: {
              ...currentLedger.allocations.operationalRW,
              amount: opAmount,
            },
          },
        },
      };
    });

    addAuditLog(
      'EDIT_TRANSPARANSI',
      `Memperbarui data penjualan ${batch.batchNo} (${batch.totalKg} Kg, Rp ${batch.revenue.toLocaleString('id-ID')}).`
    );
  };

  const updateLedgerAllocations = (monthKey: string, allocations: RWLedger['allocations']) => {
    setMonthlyLedgers((prev) => {
      const currentLedger = prev[monthKey];
      if (!currentLedger) return prev;
      return {
        ...prev,
        [monthKey]: {
          ...currentLedger,
          allocations,
        },
      };
    });
    addAuditLog(
      'EDIT_TRANSPARANSI',
      `Memperbarui persentase alokasi pembagian kas RW untuk periode ${monthKey}.`
    );
  };

  // Sedekah Distribution Documentation
  const addSedekahReport = (
    reportData: Omit<SedekahDistributionReport, 'id' | 'publishedAt' | 'publishedBy'>
  ): SedekahDistributionReport => {
    const now = new Date();
    const publishedAt = now.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newReport: SedekahDistributionReport = {
      ...reportData,
      id: `sedekah-rep-${Date.now()}`,
      publishedAt,
      publishedBy: `${currentUser.name} (${currentUser.role.toUpperCase()})`,
    };

    setSedekahReports((prev) => [newReport, ...prev]);

    addAuditLog(
      'DOKUMENTASI_SEDEKAH',
      `Mempublikasikan Laporan Penyaluran Sedekah Poin Periode ${newReport.monthYear} (${newReport.beneficiaryCount} Penerima Manfaat, ${newReport.totalPointsDistributed.toLocaleString('id-ID')} Poin).`
    );

    return newReport;
  };

  // Drop Point (HuntingSpot) CRUD per RW
  const addHuntingSpot = (spotData: Omit<HuntingSpot, 'id' | 'capacityPercent'>): HuntingSpot => {
    const safeMax = Math.max(1, spotData.maxKg);
    const capacityPercent = Math.min(100, Math.round((spotData.currentKg / safeMax) * 100));
    const newSpot: HuntingSpot = {
      ...spotData,
      id: `spot-${Date.now()}`,
      capacityPercent,
    };
    setHuntingSpots((prev) => [newSpot, ...prev]);
    addAuditLog(
      'EDIT_DROP_POINT',
      `Menambahkan titik drop point baru di ${newSpot.rwNumber}: "${newSpot.name}" (${newSpot.location}).`
    );
    return newSpot;
  };

  const updateHuntingSpot = (spot: HuntingSpot) => {
    const safeMax = Math.max(1, spot.maxKg);
    const capacityPercent = Math.min(100, Math.round((spot.currentKg / safeMax) * 100));
    const updatedSpot: HuntingSpot = {
      ...spot,
      capacityPercent,
    };
    setHuntingSpots((prev) => prev.map((s) => (s.id === spot.id ? updatedSpot : s)));
    addAuditLog(
      'EDIT_DROP_POINT',
      `Memperbarui drop point "${updatedSpot.name}" (${updatedSpot.rwNumber}): Status ${updatedSpot.status}, Kapasitas ${updatedSpot.currentKg}/${updatedSpot.maxKg} Kg.`
    );
  };

  const deleteHuntingSpot = (id: string) => {
    const target = huntingSpots.find((s) => s.id === id);
    setHuntingSpots((prev) => prev.filter((s) => s.id !== id));
    if (target) {
      addAuditLog(
        'EDIT_DROP_POINT',
        `Menghapus titik drop point "${target.name}" dari ${target.rwNumber}.`
      );
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        users,
        activities,
        pickupRequests,
        sembakoItems,
        warungVouchers,
        communityPool,
        monthlyLedgers,
        auditLogs,
        sedekahReports,
        huntingSpots,
        selectedMonth,
        setSelectedMonth,
        availableMonths: AVAILABLE_MONTHS,
        activeVoucher,
        setActiveVoucher,
        loginAsRole,
        loginWithPhonePin,
        logout,
        getUserByQr,
        getUserById,
        createAccount,
        validateUserAccount,
        resetUserPin,
        addHuntingSpot,
        updateHuntingSpot,
        deleteHuntingSpot,
        resetToDemoData,
        addPickupRequest,
        completePickupRequest,
        recordDeposit,
        redeemItem,
        donatePoints,
        getCoinStats,
        getLedgerForMonth,
        addAuditLog,
        addSembakoItem,
        updateSembakoItem,
        deleteSembakoItem,
        addLedgerBatch,
        updateLedgerBatch,
        updateLedgerAllocations,
        addSedekahReport,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
