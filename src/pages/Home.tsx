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
  IonText,
  IonToolbar,
} from '@ionic/react';
import {
  bicycleOutline,
  cubeOutline,
  heartOutline,
  logOutOutline,
  qrCodeOutline,
  sparklesOutline,
  swapHorizontalOutline,
  walletOutline,
} from 'ionicons/icons';
import { QRCodeSVG } from 'qrcode.react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import BadgeShelf from '../components/BadgeShelf';
import DailyQuests from '../components/DailyQuests';
import FlyingPoints from '../components/FlyingPoints';
import Leaderboard from '../components/Leaderboard';
import LevelUpOverlay from '../components/LevelUpOverlay';
import MonthlyFinance from '../components/MonthlyFinance';
import NotificationCenter from '../components/NotificationCenter';
import QrScanFrame from '../components/QrScanFrame';
import RewardProgress from '../components/RewardProgress';
import StreakCard from '../components/StreakCard';
import WargaLevelCard from '../components/WargaLevelCard';
import { useApp } from '../context/AppContext';
import { getLevelInfo } from '../data/levels';
import { MONTHLY_FINANCE_HISTORY, RW_LEADERBOARD } from '../data/mockData';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import './Home.css';

const BURST_PARTICLES = ['♻️', '🍃', '💧', '✨', '🍃', '💧', '♻️', '✨'];

