import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
  BOTTLE_CATEGORIES,
  INITIAL_ACTIVITIES,
  INITIAL_COMMUNITY_POOL,
  INITIAL_LEDGER,
  INITIAL_PICKUP_REQUESTS,
  INITIAL_SEMBAKO_ITEMS,
  INITIAL_USERS,
  INITIAL_WARUNG_VOUCHERS,
} from '../data/mockData';
import type {
  ActivityItem,
  CommunityPool,
  PickupRequest,
  PoolDonor,
  PoolRtBreakdown,
  RWLedger,
  SembakoItem,
  UserProfile,
  UserRole,
} from '../types';
import type { CreatePoolInput } from '../utils/poolLedger';
import { applyDonation, closePool, createPool as buildPool, normalizePool } from '../utils/poolLedger';
import type { PoolProgress, PoolStatusLabel } from '../utils/poolSelectors';
import { getDaysLeft, getDonorRanking, getPoolProgress, getPoolStatusLabel } from '../utils/poolSelectors';

const POOL_STORAGE_KEY = 'bh_pool_v2';
const LEGACY_POOL_STORAGE_KEY = 'bh_pool';

const loadCommunityPool = (): CommunityPool => {
  if (typeof localStorage === 'undefined') return INITIAL_COMMUNITY_POOL;
  const saved = localStorage.getItem(POOL_STORAGE_KEY) ?? localStorage.getItem(LEGACY_POOL_STORAGE_KEY);
  if (!saved) return INITIAL_COMMUNITY_POOL;
  try {
    return normalizePool(JSON.parse(saved), INITIAL_COMMUNITY_POOL);
  } catch {
    return INITIAL_COMMUNITY_POOL;
  }
};

