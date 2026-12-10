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
  IonInput,
  IonModal,
  IonPage,
  IonProgressBar,
  IonRow,
  IonSegment,
  IonSegmentButton,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  cardOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  cubeOutline,
  giftOutline,
  heartOutline,
  informationCircleOutline,
  peopleOutline,
  podiumOutline,
  receiptOutline,
  sparklesOutline,
  storefrontOutline,
  timeOutline,
  walletOutline,
} from 'ionicons/icons';
import { QRCodeSVG } from 'qrcode.react';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SembakoItem } from '../types';
import { MIN_DONATION_POINTS } from '../utils/poolLedger';

const Redeem: React.FC = () => {
  const {
    currentUser,
    sembakoItems,
    warungVouchers,
    communityPool,
    redeemItem,
    donatePoints,
    activeVoucher,
    setActiveVoucher,
    poolProgress,
    poolStatusLabel,
    poolDaysLeft,
    donorRanking,
    rtContribution,
  } = useApp();

  const [activeSegment, setActiveSegment] = useState<'sembako' | 'warung' | 'sedekah'>('sembako');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState('success');
  const [customAmount, setCustomAmount] = useState('');

  const handleRedeem = (item: SembakoItem) => {
    const res = redeemItem(item);
    if (!res.success) {
      setToastMessage(res.message);
      setToastColor('warning');
      setShowToast(true);
    } else {
      setToastMessage(`Berhasil menukar ${item.name}!`);
      setToastColor('success');
      setShowToast(true);
    }
  };

  const handleDonate = (amount: number) => {
    const res = donatePoints(amount);
    if (!res.success) {
      setToastMessage(res.message);
      setToastColor('warning');
      setShowToast(true);
    } else {
      setToastMessage(res.message);
      setToastColor('success');
      setShowToast(true);
    }
  };

  const handleCustomDonate = () => {
    const amount = Number(customAmount.replace(/[^0-9]/g, ''));
    if (!amount) {
      setToastMessage(`Masukkan jumlah poin (minimal ${MIN_DONATION_POINTS} poin).`);
      setToastColor('warning');
      setShowToast(true);
      return;
    }
    const res = donatePoints(amount);
    setToastMessage(res.message);
    setToastColor(res.success ? 'success' : 'warning');
    setShowToast(true);
    if (res.success) setCustomAmount('');
  };

  const poolPercent = poolProgress.percent;
  const poolOpen = poolStatusLabel === 'Aktif';
  const statusColor =
    poolStatusLabel === 'Aktif'
      ? { bg: '#DCFCE7', text: '#15803D', border: '#86EFAC' }
      : poolStatusLabel === 'Target Tercapai'
        ? { bg: '#DBEAFE', text: '#1D4ED8', border: '#93C5FD' }
        : { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar style={{ '--background': '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '4px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#FEF3C7',
                  color: '#D97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                }}
              >
                <IonIcon icon={giftOutline} />
              </div>
              <div>
                <h1 style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                  Tukar Sembako & Belanja
                </h1>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  Pilih kebutuhan dapur atau voucher warung tetangga
                </p>
              </div>
            </div>

            {/* Quick Points Pill */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#DCFCE7',
                padding: '6px 12px',
                borderRadius: '10px',
                border: '1px solid #86EFAC',
              }}
            >
              <IonIcon icon={walletOutline} style={{ color: '#15803D', fontSize: '16px' }} />
              <span style={{ fontSize: '14px', fontWeight: '800', color: '#15803D' }}>
                {currentUser.points.toLocaleString('id-ID')} Poin
              </span>
            </div>
          </div>
        </IonToolbar>

        {/* 3 Clear Segment Tabs */}
        <div style={{ background: '#FFFFFF', padding: '4px 12px 10px', borderBottom: '1px solid #E2E8F0' }}>
          <IonSegment
            value={activeSegment}
            onIonChange={(e) => setActiveSegment(e.detail.value as 'sembako' | 'warung' | 'sedekah')}
            style={{
              '--background': '#F1F5F9',
              borderRadius: '12px',
              padding: '2px',
            }}
          >
            <IonSegmentButton value="sembako" style={{ '--color-checked': '#16A34A', fontWeight: '700' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                <IonIcon icon={cubeOutline} />
                <span>Paket Sembako</span>
              </div>
            </IonSegmentButton>

            <IonSegmentButton value="warung" style={{ '--color-checked': '#16A34A', fontWeight: '700' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                <IonIcon icon={storefrontOutline} />
                <span>Voucher Warung</span>
              </div>
            </IonSegmentButton>

            <IonSegmentButton value="sedekah" style={{ '--color-checked': '#DC2626', fontWeight: '700' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                <IonIcon icon={heartOutline} />
                <span>Sedekah Poin</span>
              </div>
            </IonSegmentButton>
          </IonSegment>
        </div>
      </IonHeader>

      <IonContent fullscreen style={{ '--background': '#F8FAFC' }}>
        <IonGrid style={{ maxWidth: '640px', margin: '0 auto', padding: '12px 10px 40px' }}>
          {/* TAB 1: PAKET SEMBAKO RW */}
          {activeSegment === 'sembako' && (
            <div>
              <div
                style={{
                  background: '#EFF6FF',
                  border: '1px solid #BFDBFE',
                  borderRadius: '12px',
                  padding: '10px 14px',
                  margin: '0 4px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  color: '#1E40AF',
                }}
              >
                <IonIcon icon={informationCircleOutline} style={{ fontSize: '20px', flexShrink: 0 }} />
                <span>
                  Barang sembako dapat langsung diambil di <strong>Balai RW 05</strong> setiap hari Sabtu & Minggu pukul
                  09:00 - 15:00 WIB.
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {sembakoItems.map((item) => {
                  const canAfford = currentUser.points >= item.pointsCost;
                  return (
                    <IonCard
                      key={item.id}
                      style={{
                        margin: 0,
                        borderRadius: '16px',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 2px 10px rgba(30, 41, 59, 0.04)',
                      }}
                    >
                      <IonCardContent style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ display: 'flex', gap: '12px' }}>
                            <div
                              style={{
                                width: '50px',
                                height: '50px',
                                borderRadius: '14px',
                                background: '#FEF3C7',
                                color: '#D97706',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '26px',
                                flexShrink: 0,
                              }}
                            >
                              🌾
                            </div>
                            <div>
                              <div style={{ fontSize: '16px', fontWeight: '800', color: '#1E293B' }}>{item.name}</div>
                              <div style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>
                                {item.description}
                              </div>
                              <div style={{ fontSize: '12px', color: '#475569', marginTop: '4px', fontWeight: '600' }}>
                                Kemasan: {item.unit} • Tersisa:{' '}
                                <span style={{ color: '#16A34A' }}>{item.stock} paket</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div
                          style={{
                            marginTop: '14px',
                            paddingTop: '12px',
                            borderTop: '1px solid #F1F5F9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '12px', color: '#64748B' }}>Biaya Tukar:</div>
                            <div style={{ fontSize: '20px', fontWeight: '800', color: '#16A34A' }}>
                              {item.pointsCost.toLocaleString('id-ID')}{' '}
                              <span style={{ fontSize: '13px', fontWeight: '600' }}>Poin</span>
                            </div>
                          </div>

                          <IonButton
                            color={canAfford ? 'primary' : 'medium'}
                            disabled={!canAfford || item.stock <= 0}
                            onClick={() => handleRedeem(item)}
                            style={{
                              minHeight: '44px',
                              fontWeight: '700',
                              fontSize: '14px',
                              '--border-radius': '10px',
                            }}
                          >
                            <IonIcon slot="start" icon={giftOutline} />
                            {canAfford ? 'Tukar Sekarang' : 'Poin Kurang'}
                          </IonButton>
                        </div>
                      </IonCardContent>
                    </IonCard>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: VOUCHER WARUNG RT */}
          {activeSegment === 'warung' && (
            <div>
              <div
                style={{
                  background: '#FEF3C7',
                  border: '1px solid #FDE68A',
                  borderRadius: '12px',
                  padding: '10px 14px',
                  margin: '0 4px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13px',
                  color: '#92400E',
                }}
              >
                <IonIcon icon={storefrontOutline} style={{ fontSize: '20px', flexShrink: 0 }} />
                <span>
                  Voucher belanja berlaku seperti uang tunai di seluruh <strong>Warung Tetangga Mitra RW 05</strong>{' '}
                  untuk perputaran ekonomi warga lokal.
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {warungVouchers.map((vouch) => {
                  const canAfford = currentUser.points >= vouch.pointsCost;
                  return (
                    <IonCard
                      key={vouch.id}
                      style={{
                        margin: 0,
                        borderRadius: '16px',
                        border: '1px solid #E2E8F0',
                        boxShadow: '0 2px 10px rgba(30, 41, 59, 0.04)',
                      }}
                    >
                      <IonCardContent style={{ padding: '16px' }}>
                        <div style={{ display: 'flex', gap: '12px' }}>
                          <div
                            style={{
                              width: '50px',
                              height: '50px',
                              borderRadius: '14px',
                              background: '#DCFCE7',
                              color: '#16A34A',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '26px',
                              flexShrink: 0,
                            }}
                          >
                            🏪
                          </div>
                          <div>
                            <div style={{ fontSize: '16px', fontWeight: '800', color: '#1E293B' }}>{vouch.name}</div>
                            <div style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>
                              {vouch.description}
                            </div>
                            <div style={{ fontSize: '12px', color: '#15803D', marginTop: '4px', fontWeight: '700' }}>
                              Mitra: {vouch.vendorName}
                            </div>
                          </div>
                        </div>

                        <div
                          style={{
                            marginTop: '14px',
                            paddingTop: '12px',
                            borderTop: '1px solid #F1F5F9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: '12px', color: '#64748B' }}>Biaya Tukar:</div>
                            <div style={{ fontSize: '20px', fontWeight: '800', color: '#D97706' }}>
                              {vouch.pointsCost.toLocaleString('id-ID')}{' '}
                              <span style={{ fontSize: '13px', fontWeight: '600' }}>Poin</span>
                            </div>
                          </div>

                          <IonButton
                            color={canAfford ? 'warning' : 'medium'}
                            disabled={!canAfford || vouch.stock <= 0}
                            onClick={() => handleRedeem(vouch)}
                            style={{
                              minHeight: '44px',
                              fontWeight: '700',
                              fontSize: '14px',
                              '--border-radius': '10px',
                            }}
                          >
                            <IonIcon slot="start" icon={cardOutline} />
                            {canAfford ? 'Ambil Voucher' : 'Poin Kurang'}
                          </IonButton>
                        </div>
                      </IonCardContent>
                    </IonCard>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: SEDEKAH POIN RW (COMMUNITY POOL) */}
          {activeSegment === 'sedekah' && (
            <div>
              <IonCard
                style={{
                  borderRadius: '20px',
                  border: '2px solid #FECACA',
                  background: '#FFFFFF',
                  margin: '0 4px 18px',
                  boxShadow: '0 6px 18px rgba(220, 38, 38, 0.08)',
                }}
              >
                <IonCardContent style={{ padding: '18px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '12px',
                        background: '#FEE2E2',
                        color: '#DC2626',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '22px',
                      }}
                    >
                      <IonIcon icon={heartOutline} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <h2 style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                        {communityPool.title}
                      </h2>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>
                        Solidaritas Warga RW 05 · Periode {communityPool.period}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '800',
                        padding: '4px 8px',
                        borderRadius: '999px',
                        background: statusColor.bg,
                        color: statusColor.text,
                        border: `1px solid ${statusColor.border}`,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {poolStatusLabel}
                    </span>
                  </div>

                  <p style={{ fontSize: '13px', color: '#475569', lineHeight: '1.5', margin: '8px 0 14px' }}>
                    {communityPool.description}
                  </p>

                  {/* Progress Bar & Metric */}
                  <div
                    style={{
                      background: '#F8FAFC',
                      padding: '14px',
                      borderRadius: '14px',
                      border: '1px solid #E2E8F0',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '13px',
                        marginBottom: '6px',
                      }}
                    >
                      <span style={{ color: '#64748B', fontWeight: '600' }}>Terkumpul:</span>
                      <span style={{ fontWeight: '800', color: '#DC2626' }}>
                        {poolProgress.collectedPoints.toLocaleString('id-ID')} /{' '}
                        {poolProgress.targetPoints.toLocaleString('id-ID')} Poin ({poolPercent}%)
                      </span>
                    </div>

                    <IonProgressBar
                      value={poolProgress.percent / 100}
                      color="danger"
                      style={{ height: '10px', borderRadius: '5px' }}
                    />

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        color: '#64748B',
                        marginTop: '8px',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <IonIcon icon={peopleOutline} />
                        {communityPool.donorCount} Warga Sudah Sedekah
                      </span>
                      <span>
                        Paket: {poolProgress.packagesFunded} / {poolProgress.packageTarget}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        color: '#64748B',
                        marginTop: '6px',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <IonIcon icon={timeOutline} />
                        {poolOpen ? `Sisa ${poolDaysLeft} hari` : 'Penggalangan ditutup'}
                      </span>
                      <span>Sisa {poolProgress.remainingPoints.toLocaleString('id-ID')} Poin</span>
                    </div>
                  </div>

                  {poolProgress.isAchieved && (
                    <div
                      style={{
                        marginTop: '12px',
                        background: '#EFF6FF',
                        border: '1px solid #BFDBFE',
                        borderRadius: '12px',
                        padding: '10px 12px',
                        fontSize: '12px',
                        color: '#1E40AF',
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                      }}
                    >
                      <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '18px' }} />
                      <span>
                        Target tercapai! {poolProgress.packageTarget} paket sembako siap disalurkan bulan ini.
                      </span>
                    </div>
                  )}

                  {/* Donate Quick Buttons */}
                  <div style={{ marginTop: '16px' }}>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', marginBottom: '8px' }}>
                      Pilih Jumlah Poin Sedekah:
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                      <IonButton
                        fill="outline"
                        color="danger"
                        onClick={() => handleDonate(100)}
                        disabled={!poolOpen || currentUser.points < 100}
                        style={{ '--border-radius': '10px', minHeight: '44px', fontWeight: '700' }}
                      >
                        100 Poin
                      </IonButton>
                      <IonButton
                        fill="outline"
                        color="danger"
                        onClick={() => handleDonate(500)}
                        disabled={!poolOpen || currentUser.points < 500}
                        style={{ '--border-radius': '10px', minHeight: '44px', fontWeight: '700' }}
                      >
                        500 Poin
                      </IonButton>
                      <IonButton
                        color="danger"
                        onClick={() => handleDonate(1000)}
                        disabled={!poolOpen || currentUser.points < 1000}
                        style={{ '--border-radius': '10px', minHeight: '44px', fontWeight: '700' }}
                      >
                        1.000 Poin
                      </IonButton>
                    </div>

                    {/* Nominal bebas */}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                      <IonInput
                        type="number"
                        inputMode="numeric"
                        min={MIN_DONATION_POINTS}
                        placeholder={`Jumlah lain (min. ${MIN_DONATION_POINTS})`}
                        value={customAmount}
                        onIonInput={(e) => setCustomAmount(String(e.detail.value ?? ''))}
                        style={
                          {
                            '--background': '#F8FAFC',
                            '--border-radius': '10px',
                            '--padding-start': '12px',
                            border: '1px solid #E2E8F0',
                            borderRadius: '10px',
                            minHeight: '44px',
                          } as React.CSSProperties
                        }
                      />
                      <IonButton
                        color="danger"
                        disabled={!poolOpen}
                        onClick={handleCustomDonate}
                        style={{ '--border-radius': '10px', minHeight: '44px', fontWeight: '700' }}
                      >
                        Sedekah
                      </IonButton>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#64748B' }}>
                        Saldo Poin Anda saat ini: <strong>{currentUser.points.toLocaleString('id-ID')} Poin</strong>
                      </span>
                    </div>
                  </div>

                  {/* Peringkat donatur */}
                  <div style={{ marginTop: '18px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '14px',
                        fontWeight: '700',
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      <IonIcon icon={podiumOutline} style={{ color: '#D97706' }} />
                      Donatur Teratas
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {donorRanking.slice(0, 5).map((donor, index) => (
                        <div
                          key={donor.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            background: '#F8FAFC',
                            borderRadius: '10px',
                            padding: '8px 10px',
                            fontSize: '12px',
                          }}
                        >
                          <span
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              color: '#1E293B',
                              fontWeight: '600',
                            }}
                          >
                            <span
                              style={{
                                width: '20px',
                                height: '20px',
                                borderRadius: '50%',
                                background: index === 0 ? '#FEF3C7' : '#E2E8F0',
                                color: index === 0 ? '#B45309' : '#475569',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '800',
                                fontSize: '11px',
                              }}
                            >
                              {index + 1}
                            </span>
                            {donor.name} <span style={{ color: '#94A3B8' }}>RT {donor.rt}</span>
                          </span>
                          <span style={{ color: '#DC2626', fontWeight: '800' }}>
                            {donor.totalPoints.toLocaleString('id-ID')} poin
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Kontribusi per RT */}
                  <div style={{ marginTop: '16px' }}>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: '700',
                        color: '#1E293B',
                        marginBottom: '8px',
                      }}
                    >
                      Kontribusi per RT
                    </div>
                    {rtContribution.map((rt) => (
                      <div key={rt.rt} style={{ marginBottom: '8px' }}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: '12px',
                            color: '#475569',
                            marginBottom: '3px',
                          }}
                        >
                          <span>
                            RT {rt.rt} · {rt.donorCount} donatur
                          </span>
                          <span style={{ fontWeight: '700' }}>
                            {rt.totalPoints.toLocaleString('id-ID')} poin ({rt.sharePercent}%)
                          </span>
                        </div>
                        <IonProgressBar
                          value={rt.sharePercent / 100}
                          color="warning"
                          style={{ height: '6px', borderRadius: '3px' }}
                        />
                      </div>
                    ))}
                  </div>
                </IonCardContent>
              </IonCard>
            </div>
          )}
        </IonGrid>

        {/* MODAL PICKUP / VOUCHER CODE */}
        <IonModal
          isOpen={activeVoucher !== null}
          onDidDismiss={() => setActiveVoucher(null)}
          style={{ '--border-radius': '20px' }}
        >
          <div style={{ padding: '24px 20px', textAlign: 'center', background: '#FFFFFF', minHeight: '100%' }}>
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: '#DCFCE7',
                color: '#16A34A',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                marginBottom: '12px',
              }}
            >
              <IonIcon icon={checkmarkCircleOutline} />
            </div>

            <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1E293B', margin: '0 0 6px 0' }}>
              Voucher Berhasil Dibuat!
            </h2>
            <p style={{ fontSize: '14px', color: '#64748B', margin: '0 0 20px 0' }}>
              Tunjukkan kode ini ke petugas Balai RW atau kasir warung mitra saat pengambilan barang
            </p>

            {activeVoucher && (
              <div
                style={{
                  background: '#F8FAFC',
                  borderRadius: '16px',
                  border: '2px dashed #CBD5E1',
                  padding: '20px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ fontSize: '13px', color: '#64748B', fontWeight: '600' }}>Item yang Ditukar:</div>
                <div style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B', margin: '4px 0 14px' }}>
                  {activeVoucher.item.name}
                </div>

                <div
                  style={{
                    display: 'inline-block',
                    padding: '12px',
                    background: '#FFFFFF',
                    borderRadius: '12px',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                    border: '1px solid #E2E8F0',
                  }}
                >
                  <QRCodeSVG
                    value={`https://bottlehunter.rw05.id/voucher/${activeVoucher.code}`}
                    size={150}
                    level="H"
                  />
                </div>

                <div
                  style={{
                    marginTop: '14px',
                    fontSize: '22px',
                    fontWeight: '900',
                    letterSpacing: '2px',
                    color: '#16A34A',
                    fontFamily: 'monospace',
                  }}
                >
                  {activeVoucher.code}
                </div>

                <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '6px' }}>
                  Diterbitkan pada: {activeVoucher.date}
                </div>
              </div>
            )}

            <IonButton
              expand="block"
              color="primary"
              onClick={() => setActiveVoucher(null)}
              style={{ minHeight: '50px', fontSize: '16px', fontWeight: '700' }}
            >
              Simpan & Tutup
            </IonButton>
          </div>
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={3000}
          position="bottom"
          color={toastColor}
        />
      </IonContent>
    </IonPage>
  );
};

export default Redeem;
