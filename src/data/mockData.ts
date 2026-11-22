import type {
  ActivityItem,
  AppNotification,
  BottleCategory,
  CommunityPool,
  HuntingSpot,
  MonthlyFinanceEntry,
  PickupRequest,
  RWLedger,
  SembakoItem,
  UserProfile,
} from '../types';

const moduleNow = new Date();

const todayAt = (hours: number, minutes: number): number => {
  const date = new Date(moduleNow);
  date.setHours(hours, minutes, 0, 0);
  return date.getTime();
};

const daysAgoAt = (days: number, hours: number, minutes: number): number => {
  const date = new Date(moduleNow);
  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);
  return date.getTime();
};

export const INITIAL_USERS: Record<string, UserProfile> = {
  warga: {
    id: 'user-warga-01',
    name: 'Ibu Siti Khadijah',
    phone: '081234567890',
    role: 'warga',
    address: 'Jl. Melati 3 No. 14, RT 03 / RW 05',
    rt: '03',
    rw: '05',
    qrCodeId: 'BH-RW05-RT03-014',
    points: 2450,
  },
  petugas: {
    id: 'user-petugas-01',
    name: 'Budi Santoso (Karang Taruna)',
    phone: '081298765432',
    role: 'petugas',
    address: 'Jl. Kenanga 1 No. 05, RT 02 / RW 05',
    rt: '02',
    rw: '05',
    qrCodeId: 'BH-RW05-PET-001',
    points: 1200,
  },
  admin: {
    id: 'user-admin-01',
    name: 'Pak Bambang (Ketua RW 05)',
    phone: '081311223344',
    role: 'admin',
    address: 'Rumah Dinas RW 05, Kavling Utama',
    rt: '01',
    rw: '05',
    qrCodeId: 'BH-RW05-ADM-001',
    points: 3500,
  },
};

export const BOTTLE_CATEGORIES: BottleCategory[] = [
  {
    id: 'cat-pet-clean',
    name: 'Botol PET Bersih & Pipih',
    pointsPerKg: 350,
    description: 'Botol air mineral/jus yang sudah dicuci bersih dan diinjak/dipipihkan.',
    badge: 'Paling Bernilai (+20% Bonus)',
  },
  {
    id: 'cat-pet-mixed',
    name: 'Botol PET Campur',
    pointsPerKg: 250,
    description: 'Botol plastik utuh/belum dipipihkan atau masih ada sisa sedikit label.',
    badge: 'Standar Poin',
  },
  {
    id: 'cat-can-alu',
    name: 'Kaleng Minuman Alumunium',
    pointsPerKg: 1000,
    description: 'Kaleng soda/larutan/minuman energi berbahan alumunium ringan.',
    badge: 'Super Tinggi (1.000 Poin/Kg)',
  },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    type: 'deposit',
    title: 'Setor 3.5 Kg Botol PET Bersih',
    description: 'Di Drop Point RT 03 - Ditimbang oleh Karang Taruna',
    points: 1470,
    date: 'Hari ini, 10:15 WIB',
    bonusApplied: true,
    status: 'Berhasil',
    userId: 'user-warga-01',
    reference: 'SET-1101',
    timestamp: todayAt(10, 15),
    balanceAfter: 2450,
    metadata: { weightKg: 3.5, category: 'Botol PET Bersih & Pipih', bonusPoints: 245 },
  },
  {
    id: 'act-2',
    type: 'redeem',
    title: 'Tukar Minyak Goreng 1 Liter',
    description: 'Ambil di Balai Warga RW 05 (Voucher #VN-8841)',
    points: -1500,
    date: 'Kemarin, 16:30 WIB',
    status: 'Berhasil',
    userId: 'user-warga-01',
    reference: 'VN-8841',
    timestamp: daysAgoAt(1, 16, 30),
    balanceAfter: 980,
    metadata: { vendor: 'Balai Warga RW 05' },
  },
  {
    id: 'act-3',
    type: 'deposit',
    title: 'Setor 2.0 Kg Kaleng Alumunium',
    description: 'Setoran jemput karung petugas keliling',
    points: 2000,
    date: '14 Nov 2026, 09:00 WIB',
    bonusApplied: true,
    status: 'Berhasil',
    userId: 'user-warga-01',
    reference: 'SET-1014',
    timestamp: new Date(2026, 10, 14, 9, 0).getTime(),
    balanceAfter: 2480,
    metadata: { weightKg: 2, category: 'Kaleng Minuman Alumunium', bonusPoints: 0 },
  },
  {
    id: 'act-4',
    type: 'donation',
    title: 'Sedekah Poin untuk Lansia Dhuafa',
    description: 'Program Peduli Sembako RW 05',
    points: -500,
    date: '10 Nov 2026, 19:20 WIB',
    status: 'Berhasil',
    userId: 'user-warga-01',
    reference: 'SED-2026-11',
    timestamp: new Date(2026, 10, 10, 19, 20).getTime(),
    balanceAfter: 480,
  },
];