export interface ActiveVoucherModal {
  code: string;
  item: SembakoItem;
  date: string;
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
  ledger: RWLedger;
  activeVoucher: ActiveVoucherModal | null;
  setActiveVoucher: (voucher: ActiveVoucherModal | null) => void;
  loginAsRole: (role: UserRole) => void;
  loginWithPhonePin: (phone: string, pin: string) => boolean;
  logout: () => void;
  addPickupRequest: (sackSize: '1 Karung Kecil' | '1 Karung Besar', note?: string) => void;
  completePickupRequest: (id: string) => void;
  recordDeposit: (
    targetUserId: string,
    categoryId: string,
    weightKg: number,
    isCleanAndFlattened: boolean,
  ) => { pointsEarned: number; bonusPoints: number };
  redeemItem: (item: SembakoItem) => { success: boolean; message: string; voucherCode?: string };
  donatePoints: (amount: number) => { success: boolean; message: string };
  poolProgress: PoolProgress;
  poolStatusLabel: PoolStatusLabel;
  poolDaysLeft: number;
  donorRanking: PoolDonor[];
  rtContribution: (PoolRtBreakdown & { sharePercent: number })[];
  createCommunityPool: (input: CreatePoolInput) => CommunityPool;
  closeCommunityPool: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<Record<string, UserProfile>>(() => {
    const saved = localStorage.getItem('bh_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = localStorage.getItem('bh_current_role');
    return (saved as UserRole) || 'warga';
  });

  const [activities, setActivities] = useState<ActivityItem[]>(() => {
    const saved = localStorage.getItem('bh_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  const [pickupRequests, setPickupRequests] = useState<PickupRequest[]>(() => {
    const saved = localStorage.getItem('bh_pickups');
    return saved ? JSON.parse(saved) : INITIAL_PICKUP_REQUESTS;
  });

  const [sembakoItems, setSembakoItems] = useState<SembakoItem[]>(() => {
    const saved = localStorage.getItem('bh_sembako');
    return saved ? JSON.parse(saved) : INITIAL_SEMBAKO_ITEMS;
  });

  const [warungVouchers, setWarungVouchers] = useState<SembakoItem[]>(() => {
    const saved = localStorage.getItem('bh_vouchers');
    return saved ? JSON.parse(saved) : INITIAL_WARUNG_VOUCHERS;
  });

  const [communityPool, setCommunityPool] = useState<CommunityPool>(loadCommunityPool);

  const [ledger, setLedger] = useState<RWLedger>(() => {
    const saved = localStorage.getItem('bh_ledger');
    return saved ? JSON.parse(saved) : INITIAL_LEDGER;
  });

  const [activeVoucher, setActiveVoucher] = useState<ActiveVoucherModal | null>(null);

  useEffect(() => {
    localStorage.setItem('bh_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bh_current_role', currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem('bh_activities', JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem('bh_pickups', JSON.stringify(pickupRequests));
  }, [pickupRequests]);

  useEffect(() => {
    localStorage.setItem('bh_sembako', JSON.stringify(sembakoItems));
  }, [sembakoItems]);

  useEffect(() => {
    localStorage.setItem('bh_vouchers', JSON.stringify(warungVouchers));
  }, [warungVouchers]);

  useEffect(() => {
    localStorage.setItem(POOL_STORAGE_KEY, JSON.stringify(communityPool));
  }, [communityPool]);

  useEffect(() => {
    localStorage.setItem('bh_ledger', JSON.stringify(ledger));
  }, [ledger]);

  const currentUser = users[currentRole] || users.warga;

  const loginAsRole = (role: UserRole) => {
    setCurrentRole(role);
    localStorage.setItem('bh_current_role', role);
  };

  const loginWithPhonePin = (phone: string, pin: string): boolean => {
    if (!phone || pin.length < 4) return false;
    // For demo purposes, matching phone or default to warga
    const match = Object.values(users).find((u) => u.phone.includes(phone) || phone === u.phone);
    if (match) {
      loginAsRole(match.role);
    } else {
      loginAsRole('warga');
    }
    return true;
  };

  const logout = () => {
    // defaults back to warga login
    setCurrentRole('warga');
  };

  const addPickupRequest = (sackSize: '1 Karung Kecil' | '1 Karung Besar', note?: string) => {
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
    };
    setPickupRequests((prev) => [newReq, ...prev]);
  };

  const completePickupRequest = (id: string) => {
    setPickupRequests((prev) => prev.map((req) => (req.id === id ? { ...req, status: 'Selesai' } : req)));
  };

  const recordDeposit = (targetUserId: string, categoryId: string, weightKg: number, isCleanAndFlattened: boolean) => {
    const category = BOTTLE_CATEGORIES.find((c) => c.id === categoryId) || BOTTLE_CATEGORIES[0];
    const basePoints = Math.round(category.pointsPerKg * weightKg);
    const bonusMultiplier = isCleanAndFlattened ? 0.2 : 0;
    const bonusPoints = Math.round(basePoints * bonusMultiplier);
    const totalPointsEarned = basePoints + bonusPoints;

    // Update user points
    setUsers((prev) => {
      const updated = { ...prev };
      // find which role key matches targetUserId
      const roleKey = Object.keys(updated).find((k) => updated[k].id === targetUserId) || 'warga';
      updated[roleKey] = {
        ...updated[roleKey],
        points: updated[roleKey].points + totalPointsEarned,
      };
      return updated;
    });

    // Record activity
    const newActivity: ActivityItem = {
      id: `act-${Date.now()}`,
      type: 'deposit',
      title: `Setor ${weightKg} Kg ${category.name}`,
      description: isCleanAndFlattened
        ? 'Bonus Botol Pipih & Bersih (+20%) Disetujui Petugas'
        : 'Setoran reguler Bank Sampah RW 05',
      points: totalPointsEarned,
      date: 'Baru saja',
      bonusApplied: isCleanAndFlattened,
      status: 'Berhasil',
    };
    setActivities((prev) => [newActivity, ...prev]);

    // Update ledger total kg
    setLedger((prev) => ({
      ...prev,
      totalKgCollected: Math.round((prev.totalKgCollected + weightKg) * 10) / 10,
    }));

    return { pointsEarned: totalPointsEarned, bonusPoints };
  };

  const redeemItem = (item: SembakoItem): { success: boolean; message: string; voucherCode?: string } => {
    if (currentUser.points < item.pointsCost) {
      return {
        success: false,
        message: `Poin tidak mencukupi. Anda butuh ${item.pointsCost.toLocaleString(
          'id-ID',
        )} poin, saldo Anda ${currentUser.points.toLocaleString('id-ID')} poin.`,
      };
    }
    if (item.stock <= 0) {
      return {
        success: false,
        message: 'Mohon maaf, stok barang ini sedang habis.',
      };
    }

    // Deduct user points
    setUsers((prev) => ({
      ...prev,
      [currentRole]: {
        ...currentUser,
        points: currentUser.points - item.pointsCost,
      },
    }));

    // Decrease stock
    if (item.category === 'sembako') {
      setSembakoItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, stock: i.stock - 1 } : i)));
    } else {
      setWarungVouchers((prev) => prev.map((i) => (i.id === item.id ? { ...i, stock: i.stock - 1 } : i)));
    }