const Home: React.FC = () => {
  const { currentUser, currentRole, activities: allActivities, sembakoItems, logout } = useApp();
  const navigate = useNavigate();

  // Riwayat kini per-user; data lama tanpa userId hanya fallback untuk warga.
  const activities = useMemo(
    () =>
      allActivities.filter(
        (activity) =>
          activity.userId === currentUser.id ||
          (currentRole === 'warga' && !activity.userId)
      ),
    [allActivities, currentRole, currentUser.id]
  );

  const animatedPoints = useAnimatedNumber(currentUser.points);
  const levelInfo = getLevelInfo(currentUser.points);
  const currentLevel = levelInfo.current.level;
  const [celebrating, setCelebrating] = useState(false);
  const [gainedPoints, setGainedPoints] = useState(0);
  const [levelUp, setLevelUp] = useState(false);
  const [qrFlipped, setQrFlipped] = useState(false);
  const [showAllActivities, setShowAllActivities] = useState(false);
  const previousSnapshot = useRef({ points: currentUser.points, role: currentRole });
  const previousLevelSnapshot = useRef({ role: currentRole, level: currentLevel });

  useEffect(() => {
    const previous = previousSnapshot.current;
    previousSnapshot.current = { points: currentUser.points, role: currentRole };

    // Only celebrate a real top-up, not a role switch.
    if (previous.role === currentRole && currentUser.points > previous.points) {
      setGainedPoints(currentUser.points - previous.points);
      setCelebrating(true);
      // Partikel terakhir selesai ~2055ms (1600ms + delay), jangan dipotong.
      const timeout = window.setTimeout(() => setCelebrating(false), 2200);
      return () => window.clearTimeout(timeout);
    }
  }, [currentUser.points, currentRole]);

  useEffect(() => {
    const previous = previousLevelSnapshot.current;
    previousLevelSnapshot.current = { role: currentRole, level: currentLevel };

    // Show the banner only when the same user actually reaches a new level.
    if (previous.role === currentRole && currentLevel > previous.level) {
      setLevelUp(true);
      const timeout = window.setTimeout(() => setLevelUp(false), 2400);
      return () => window.clearTimeout(timeout);
    }
  }, [currentLevel, currentRole]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const rupiahEquivalent = (currentUser.points * 10).toLocaleString('id-ID');

  const getRoleBadgeColor = () => {
    switch (currentRole) {
      case 'petugas':
        return 'warning';
      case 'admin':
        return 'dark';
      default:
        return 'success';
    }
  };

  const getRoleLabel = () => {
    switch (currentRole) {
      case 'petugas':
        return 'Petugas Karang Taruna';
      case 'admin':
        return 'Pengurus RW (Admin)';
      default:
        return `Warga RT ${currentUser.rt}`;
    }
  };

  return (
    <IonPage>
      <LevelUpOverlay visible={levelUp} level={levelInfo.current.level} levelName={levelInfo.current.name} />
      <FlyingPoints amount={gainedPoints} visible={celebrating} />

      <IonHeader className="ion-no-border">
        <IonToolbar style={{ '--background': '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '4px 12px' } as React.CSSProperties}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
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
                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '600', textTransform: 'uppercase' }}>
                  Bottle Hunter RW 05
                </div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1E293B' }}>
                  {currentUser.name}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <NotificationCenter />
              <IonBadge color={getRoleBadgeColor()} style={{ padding: '6px 10px', fontSize: '12px', borderRadius: '8px' }}>
                {getRoleLabel()}
              </IonBadge>
              <IonButton
                fill="clear"
                size="small"
                color="medium"
                onClick={handleLogout}
                style={{ fontSize: '13px', fontWeight: '600' }}
              >
                <IonIcon slot="icon-only" icon={logOutOutline} />
              </IonButton>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        <IonGrid style={{ maxWidth: '640px', margin: '0 auto', padding: '12px 10px 40px' }}>
          
          {/* Petugas / Admin Banner Quick Info */}
          {currentRole !== 'warga' && (
            <div
              style={{
                background: currentRole === 'petugas' ? '#FFFBEB' : '#F1F5F9',
                border: currentRole === 'petugas' ? '1px solid #FCD34D' : '1px solid #CBD5E1',
                borderRadius: '14px',
                padding: '12px 16px',
                margin: '4px 6px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                  {currentRole === 'petugas' ? 'Mode Petugas / Karang Taruna Aktif' : 'Mode Administrator RW Aktif'}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>
                  {currentRole === 'petugas'
                    ? 'Anda dapat menimbang botol & menerima jemputan warga di tab Setor.'
                    : 'Anda dapat memantau perputaran kas & hasil penjualan di tab Transparansi.'}
                </div>
              </div>
              <IonButton
                size="small"
                color={currentRole === 'petugas' ? 'warning' : 'dark'}
                onClick={() => navigate(currentRole === 'petugas' ? '/setor' : '/ledger')}
                style={{ fontSize: '12px', fontWeight: 'bold' }}
              >
                Buka
              </IonButton>
            </div>
          )}

          {/* Hero Point Balance Card */}
          <IonCard
            className="bh-hero-card"
            style={{
              background: 'linear-gradient(135deg, #15803D 0%, #16A34A 60%, #22C55E 100%)',
              color: '#FFFFFF',
              borderRadius: '20px',
              padding: '8px 4px',
              boxShadow: '0 8px 24px rgba(22, 163, 74, 0.25)',
              margin: '0 4px 16px',
            }}
          >
            <span className="bh-hero-glow" aria-hidden="true" />
            <span className="bh-hero-shine" aria-hidden="true" />
            <IonCardContent style={{ padding: '18px 16px' }}>
              {celebrating && (
                <div className="bh-points-burst" aria-hidden="true">
                  {BURST_PARTICLES.map((particle, index) => (
                    <span
                      key={index}
                      style={
                        {
                          '--i': index,
                          '--x': `${(index - 3.5) * 34}px`,
                          '--r': `${(index - 3.5) * 45}deg`,
                        } as React.CSSProperties
                      }
                    >
                      {particle}
                    </span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.9 }}>
                    <span className="bh-hero-wallet-wrap" aria-hidden="true">
                      <IonIcon className="bh-hero-wallet" icon={walletOutline} style={{ fontSize: '18px' }} />
                      <span className="bh-hero-coin is-one">✨</span>
                      <span className="bh-hero-coin is-two">💫</span>
                      <span className="bh-hero-coin is-three">✨</span>
                    </span>
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>Tabungan Poin Daur Ulang</span>
                  </div>
                  <div
                    className={`bh-points-value ${celebrating ? 'is-celebrating' : ''}`}
                    style={{
                      fontSize: '36px',
                      fontWeight: '800',
                      letterSpacing: '-0.5px',
                      margin: '8px 0 4px',
                      color: '#FFFFFF',
                      lineHeight: 1.1,
                    }}
                  >
                    {animatedPoints.toLocaleString('id-ID')}
                    <span style={{ fontSize: '20px', fontWeight: '600', marginLeft: '6px' }}>Poin</span>
                  </div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      background: 'rgba(255, 255, 255, 0.2)',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: '600',
                    }}
                  >
                    Setara ± Rp{rupiahEquivalent} di Warung & Sembako
                  </div>
                </div>

                <div
                  style={{
                    background: '#FEF3C7',
                    color: '#92400E',
                    borderRadius: '12px',
                    padding: '8px 12px',
                    textAlign: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }}>Nilai Tukar</div>
                  <div style={{ fontSize: '14px', fontWeight: '800' }}>10 Poin = Rp100</div>
                </div>
              </div>

              <div
                style={{
                  marginTop: '16px',
                  paddingTop: '12px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                }}
              >
                <span>Alamat: {currentUser.address}</span>
                <span style={{ fontWeight: '700' }}>RW 05 Mandiri</span>
              </div>
            </IonCardContent>
          </IonCard>

          {/* Warga level based on total points */}
          <WargaLevelCard points={currentUser.points} />

          {/* Daily deposit streak and achievement badges */}
          <StreakCard activities={activities} />
          <BadgeShelf points={currentUser.points} activities={activities} />

          {/* Monthly point-flow chart and financial notes */}
          <MonthlyFinance activities={activities} history={MONTHLY_FINANCE_HISTORY} />

          {/* Gamified progress towards the next redeemable reward */}
          <RewardProgress points={currentUser.points} items={sembakoItems} />

          {/* Personal QR Code Wallet Card with 3D flip */}
          <div className="bh-flip-scene">
            <div
              className={`bh-flip-card ${qrFlipped ? 'is-flipped' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={qrFlipped ? 'Tampilkan QR code' : 'Tampilkan identitas warga'}
              onClick={() => setQrFlipped((flipped) => !flipped)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setQrFlipped((flipped) => !flipped);
                }
              }}
            >
              <div className="bh-flip-face bh-flip-front">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
                  <IonIcon icon={qrCodeOutline} style={{ fontSize: '22px', color: '#16A34A' }} />
                  <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                    Kartu QR Warga Saya
                  </h2>
                </div>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 16px 0', fontWeight: '500' }}>
                  Tunjukkan QR ini ke petugas saat setor botol di rumah atau drop-point
                </p>

                <QrScanFrame>
                  <QRCodeSVG
                    value={`https://bottlehunter.rw05.id/user/${currentUser.qrCodeId}`}
                    size={180}
                    level="H"
                    includeMargin={false}
                  />
                </QrScanFrame>

                <div
                  style={{
                    marginTop: '12px',
                    fontSize: '14px',
                    fontWeight: '700',
                    letterSpacing: '1px',
                    color: '#1E293B',
                    background: '#F1F5F9',
                    display: 'inline-block',
                    padding: '4px 14px',
                    borderRadius: '8px',
                  }}
                >
                  ID: {currentUser.qrCodeId}
                </div>

                <div style={{ marginTop: '12px' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: '#DCFCE7',
                      color: '#15803D',
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: '700',
                    }}
                  >
                    <IonIcon icon={sparklesOutline} />
                    Bonus Botol Pipih & Bersih +20% Poin!
                  </span>
                </div>
                <div className="bh-flip-hint">🔄 Ketuk untuk lihat identitas</div>
              </div>

              <div className="bh-flip-face bh-flip-back">
                <div className="bh-flip-back-top">
                  <span className="bh-flip-avatar">🙋‍♀️</span>
                  <div>
                    <div className="bh-flip-back-title">Identitas Warga</div>
                    <div className="bh-flip-back-sub">RW 05 · Bank Sampah Hijau</div>
                  </div>
                </div>
                <div className="bh-flip-back-name">{currentUser.name}</div>
                <div className="bh-flip-back-id">{currentUser.qrCodeId}</div>
                <div className="bh-flip-back-rows">
                  <div>
                    <span>Alamat</span>
                    <strong>{currentUser.address}</strong>
                  </div>
                  <div>
                    <span>RT / RW</span>
                    <strong>{currentUser.rt} / {currentUser.rw}</strong>
                  </div>
                  <div>
                    <span>Level</span>
                    <strong>{levelInfo.current.name}</strong>
                  </div>
                  <div>
                    <span>Saldo poin</span>
                    <strong>{animatedPoints.toLocaleString('id-ID')} poin</strong>
                  </div>
                </div>
                <div className="bh-flip-back-note">
                  Tunukkan identitas ini jika QR tidak terbaca. Petugas akan memverifikasi secara manual.
                </div>
                <div className="bh-flip-hint">🔄 Ketuk untuk lihat QR</div>
              </div>
            </div>
          </div>

          {/* Daily quests and neighborhood leaderboard */}
          <DailyQuests activities={activities} />
          <Leaderboard
            name={currentUser.name}
            rt={currentUser.rt}
            points={currentUser.points}
            currentUserId={currentUser.id}
            residents={RW_LEADERBOARD}
          />

          {/* Quick Action Navigation Grid (Gaptek Friendly) */}
          <div style={{ margin: '0 4px 20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#1E293B', marginBottom: '10px' }}>
              Layanan Utama Bank Sampah
            </h3>
            <IonGrid className="ion-no-padding">
              <IonRow>
                <IonCol size="4">
                  <button
                    type="button"
                    onClick={() => navigate('/redeem?tab=sembako')}
                    style={{
                      width: '100%',
                      fontFamily: 'inherit',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '14px',
                      padding: '14px 8px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '12px',
                        background: '#FEF3C7',
                        color: '#D97706',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 8px',
                        fontSize: '22px',
                      }}
                    >
                      <IonIcon icon={cubeOutline} />
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#1E293B', lineHeight: '1.2' }}>
                      Tukar Sembako
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Beras & Minyak</div>
                  </button>
                </IonCol>

                <IonCol size="4">
                  <button
                    type="button"
                    onClick={() => navigate('/setor')}
                    style={{
                      width: '100%',
                      fontFamily: 'inherit',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '14px',
                      padding: '14px 8px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '12px',
                        background: '#DCFCE7',
                        color: '#16A34A',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 8px',
                        fontSize: '22px',
                      }}
                    >
                      <IonIcon icon={bicycleOutline} />
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#1E293B', lineHeight: '1.2' }}>
                      Jemput Botol
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>1 Karung Diambil</div>
                  </button>
                </IonCol>

                <IonCol size="4">
                  <button
                    type="button"
                    onClick={() => navigate('/redeem?tab=sedekah')}
                    style={{
                      width: '100%',
                      fontFamily: 'inherit',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '14px',
                      padding: '14px 8px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '12px',
                        background: '#FEE2E2',
                        color: '#DC2626',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 8px',
                        fontSize: '22px',
                      }}
                    >
                      <IonIcon icon={heartOutline} />
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#1E293B', lineHeight: '1.2' }}>
                      Sedekah Poin
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>Bantu Lansia RW</div>
                  </button>
                </IonCol>
              </IonRow>
            </IonGrid>
          </div>

          {/* Recent Activity List */}
          <div style={{ margin: '0 4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                Riwayat Aktivitas Terakhir
              </h3>
              <button
                type="button"
                className="bh-activity-link"
                onClick={() => navigate('/riwayat')}
              >
                {activities.length} Transaksi · Buka riwayat ›
              </button>
            </div>

            <IonCard
              style={{
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                boxShadow: '0 2px 10px rgba(30, 41, 59, 0.04)',
                margin: 0,
              }}
            >
              <IonList lines="full" style={{ padding: 0 }}>
                {(showAllActivities ? activities : activities.slice(0, 5)).map((act, index) => {
                  const isPositive = act.points > 0;
                  return (
                    <IonItem
                      key={act.id}
                      className={`bh-activity-row ${celebrating && index === 0 ? 'is-fresh' : ''}`}
                      style={
                        {
                          '--padding-start': '14px',
                          '--padding-end': '14px',
                          '--min-height': '68px',
                          animationDelay: `${index * 0.08}s`,
                        } as React.CSSProperties
                      }
                    >
                      <div
                        slot="start"
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '10px',
                          background:
                            act.type === 'deposit'
                              ? '#DCFCE7'
                              : act.type === 'donation'
                              ? '#FEE2E2'
                              : '#FEF3C7',
                          color:
                            act.type === 'deposit'
                              ? '#16A34A'
                              : act.type === 'donation'
                              ? '#DC2626'
                              : '#D97706',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                        }}
                      >
                        <IonIcon
                          icon={
                            act.type === 'deposit'
                              ? sparklesOutline
                              : act.type === 'donation'
                              ? heartOutline
                              : swapHorizontalOutline
                          }
                        />
                      </div>
                      <IonLabel style={{ margin: '10px 0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '15px', fontWeight: '700', color: '#1E293B' }}>
                            {act.title}
                          </span>
                          {celebrating && index === 0 && <span className="bh-activity-new">BARU</span>}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                          {act.description}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                          {act.date}
                        </div>
                      </IonLabel>

                      <div slot="end" style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            fontSize: '16px',
                            fontWeight: '800',
                            color: isPositive ? '#16A34A' : '#EF4444',
                          }}
                        >
                          {isPositive ? `+${act.points}` : act.points}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '600' }}>
                          Poin
                        </div>
                        {act.bonusApplied && (
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: '700',
                              color: '#15803D',
                              background: '#DCFCE7',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              display: 'inline-block',
                              marginTop: '2px',
                            }}
                          >
                            +20% Bersih
                          </span>
                        )}
                      </div>
                    </IonItem>
                  );
                })}
              </IonList>
              {activities.length > 5 && (
                <button
                  type="button"
                  className="bh-activity-more"
                  onClick={() => setShowAllActivities((visible) => !visible)}
                >
                  {showAllActivities
                    ? 'Tampilkan lebih sedikit'
                    : `Lihat semua ${activities.length} aktivitas`}
                </button>
              )}
            </IonCard>
          </div>

          {/* Bottom Prompt */}
          <div style={{ textAlign: 'center', marginTop: '24px', padding: '0 10px' }}>
            <IonText color="medium">
              <p style={{ fontSize: '13px' }}>
                Butuh bantuan pemilahan botol? Hubungi Karang Taruna RW 05 di Pos Ronda RT terdekat.
              </p>
            </IonText>
          </div>

        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Home;