const hourAgo = (hours: number): number => Date.now() - hours * 60 * 60 * 1000;

// Notifikasi awal agar pusat notifikasi langsung terasa saat aplikasi dibuka.
export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-seed-pickup',
    userId: 'user-warga-01',
    kind: 'pickup',
    title: 'Petugas sedang menuju lokasi Anda',
    body: 'Permintaan jemputan karung besar diproses. Silakan siapkan botol di depan teras.',
    date: '1 jam lalu',
    timestamp: hourAgo(1),
    read: false,
    href: '/setor',
    reference: 'req-01',
  },
  {
    id: 'notif-seed-voucher',
    userId: 'user-warga-01',
    kind: 'voucher',
    title: 'Voucher #VN-8841 siap dipakai',
    body: 'Tunjukkan kode ini di Balai Warga RW 05 untuk mengambil Minyak Goreng 1 Liter.',
    date: 'Kemarin, 16:30 WIB',
    timestamp: hourAgo(20),
    read: false,
    href: '/riwayat',
    reference: 'VN-8841',
  },
];

export const INITIAL_PICKUP_REQUESTS: PickupRequest[] = [
  {
    id: 'req-01',
    residentId: 'user-warga-01',
    residentName: 'Ibu Siti Khadijah',
    address: 'Jl. Melati 3 No. 14, RT 03',
    phone: '081234567890',
    sackSize: '1 Karung Besar',
    note: 'Tolong ambil sebelum maghrib ya mas, botol sudah dipipihkan semua.',
    status: 'Menunggu',
    createdAt: '1 jam lalu',
  },
  {
    id: 'req-02',
    residentId: 'user-warga-02',
    residentName: 'Pak Hadi Suparno',
    address: 'Jl. Mawar 2 No. 8, RT 01',
    phone: '081765432109',
    sackSize: '1 Karung Kecil',
    note: 'Ada di teras depan samping pot kamboja.',
    status: 'Menunggu',
    createdAt: '3 jam lalu',
  },
  {
    id: 'req-03',
    residentId: 'user-warga-03',
    residentName: 'Ibu Ratna Dewi',
    address: 'Jl. Melati 1 No. 22, RT 03',
    phone: '081987654321',
    sackSize: '1 Karung Besar',
    note: 'Botol galon kecil dan kaleng soda.',
    status: 'Selesai',
    createdAt: 'Kemarin',
  },
];

export const HUNTING_SPOTS: HuntingSpot[] = [
  {
    id: 'spot-01',
    name: 'Drop Point Pos Ronda RT 01',
    rt: 'RT 01',
    location: 'Pos Ronda Jl. Mawar Indah',
    currentKg: 42,
    maxKg: 60,
    capacityPercent: 70,
    bonusNote: 'Misi Bersih: Bonus +50 Poin Tambahan tiap setor di sini hari ini!',
    status: 'Tersedia',
  },
  {
    id: 'spot-02',
    name: 'Balai Warga Kenanga RT 02',
    rt: 'RT 02',
    location: 'Samping Musholla Al-Ikhlas RT 02',
    currentKg: 58,
    maxKg: 60,
    capacityPercent: 96,
    bonusNote: 'Hampir penuh! Petugas akan segera mengosongkan karung.',
    status: 'Hampir Penuh',
  },
  {
    id: 'spot-03',
    name: 'Taman Bermain Melati RT 03',
    rt: 'RT 03',
    location: 'Area Hijau Depan Rumah No. 12',
    currentKg: 28,
    maxKg: 60,
    capacityPercent: 46,
    bonusNote: 'Buka 24 Jam, timbang mandiri ada panduan digital!',
    status: 'Tersedia',
  },
  {
    id: 'spot-04',
    name: 'Pos RW 05 Lapangan Serbaguna',
    rt: 'RW 05',
    location: 'Pusat Drop Point Utama Bank Sampah RW',
    currentKg: 135,
    maxKg: 200,
    capacityPercent: 67,
    bonusNote: 'Ada timbangan gantung digital presisi & petugas jaga pukul 08:00 - 16:00',
    status: 'Tersedia',
  },
];