    const voucherCode = `BH-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`;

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
      status: 'Berhasil',
    };
    setActivities((prev) => [newActivity, ...prev]);

    const voucherData: ActiveVoucherModal = {
      code: voucherCode,
      item,
      date: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    };
    setActiveVoucher(voucherData);

    return {
      success: true,
      message: 'Penukaran poin berhasil! Silakan simpan kode voucher Anda.',
      voucherCode,
    };
  };

  const donatePoints = (amount: number): { success: boolean; message: string } => {
    const outcome = applyDonation(
      communityPool,
      {
        userId: currentUser.id,
        name: currentUser.name,
        rt: currentUser.rt,
        availablePoints: currentUser.points,
      },
      amount,
    );

    if (!outcome.ok) {
      return { success: false, message: outcome.message };
    }

    setUsers((prev) => ({
      ...prev,
      [currentRole]: {
        ...currentUser,
        points: currentUser.points - amount,
      },
    }));

    setCommunityPool(outcome.pool);

    const newActivity: ActivityItem = {
      id: `act-${Date.now()}`,
      type: 'donation',
      title: `Sedekah ${amount.toLocaleString('id-ID')} Poin`,
      description: outcome.pool.title,
      points: -amount,
      date: 'Baru saja',
      status: 'Berhasil',
    };
    setActivities((prev) => [newActivity, ...prev]);

    return { success: true, message: outcome.message };
  };

  const createCommunityPool = (input: CreatePoolInput): CommunityPool => {
    const nextPool = buildPool(input);
    setCommunityPool(nextPool);
    return nextPool;
  };

  const closeCommunityPool = () => {
    setCommunityPool((prev) => closePool(prev));
  };

  const poolProgress = useMemo(() => getPoolProgress(communityPool), [communityPool]);
  const poolStatusLabel = useMemo(() => getPoolStatusLabel(communityPool), [communityPool]);
  const poolDaysLeft = useMemo(() => getDaysLeft(communityPool), [communityPool]);
  const donorRanking = useMemo(() => getDonorRanking(communityPool), [communityPool]);
  const rtContribution = useMemo(
    () =>
      communityPool.rtBreakdown.map((item) => {
        const total = communityPool.rtBreakdown.reduce((sum, rt) => sum + rt.totalPoints, 0) || 1;
        return { ...item, sharePercent: Math.round((item.totalPoints / total) * 100) };
      }),
    [communityPool],
  );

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
        ledger,
        activeVoucher,
        setActiveVoucher,
        loginAsRole,
        loginWithPhonePin,
        logout,
        addPickupRequest,
        completePickupRequest,
        recordDeposit,
        redeemItem,
        donatePoints,
        poolProgress,
        poolStatusLabel,
        poolDaysLeft,
        donorRanking,
        rtContribution,
        createCommunityPool,
        closeCommunityPool,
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
