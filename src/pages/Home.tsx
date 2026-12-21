import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonText,
  IonToolbar,
} from '@ionic/react';
import {
  arrowDownCircleOutline,
  arrowForwardOutline,
  arrowUpCircleOutline,
  bicycleOutline,
  calendarOutline,
  cameraOutline,
  cashOutline,
  clipboardOutline,
  cubeOutline,
  documentTextOutline,
  filterOutline,
  heartOutline,
  keyOutline,
  locationOutline,
  logOutOutline,
  peopleOutline,
  personAddOutline,
  qrCodeOutline,
  scaleOutline,
  shieldCheckmarkOutline,
  sparklesOutline,
  storefrontOutline,
  swapHorizontalOutline,
  timeOutline,
  trendingDownOutline,
  trendingUpOutline,
  walletOutline,
} from 'ionicons/icons';
import { QRCodeSVG } from 'qrcode.react';
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ActivityItem, getCurrentMonthKey, getCurrentMonthLabel, UserProfile, UserRole } from '../types';

export const Home: React.FC = () => {
  const {
    currentUser,
    currentRole,
    users,
    activities,
    pickupRequests,
    sembakoItems,
    monthlyLedgers,
    auditLogs,
    sedekahReports,
    logout,
    selectedMonth,
    setSelectedMonth,
    availableMonths,
    getCoinStats,
  } = useApp();

  const navigate = useNavigate();

  // Warga Transaction filter: 'all' | 'income' | 'expense'
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const rupiahEquivalent = (currentUser.points * 10).toLocaleString('id-ID');

  // Warga Activities
  const filteredActivities = useMemo(() => {
    return activities.filter((act) => {
      const matchesMonth = selectedMonth === 'ALL' || act.monthKey === selectedMonth;
      if (!matchesMonth) return false;

      if (filterType === 'income') {
        return act.points > 0;
      }
      if (filterType === 'expense') {
        return act.points < 0;
      }
      return true;
    });
  }, [activities, selectedMonth, filterType]);

  const stats = getCoinStats(selectedMonth);

  // Common Header Toolbar
  const renderHeader = () => (
    <IonHeader className="ion-no-border">
      <IonToolbar
        style={
          {
            '--background': '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            padding: '4px 12px',
          } as React.CSSProperties
        }
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: '#DCFCE7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
              }}
            >
              ♻️
            </div>
            <div>
              <div
                style={{
                  fontSize: '11px',
                  color: '#64748B',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Bottle Hunter • {currentRole === 'operator' ? 'Operator Pusat' : currentUser.rwNumber || 'RW 05'}
              </div>
              <div style={{ fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                {currentUser.name}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                background:
                  currentRole === 'operator'
                    ? '#0F172A'
                    : currentRole === 'rw'
                    ? '#1E3A8A'
                    : currentRole === 'rt'
                    ? '#DBEAFE'
                    : currentRole === 'petugas'
                    ? '#FEF3C7'
                    : '#DCFCE7',
                color:
                  currentRole === 'operator' || currentRole === 'rw'
                    ? '#FFFFFF'
                    : currentRole === 'rt'
                    ? '#1D4ED8'
                    : currentRole === 'petugas'
                    ? '#B45309'
                    : '#15803D',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '11px',
                fontWeight: '800',
              }}
            >
              {currentRole === 'operator' ? 'OPERATOR' : currentRole === 'rw' ? 'PENGURUS RW' : currentRole.toUpperCase()}
            </span>

            <button
              onClick={handleLogout}
              title="Keluar Akun"
              style={{
                background: '#F1F5F9',
                border: 'none',
                borderRadius: '8px',
                padding: '6px 8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                color: '#64748B',
                fontSize: '12px',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={logOutOutline} style={{ fontSize: '16px' }} />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </IonToolbar>
    </IonHeader>
  );

  // ==========================================
  // VIEW 1: WARGA DASHBOARD
  // ==========================================
  if (currentRole === 'warga') {
    return (
      <IonPage>
        {renderHeader()}
        <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
          <div style={{ maxWidth: '640px', margin: '0 auto', padding: '16px 12px 40px' }}>
            {/* Warga QR Wallet Card */}
            <div
              style={{
                background: 'linear-gradient(135deg, #15803D 0%, #166534 100%)',
                color: '#FFFFFF',
                borderRadius: '20px',
                padding: '20px',
                marginBottom: '16px',
                boxShadow: '0 8px 20px rgba(22, 163, 74, 0.25)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '12px', color: '#BBF7D0', fontWeight: '700', textTransform: 'uppercase' }}>
                    Kartu Digital Warga Bank Sampah
                  </div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.3rem', fontWeight: '800' }}>
                    {currentUser.name}
                  </h2>
                  <div style={{ fontSize: '13px', color: '#DCFCE7' }}>
                    {currentUser.rtNumber || 'RT 03'} / {currentUser.rwNumber || 'RW 05'}
                  </div>
                </div>

                <div
                  style={{
                    background: '#FFFFFF',
                    padding: '8px',
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  }}
                >
                  <QRCodeSVG
                    value={`https://bottlehunter.rw05.id/user/${currentUser.qrCodeId}`}
                    size={80}
                    level="H"
                  />
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(0,0,0,0.2)',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  marginTop: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', color: '#BBF7D0' }}>Saldo Poin Botol</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#FFFFFF' }}>
                    {currentUser.points.toLocaleString('id-ID')}{' '}
                    <span style={{ fontSize: '1rem', fontWeight: 'normal' }}>Poin</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: '#BBF7D0' }}>Estimasi Sembako</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#FDE047' }}>
                    ≈ Rp {rupiahEquivalent}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '12px', textAlign: 'center', fontSize: '12px', color: '#DCFCE7' }}>
                ID QR: <strong>{currentUser.qrCodeId}</strong> (Tunjukkan ke Petugas Saat Setor)
              </div>
            </div>

            {/* Quick Action Navigation Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
              <button
                onClick={() => navigate('/tukar')}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #E2E8F0',
                  padding: '14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#FEF3C7',
                    color: '#B45309',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                  }}
                >
                  <IonIcon icon={cubeOutline} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                  Tukar Sembako
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Beras, minyak & voucher warung
                </div>
              </button>

              <button
                onClick={() => navigate('/setor')}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #E2E8F0',
                  padding: '14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: '#DCFCE7',
                    color: '#15803D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                  }}
                >
                  <IonIcon icon={bicycleOutline} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                  Jemput Karung
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Panggil petugas jemput ke rumah
                </div>
              </button>
            </div>

            {/* Filterable Personal Transaction History */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                padding: '16px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                  Riwayat Aktivitas Poin
                </h3>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '12px',
                    fontWeight: '700',
                    background: '#F8FAFC',
                    color: '#1E293B',
                  }}
                >
                  {availableMonths.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Income / Expense Toggle */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
                <button
                  onClick={() => setFilterType('all')}
                  style={{
                    padding: '8px 4px',
                    borderRadius: '8px',
                    border: filterType === 'all' ? '2px solid #16A34A' : '1px solid #CBD5E1',
                    background: filterType === 'all' ? '#DCFCE7' : '#FFFFFF',
                    color: filterType === 'all' ? '#15803D' : '#475569',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Semua
                </button>
                <button
                  onClick={() => setFilterType('income')}
                  style={{
                    padding: '8px 4px',
                    borderRadius: '8px',
                    border: filterType === 'income' ? '2px solid #16A34A' : '1px solid #CBD5E1',
                    background: filterType === 'income' ? '#DCFCE7' : '#FFFFFF',
                    color: filterType === 'income' ? '#15803D' : '#475569',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  + Masuk ({stats.countIncome})
                </button>
                <button
                  onClick={() => setFilterType('expense')}
                  style={{
                    padding: '8px 4px',
                    borderRadius: '8px',
                    border: filterType === 'expense' ? '2px solid #E11D48' : '1px solid #CBD5E1',
                    background: filterType === 'expense' ? '#FFE4E6' : '#FFFFFF',
                    color: filterType === 'expense' ? '#BE123C' : '#475569',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  - Keluar ({stats.countExpense})
                </button>
              </div>

              {/* Transactions List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {filteredActivities.map((act) => {
                  const isPositive = act.points > 0;
                  return (
                    <div
                      key={act.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 12px',
                        background: '#F8FAFC',
                        borderRadius: '10px',
                        border: '1px solid #F1F5F9',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B' }}>
                          {act.title}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>
                          {act.date} • {act.description}
                        </div>
                      </div>

                      <div
                        style={{
                          fontSize: '14px',
                          fontWeight: '800',
                          color: isPositive ? '#16A34A' : '#E11D48',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {isPositive ? `+${act.points}` : act.points} P
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  // ==========================================
  // VIEW 2: PETUGAS DASHBOARD
  // ==========================================
  if (currentRole === 'petugas') {
    const pendingPickups = pickupRequests.filter((p) => p.status === 'Menunggu');
    const recentDeposits = activities.filter((a) => a.type === 'deposit').slice(0, 5);

    return (
      <IonPage>
        {renderHeader()}
        <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
          <div style={{ maxWidth: '640px', margin: '0 auto', padding: '16px 12px 40px' }}>
            {/* Field Officer Banner */}
            <div
              style={{
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                color: '#FFFFFF',
                borderRadius: '16px',
                padding: '18px',
                marginBottom: '16px',
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)',
              }}
            >
              <div style={{ fontSize: '12px', color: '#FEF3C7', fontWeight: '700', textTransform: 'uppercase' }}>
                OPERASIONAL PENJEMPUTAN & PENIMBANGAN
              </div>
              <h2 style={{ margin: '2px 0 4px 0', fontSize: '1.3rem', fontWeight: '800' }}>
                Petugas Karang Taruna RW 05
              </h2>
              <p style={{ margin: 0, fontSize: '13px', color: '#FEF3C7' }}>
                Siap melayani penimbangan botol warga dan penjemputan karung di RT 01 s/d RT 15.
              </p>
            </div>

            {/* BIG PRIMARY BUTTON: SCAN QR WARGA */}
            <div style={{ marginBottom: '16px' }}>
              <button
                onClick={() => navigate('/setor')}
                style={{
                  width: '100%',
                  minHeight: '60px',
                  backgroundColor: '#16A34A',
                  color: '#FFFFFF',
                  borderRadius: '14px',
                  border: 'none',
                  fontSize: '17px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  boxShadow: '0 6px 16px rgba(22, 163, 74, 0.3)',
                }}
              >
                <IonIcon icon={cameraOutline} style={{ fontSize: '26px' }} />
                <span>Buka Kamera Scan QR Warga & Timbang</span>
              </button>
            </div>

            {/* Quick Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
              <button
                onClick={() => navigate('/setor')}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #CBD5E1',
                  padding: '14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>Antrean Jemput</div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#D97706', marginTop: '2px' }}>
                  {pendingPickups.length} Rumah
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>Lihat antrean warga</div>
              </button>

              <button
                onClick={() => navigate('/ledger')}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #CBD5E1',
                  padding: '14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>Transparansi Kas</div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#2563EB', marginTop: '2px' }}>
                  Kas RW 05
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>Alokasi 20% Karang Taruna</div>
              </button>
            </div>

            {/* Recent weighing transactions */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                padding: '16px',
              }}
            >
              <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                Penimbangan Botol Terakhir
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {recentDeposits.map((dep) => (
                  <div
                    key={dep.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      background: '#F8FAFC',
                      borderRadius: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B' }}>
                        {dep.title}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>
                        {dep.date} • {dep.description}
                      </div>
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#16A34A' }}>
                      +{dep.points} P
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  // ==========================================
  // VIEW 3: RT DASHBOARD
  // ==========================================
  if (currentRole === 'rt') {
    const rtUsers = Object.values(users).filter(
      (u) => u.rtNumber === currentUser.rtNumber || u.rt === currentUser.rt
    );
    const rtWargaCount = rtUsers.filter((u) => u.role === 'warga').length;
    const totalPointsRT = rtUsers.reduce((sum, u) => sum + u.points, 0);

    return (
      <IonPage>
        {renderHeader()}
        <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
          <div style={{ maxWidth: '640px', margin: '0 auto', padding: '16px 12px 40px' }}>
            {/* RT Banner */}
            <div
              style={{
                background: 'linear-gradient(135deg, #1D4ED8 0%, #1E40AF 100%)',
                color: '#FFFFFF',
                borderRadius: '16px',
                padding: '18px',
                marginBottom: '16px',
                boxShadow: '0 4px 12px rgba(29, 78, 216, 0.25)',
              }}
            >
              <div style={{ fontSize: '12px', color: '#BFDBFE', fontWeight: '700', textTransform: 'uppercase' }}>
                KOORDINATOR WILAYAH SUB-RW
              </div>
              <h2 style={{ margin: '2px 0 4px 0', fontSize: '1.3rem', fontWeight: '800' }}>
                Pengurus {currentUser.rtNumber || 'RT 03'} / {currentUser.rwNumber || 'RW 05'}
              </h2>
              <p style={{ margin: 0, fontSize: '13px', color: '#DBEAFE' }}>
                Pantau keaktifan warga memilah botol, daftarkan akun baru, dan bantu warga yang lupa PIN.
              </p>
            </div>

            {/* Metrics Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #CBD5E1',
                  padding: '14px',
                }}
              >
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>Warga Terdaftar</div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: '#1D4ED8', marginTop: '2px' }}>
                  {rtWargaCount} Warga
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8' }}>Di {currentUser.rtNumber || 'RT 03'}</div>
              </div>

              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #CBD5E1',
                  padding: '14px',
                }}
              >
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>Total Poin Warga</div>
                <div style={{ fontSize: '22px', fontWeight: '800', color: '#16A34A', marginTop: '2px' }}>
                  {totalPointsRT.toLocaleString('id-ID')}
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8' }}>Poin akumulasi RT</div>
              </div>
            </div>

            {/* Admin Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              <button
                onClick={() => navigate('/manage-accounts')}
                style={{
                  minHeight: '52px',
                  background: '#16A34A',
                  color: '#FFFFFF',
                  borderRadius: '12px',
                  border: 'none',
                  fontSize: '15px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 10px rgba(22, 163, 74, 0.2)',
                }}
              >
                <IonIcon icon={personAddOutline} style={{ fontSize: '20px' }} />
                <span>+ Daftarkan Warga RT Baru</span>
              </button>

              <button
                onClick={() => navigate('/manage-accounts')}
                style={{
                  minHeight: '52px',
                  background: '#2563EB',
                  color: '#FFFFFF',
                  borderRadius: '12px',
                  border: 'none',
                  fontSize: '15px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 10px rgba(37, 99, 235, 0.2)',
                }}
              >
                <IonIcon icon={keyOutline} style={{ fontSize: '20px' }} />
                <span>Bantu Reset PIN Warga (Lupa Sandi)</span>
              </button>
            </div>

            {/* Resident Directory for this RT */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                padding: '16px',
              }}
            >
              <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                Daftar Warga {currentUser.rtNumber || 'RT 03'} ({rtUsers.length} Orang)
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {rtUsers.map((u) => (
                  <div
                    key={u.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '10px 12px',
                      background: '#F8FAFC',
                      borderRadius: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B' }}>
                        {u.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>
                        HP: {u.phone} • ID: {u.qrCodeId}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: '#16A34A' }}>
                        {u.points.toLocaleString('id-ID')} P
                      </div>
                      <div style={{ fontSize: '11px', color: '#94A3B8' }}>{u.role.toUpperCase()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  // ==========================================
  // VIEW 4: RW DASHBOARD
  // ==========================================
  if (currentRole === 'rw') {
    const currentMonthKey = getCurrentMonthKey();
    const currentLedger = monthlyLedgers[currentMonthKey] || monthlyLedgers['2026-11'];
    const currentMonthLabel = getCurrentMonthLabel();
    const totalUsersRW = Object.values(users).length;

    return (
      <IonPage>
        {renderHeader()}
        <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
          <div style={{ maxWidth: '640px', margin: '0 auto', padding: '16px 12px 40px' }}>
            {/* RW Banner */}
            <div
              style={{
                background: 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 100%)',
                color: '#FFFFFF',
                borderRadius: '16px',
                padding: '20px',
                marginBottom: '16px',
                boxShadow: '0 6px 16px rgba(30, 58, 138, 0.25)',
              }}
            >
              <div style={{ fontSize: '12px', color: '#93C5FD', fontWeight: '700', textTransform: 'uppercase' }}>
                KOORDINATOR UTAMA LINGKUNGAN
              </div>
              <h2 style={{ margin: '2px 0 4px 0', fontSize: '1.4rem', fontWeight: '800' }}>
                Pengurus {currentUser.rwNumber || 'RW 05'}
              </h2>
              <p style={{ margin: 0, fontSize: '13px', color: '#BFDBFE' }}>
                Pusat kendali operasional bank sampah, katalog stok sembako, pembukuan kas terbuka, dan penyaluran sedekah.
              </p>
            </div>

            {/* Quick Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #CBD5E1',
                  padding: '14px',
                }}
              >
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>Hasil Penjualan Kas RW</div>
                <div style={{ fontSize: '18px', fontWeight: '800', color: '#16A34A', marginTop: '2px' }}>
                  Rp {(currentLedger?.totalRevenue || 0).toLocaleString('id-ID')}
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8' }}>Bulan {currentMonthLabel}</div>
              </div>

              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #CBD5E1',
                  padding: '14px',
                }}
              >
                <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>Total Timbangan RW</div>
                <div style={{ fontSize: '18px', fontWeight: '800', color: '#2563EB', marginTop: '2px' }}>
                  {currentLedger?.totalKgCollected || 0} Kg
                </div>
                <div style={{ fontSize: '11px', color: '#94A3B8' }}>Akumulasi RT 01 - RT 15</div>
              </div>
            </div>

            {/* 4 Administrative Action Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
              <button
                onClick={() => navigate('/kelola-sembako')}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #E2E8F0',
                  padding: '16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#DCFCE7',
                    color: '#15803D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                  }}
                >
                  <IonIcon icon={cubeOutline} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                  Kelola Sembako
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Tambah & atur stok beras, minyak & voucher
                </div>
              </button>

              <button
                onClick={() => navigate('/rw-transparency')}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #E2E8F0',
                  padding: '16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#DBEAFE',
                    color: '#1D4ED8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                  }}
                >
                  <IonIcon icon={walletOutline} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                  Transparansi Kas
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Input batch penjualan botol & alokasi kas
                </div>
              </button>

              <button
                onClick={() => navigate('/rw-transparency')}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #E2E8F0',
                  padding: '16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#FFE4E6',
                    color: '#BE123C',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                  }}
                >
                  <IonIcon icon={heartOutline} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                  Dokumentasi Sedekah
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Publikasikan foto & laporan lansia
                </div>
              </button>

              <button
                onClick={() => navigate('/manage-accounts')}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #E2E8F0',
                  padding: '16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: '#FEF3C7',
                    color: '#B45309',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                  }}
                >
                  <IonIcon icon={peopleOutline} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                  Kelola Akun RT
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  Daftarkan akun Pengurus RT
                </div>
              </button>

              <button
                onClick={() => navigate('/kelola-drop-point')}
                style={{
                  gridColumn: 'span 2',
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1.5px solid #86EFAC',
                  padding: '14px 16px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)',
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: '#DCFCE7',
                    color: '#15803D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    flexShrink: 0,
                  }}
                >
                  <IonIcon icon={locationOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '800', color: '#0F172A' }}>
                    Kelola Titik Drop Point {currentUser.rwNumber || 'RW 05'}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    Edit lokasi penyetoran botol & tandai jika wadah penuh
                  </div>
                </div>
              </button>
            </div>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  // ==========================================
  // VIEW 5: OPERATOR (ADMIN PUSAT) DASHBOARD
  // ==========================================
  const totalUsers = Object.values(users).length;
  const pendingValidationCount = Object.values(users).filter(
    (u) => u.validationStatus === 'PENDING'
  ).length;
  const recentLogs = auditLogs.slice(0, 5);

  return (
    <IonPage>
      {renderHeader()}
      <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        <div style={{ maxWidth: '640px', margin: '0 auto', padding: '16px 12px 40px' }}>
          {/* Operator Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
              color: '#FFFFFF',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '16px',
              boxShadow: '0 6px 16px rgba(0,0,0,0.15)',
            }}
          >
            <div style={{ fontSize: '12px', color: '#38BDF8', fontWeight: '700', textTransform: 'uppercase' }}>
              ADMINISTRATOR PUSAT SISTEM (OPERATOR)
            </div>
            <h2 style={{ margin: '2px 0 4px 0', fontSize: '1.4rem', fontWeight: '800' }}>
              Portal Pengawasan Sistem Terpadu
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#94A3B8' }}>
              Akses penuh untuk pembuatan akun seluruh RW & RT, pemulihan PIN lupa sandi, dan audit log menyeluruh.
            </p>
          </div>

          {/* Quick Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
            <div style={{ background: '#FFFFFF', padding: '12px', borderRadius: '12px', border: '1px solid #CBD5E1', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#64748B' }}>Total Pengguna</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#0F172A' }}>{totalUsers}</div>
            </div>
            <div style={{ background: '#FFFFFF', padding: '12px', borderRadius: '12px', border: '1px solid #CBD5E1', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#64748B' }}>Audit Log</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#2563EB' }}>{auditLogs.length}</div>
            </div>
            <div style={{ background: '#FFFFFF', padding: '12px', borderRadius: '12px', border: '1px solid #CBD5E1', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', color: '#64748B' }}>Butuh Validasi</div>
              <div style={{ fontSize: '18px', fontWeight: '800', color: pendingValidationCount > 0 ? '#D97706' : '#16A34A' }}>
                {pendingValidationCount}
              </div>
            </div>
          </div>

          {pendingValidationCount > 0 && (
            <div
              onClick={() => navigate('/manage-accounts')}
              style={{
                background: '#FFFBEB',
                border: '1.5px solid #F59E0B',
                borderRadius: '12px',
                padding: '12px 14px',
                marginBottom: '16px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#B45309' }}>
                  {pendingValidationCount} Akun Warga Menunggu Validasi
                </div>
                <div style={{ fontSize: '12px', color: '#78350F' }}>
                  Ketuk di sini untuk memvalidasi pendaftaran dari Pengurus RT
                </div>
              </div>
              <span style={{ fontSize: '13px', fontWeight: '800', color: '#B45309' }}>Cek →</span>
            </div>
          )}

          {/* Operator Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
            <button
              onClick={() => navigate('/audit-log')}
              style={{
                minHeight: '52px',
                background: '#0F172A',
                color: '#FFFFFF',
                borderRadius: '12px',
                border: 'none',
                fontSize: '15px',
                fontWeight: '800',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 10px rgba(15, 23, 42, 0.25)',
              }}
            >
              <IonIcon icon={clipboardOutline} style={{ fontSize: '20px' }} />
              <span>Buka Log Aktivitas Sistem (Audit Trail)</span>
            </button>

            <button
              onClick={() => navigate('/manage-accounts')}
              style={{
                minHeight: '52px',
                background: '#16A34A',
                color: '#FFFFFF',
                borderRadius: '12px',
                border: 'none',
                fontSize: '15px',
                fontWeight: '800',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 10px rgba(22, 163, 74, 0.2)',
              }}
            >
              <IonIcon icon={peopleOutline} style={{ fontSize: '20px' }} />
              <span>Kelola Akun (Buat Akun RW / RT / Petugas / Warga)</span>
            </button>
          </div>

          {/* Recent Audit Logs Feed */}
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #E2E8F0',
              padding: '16px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', color: '#0F172A' }}>
                Aktivitas Sistem Terbaru
              </h3>
              <button
                onClick={() => navigate('/audit-log')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563EB',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer',
                }}
              >
                Lihat Semua &gt;
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    padding: '10px 12px',
                    background: '#F8FAFC',
                    borderRadius: '10px',
                    border: '1px solid #F1F5F9',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: '800', color: '#16A34A' }}>
                      {log.actionType}
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748B' }}>{log.timestamp}</span>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: '#1E293B' }}>
                    {log.description}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                    Aktor: {log.actorName} ({log.actorRole.toUpperCase()})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Home;