export const INITIAL_SEMBAKO_ITEMS: SembakoItem[] = [
  {
    id: 'sembako-1',
    name: 'Minyak Goreng 1 Liter (Kemasan Refill)',
    category: 'sembako',
    pointsCost: 1500,
    stock: 24,
    unit: 'Pouch 1L',
    description: 'Minyak goreng kelapa sawit higienis untuk kebutuhan dapur keluarga.',
    icon: 'water-outline',
  },
  {
    id: 'sembako-2',
    name: 'Beras Premium Organik 2,5 Kg',
    category: 'sembako',
    pointsCost: 3000,
    stock: 15,
    unit: 'Karung 2.5 Kg',
    description: 'Beras putih pulen tanpa pemutih & pengawet, hasil kemitraan koperasi RW.',
    icon: 'nutrition-outline',
  },
  {
    id: 'sembako-3',
    name: 'Telur Ayam Ras Segar 1 Tray (10 Butir)',
    category: 'sembako',
    pointsCost: 1200,
    stock: 18,
    unit: 'Pack 10 Butir',
    description: 'Telur ayam segar langsung dari peternakan lokal binaan RW.',
    icon: 'egg-outline',
  },
  {
    id: 'sembako-4',
    name: 'Gula Pasir Kristal Putih 1 Kg',
    category: 'sembako',
    pointsCost: 1400,
    stock: 30,
    unit: 'Bungkus 1 Kg',
    description: 'Gula tebu murni manis alami untuk sajian kopi/teh hangat keluarga.',
    icon: 'cube-outline',
  },
  {
    id: 'sembako-5',
    name: 'Paket Mi Instan Kuah/Goreng (5 Bungkus)',
    category: 'sembako',
    pointsCost: 500,
    stock: 45,
    unit: '5 Bungkus Campur',
    description: 'Varian rasa favorit warga, praktis saat cuaca hujan atau sarapan cepat.',
    icon: 'restaurant-outline',
  },
  {
    id: 'sembako-6',
    name: 'Kecap Manis Kedelai Hitam 550 ml',
    category: 'sembako',
    pointsCost: 700,
    stock: 22,
    unit: 'Botol 550 ml',
    description: 'Kecap kental manis gurih untuk bumbu masakan lezat.',
    icon: 'flask-outline',
  },
];

export const INITIAL_WARUNG_VOUCHERS: SembakoItem[] = [
  {
    id: 'vouch-5k-tini',
    name: 'Voucher Belanja Rp5.000 (Warung Bu Tini RT 02)',
    category: 'voucher',
    pointsCost: 500,
    stock: 50,
    unit: 'Voucher Fisik / Digital',
    description: 'Berlaku untuk sayuran, tahu/tempe, atau bumbu dapur di Warung Bu Tini.',
    vendorName: 'Warung Bu Tini - RT 02',
    icon: 'storefront-outline',
  },
  {
    id: 'vouch-10k-budi',
    name: 'Voucher Belanja Rp10.000 (Warung Kelontong Pak Budi RT 04)',
    category: 'voucher',
    pointsCost: 1000,
    stock: 40,
    unit: 'Voucher Digital',
    description: 'Bisa dipakai untuk membeli sabun, deterjen, sampo, atau beras eceran.',
    vendorName: 'Warung Pak Budi - RT 04',
    icon: 'card-outline',
  },
  {
    id: 'vouch-20k-barokah',
    name: 'Voucher Belanja Rp20.000 (Toko Barokah Sembako RT 01)',
    category: 'voucher',
    pointsCost: 2000,
    stock: 25,
    unit: 'Voucher Digital',
    description: 'Bebas belanja seluruh komoditas sembako dan gas LPG 3kg.',
    vendorName: 'Toko Barokah - RT 01',
    icon: 'wallet-outline',
  },
];

export const INITIAL_COMMUNITY_POOL: CommunityPool = {
  id: 'pool-rw05',
  title: 'Paket Sembako Lansia & Warga Prasejahtera RW 05',
  description:
    'Sedekahkan poin botolmu untuk membelikan paket beras & minyak bagi 20 lansia dan keluarga prasejahtera di lingkungan RW 05 bulan ini.',
  targetPoints: 20000,
  collectedPoints: 14200,
  donorCount: 38,
};

export const INITIAL_LEDGER: RWLedger = {
  month: 'November 2026',
  totalKgCollected: 342,
  totalRevenue: 1368000,
  allocations: {
    sembakoAndPoints: {
      percent: 70,
      amount: 957600,
      description: 'Modal penyediaan stok paket sembako & pencairan poin warga',
    },
    officerIncentive: {
      percent: 20,
      amount: 273600,
      description: 'Uang bensin & insentif relawan penjemput Karang Taruna RW',
    },
    operationalRW: {
      percent: 10,
      amount: 136800,
      description: 'Kas lingkungan, pembelian karung baru, timbangan & perawatan',
    },
  },
  batches: [
    {
      id: 'batch-12',
      batchNo: 'Batch #12',
      date: '18 Nov 2026',
      partnerName: 'Pengepul Mitra Hijau Berseri',
      totalKg: 140,
      revenue: 560000,
      verifiedBy: 'Pak Bambang (Ketua RW)',
      status: 'Terverifikasi',
    },
    {
      id: 'batch-11',
      batchNo: 'Batch #11',
      date: '10 Nov 2026',
      partnerName: 'CV Daur Ulang Mandiri',
      totalKg: 112,
      revenue: 448000,
      verifiedBy: 'Pak Bambang (Ketua RW)',
      status: 'Terverifikasi',
    },
    {
      id: 'batch-10',
      batchNo: 'Batch #10',
      date: '02 Nov 2026',
      partnerName: 'Pengepul Mitra Hijau Berseri',
      totalKg: 90,
      revenue: 360000,
      verifiedBy: 'Budi Santoso (Koordinator)',
      status: 'Terverifikasi',
    },
  ],
};

// Riwayat arus poin per bulan. Bulan berjalan dihitung ulang dari aktivitas nyata.
export const MONTHLY_FINANCE_HISTORY: MonthlyFinanceEntry[] = [
  {
    key: '2026-06',
    label: 'Jun',
    year: 2026,
    poinMasuk: 3200,
    poinKeluar: 1100,
    catatan: 'Mulai ikut Bank Sampah RW 05. Fokus kumpul botol PET dari rumah.',
  },
  {
    key: '2026-07',
    label: 'Jul',
    year: 2026,
    poinMasuk: 4500,
    poinKeluar: 1800,
    catatan: 'Bonus pipih & bersih mulai rutin. Tukar sabun pertama kali.',
  },
  {
    key: '2026-08',
    label: 'Agu',
    year: 2026,
    poinMasuk: 3800,
    poinKeluar: 2400,
    catatan: 'Bulan Lebaran, banyak botol dari kerabat. Sedekah poin untuk lansia.',
  },
  {
    key: '2026-09',
    label: 'Sep',
    year: 2026,
    poinMasuk: 5600,
    poinKeluar: 1500,
    catatan: 'Setor kaleng alumunium paling banyak. Saldo poin mulai stabil.',
  },
  {
    key: '2026-10',
    label: 'Okt',
    year: 2026,
    poinMasuk: 4900,
    poinKeluar: 3200,
    catatan: 'Tukar paket sembako besar untuk stok dapur keluarga.',
  },
  {
    key: '2026-11',
    label: 'Nov',
    year: 2026,
    poinMasuk: 0,
    poinKeluar: 0,
    catatan: 'Catatan bulan ini bisa diperbarui kapan saja.',
  },
];

// Papan peringkat warga RW 05. Poin warga berjalan disisipkan dari state aplikasi.
export const RW_LEADERBOARD: { id: string; name: string; rt: string; points: number; avatar: string }[] = [
  { id: 'user-admin-01', name: 'Pak Bambang (Ketua RW)', rt: '01', points: 3500, avatar: '👨‍💼' },
  { id: 'lb-2', name: 'Bu Rina Wijaya', rt: '04', points: 3100, avatar: '👩‍🌾' },
  { id: 'lb-3', name: 'Mas Hendro', rt: '02', points: 2680, avatar: '🧑‍🔧' },
  { id: 'lb-4', name: 'Bu Sari Puspita', rt: '05', points: 2120, avatar: '👩‍🍳' },
  { id: 'user-petugas-01', name: 'Budi Santoso', rt: '02', points: 1200, avatar: '🛵' },
  { id: 'lb-6', name: 'Dek Ayu Lestari', rt: '03', points: 860, avatar: '👧' },
];
