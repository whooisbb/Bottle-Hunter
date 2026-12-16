import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonPage,
  IonProgressBar,
  IonRadio,
  IonRadioGroup,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonToast,
  IonToggle,
  IonToolbar,
} from '@ionic/react';
import {
  bicycleOutline,
  calendarOutline,
  cameraOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  cubeOutline,
  flashlightOutline,
  locationOutline,
  personCircleOutline,
  qrCodeOutline,
  refreshOutline,
  scaleOutline,
  shieldCheckmarkOutline,
  sparklesOutline,
  walletOutline,
} from 'ionicons/icons';
import React, { useState } from 'react';
import { QrScannerModal } from '../components/QrScannerModal';
import { useApp } from '../context/AppContext';
import { BOTTLE_CATEGORIES } from '../data/mockData';
import { UserProfile } from '../types';

const Setor: React.FC = () => {
  const {
    currentUser,
    currentRole,
    users,
    pickupRequests,
    huntingSpots,
    addPickupRequest,
    completePickupRequest,
    recordDeposit,
    availableMonths,
    getUserByQr,
    getUserById,
  } = useApp();

  const userRw = currentUser.rwNumber || 'RW 05';
  const rwHuntingSpots = huntingSpots.filter((spot) => spot.rwNumber === userRw);

  // Warga Form State
  const [sackSize, setSackSize] = useState<'1 Karung Kecil' | '1 Karung Besar'>('1 Karung Besar');
  const [pickupNote, setPickupNote] = useState('');

  // Month filter for pickups & history
  const [filterMonth, setFilterMonth] = useState<string>('ALL');

  // Petugas Live Scanner & Form State
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [verifiedResident, setVerifiedResident] = useState<UserProfile | null>(() => {
    // Default to Ibu Siti for instant testing
    return users.warga || Object.values(users).find((u) => u.role === 'warga') || null;
  });

  const [selectedCategory, setSelectedCategory] = useState<string>(BOTTLE_CATEGORIES[0].id);
  const [weightKg, setWeightKg] = useState<string>('2.5');
  const [isCleanAndFlattened, setIsCleanAndFlattened] = useState<boolean>(true);

  // Success Confirmation Modal
  const [lastDepositSuccess, setLastDepositSuccess] = useState<{
    residentName: string;
    pointsEarned: number;
    weight: number;
    categoryName: string;
  } | null>(null);

  // Toast State
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState('success');

  // Submit Warga Pickup Request
  const handleWargaPickupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPickupRequest(sackSize, pickupNote);
    setPickupNote('');
    setToastMessage('Permintaan jemput berhasil dibuat! Petugas akan segera meluncur.');
    setToastColor('success');
    setShowToast(true);
  };

  // Handle scanned QR Code from QrScannerModal
  const handleScanSuccess = (scannedCode: string) => {
    const resident = getUserByQr(scannedCode) || getUserById(scannedCode);
    if (resident) {
      setVerifiedResident(resident);
      setToastMessage(`Berhasil scan QR: ${resident.name} (${resident.rtNumber || 'RT ' + resident.rt})`);
      setToastColor('success');
      setShowToast(true);
    } else {
      setToastMessage(`Kode QR "${scannedCode}" tidak ditemukan di database warga.`);
      setToastColor('warning');
      setShowToast(true);
    }
  };

  // Submit Petugas Deposit
  const handlePetugasDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const weight = parseFloat(weightKg);
    if (isNaN(weight) || weight <= 0) {
      setToastMessage('Mohon masukkan berat timbangan yang valid (Kg)');
      setToastColor('warning');
      setShowToast(true);
      return;
    }

    if (!verifiedResident) {
      setToastMessage('Silakan scan QR warga terlebih dahulu.');
      setToastColor('warning');
      setShowToast(true);
      return;
    }

    const result = recordDeposit(verifiedResident.id, selectedCategory, weight, isCleanAndFlattened);
    const cat = BOTTLE_CATEGORIES.find((c) => c.id === selectedCategory) || BOTTLE_CATEGORIES[0];

    // Show confirmation modal
    setLastDepositSuccess({
      residentName: verifiedResident.name,
      pointsEarned: result.pointsEarned,
      weight,
      categoryName: cat.name,
    });

    // Refresh verified resident point state
    const updated = getUserById(verifiedResident.id);
    if (updated) setVerifiedResident(updated);

    setToastMessage(`Sukses! +${result.pointsEarned.toLocaleString('id-ID')} poin dikirim ke ${verifiedResident.name}`);
    setToastColor('success');
    setShowToast(true);
  };

  // Live calculation preview for Petugas
  const activeCategory =
    BOTTLE_CATEGORIES.find((c) => c.id === selectedCategory) || BOTTLE_CATEGORIES[0];
  const parsedWeight = parseFloat(weightKg) || 0;
  const basePreviewPoints = Math.round(activeCategory.pointsPerKg * parsedWeight);
  const bonusPreview = isCleanAndFlattened ? Math.round(basePreviewPoints * 0.2) : 0;
  const totalPreview = basePreviewPoints + bonusPreview;

  // Filter pickups by role AND selected month
  const userPickups = pickupRequests.filter(
    (p) =>
      p.residentId === currentUser.id &&
      (filterMonth === 'ALL' || p.monthKey === filterMonth)
  );

  const allFilteredPickups = pickupRequests.filter(
    (p) => filterMonth === 'ALL' || p.monthKey === filterMonth
  );

  return (
    <IonPage>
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
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#DCFCE7',
                  color: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                }}
              >
                <IonIcon icon={scaleOutline} />
              </div>
              <div>
                <h1 style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                  {currentRole === 'warga' ? 'Setor & Titik Kumpul' : 'Timbang & Scan Setoran Warga'}
                </h1>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  {currentRole === 'warga'
                    ? 'Pilih drop-box terdekat atau panggil penjemputan karung'
                    : 'Pindai kamera QR warga & catat timbangan botol'}
                </p>
              </div>
            </div>

            <IonBadge
              color={currentRole === 'warga' ? 'success' : currentRole === 'rt' ? 'primary' : 'warning'}
              style={{ padding: '6px 10px', borderRadius: '8px' }}
            >
              {currentRole === 'warga' ? 'Mode Warga' : currentRole === 'rt' ? 'Mode RT' : 'Mode Petugas'}
            </IonBadge>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        <IonGrid style={{ maxWidth: '640px', margin: '0 auto', padding: '12px 10px 40px' }}>
          {/* ========================================================= */}
          {/* WARGA VIEW: 1. Request Pickup & 2. Hunting Spots Drop Point */}
          {/* ========================================================= */}
          {currentRole === 'warga' ? (
            <>
              {/* Card 1: Minta Dijemput ke Rumah */}
              <IonCard
                style={{
                  borderRadius: '20px',
                  border: '2px solid #BBF7D0',
                  background: '#FFFFFF',
                  margin: '0 4px 18px',
                  boxShadow: '0 6px 18px rgba(22, 163, 74, 0.08)',
                }}
              >
                <IonCardHeader style={{ paddingBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '10px',
                        background: '#DCFCE7',
                        color: '#16A34A',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                      }}
                    >
                      <IonIcon icon={bicycleOutline} />
                    </div>
                    <div>
                      <IonCardTitle style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B' }}>
                        Minta Dijemput ke Rumah
                      </IonCardTitle>
                      <IonCardSubtitle style={{ color: '#64748B', fontSize: '13px' }}>
                        Petugas Karang Taruna akan mengambil karung botol ke alamat Anda
                      </IonCardSubtitle>
                    </div>
                  </div>
                </IonCardHeader>

                <IonCardContent>
                  <form onSubmit={handleWargaPickupSubmit}>
                    <div style={{ marginBottom: '14px' }}>
                      <IonLabel
                        style={{
                          fontSize: '14px',
                          fontWeight: '700',
                          color: '#1E293B',
                          display: 'block',
                          marginBottom: '8px',
                        }}
                      >
                        Pilih Perkiraan Ukuran Karung Botol:
                      </IonLabel>

                      <IonRadioGroup
                        value={sackSize}
                        onIonChange={(e) => setSackSize(e.detail.value)}
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <div
                            onClick={() => setSackSize('1 Karung Kecil')}
                            style={{
                              border: sackSize === '1 Karung Kecil' ? '2px solid #16A34A' : '1px solid #CBD5E1',
                              borderRadius: '12px',
                              padding: '12px',
                              background: sackSize === '1 Karung Kecil' ? '#F0FDF4' : '#F8FAFC',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                                1 Karung Kecil
                              </div>
                              <div style={{ fontSize: '11px', color: '#64748B' }}>± 15 - 30 botol</div>
                            </div>
                            <IonRadio value="1 Karung Kecil" />
                          </div>

                          <div
                            onClick={() => setSackSize('1 Karung Besar')}
                            style={{
                              border: sackSize === '1 Karung Besar' ? '2px solid #16A34A' : '1px solid #CBD5E1',
                              borderRadius: '12px',
                              padding: '12px',
                              background: sackSize === '1 Karung Besar' ? '#F0FDF4' : '#F8FAFC',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                                1 Karung Besar
                              </div>
                              <div style={{ fontSize: '11px', color: '#64748B' }}>50+ botol (Karung Beras)</div>
                            </div>
                            <IonRadio value="1 Karung Besar" />
                          </div>
                        </div>
                      </IonRadioGroup>
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                      <IonLabel
                        style={{
                          fontSize: '14px',
                          fontWeight: '700',
                          color: '#1E293B',
                          display: 'block',
                          marginBottom: '6px',
                        }}
                      >
                        Alamat Penjemputan Otomatis:
                      </IonLabel>
                      <div
                        style={{
                          background: '#F1F5F9',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          border: '1px solid #E2E8F0',
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#334155',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <IonIcon icon={locationOutline} style={{ color: '#16A34A', fontSize: '18px' }} />
                        {currentUser.address}
                      </div>
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <IonLabel
                        style={{
                          fontSize: '14px',
                          fontWeight: '700',
                          color: '#1E293B',
                          display: 'block',
                          marginBottom: '6px',
                        }}
                      >
                        Catatan untuk Petugas (Opsional):
                      </IonLabel>
                      <IonTextarea
                        value={pickupNote}
                        placeholder="Contoh: Tolong jemput sebelum maghrib, botol sudah dipipihkan..."
                        onIonInput={(e) => setPickupNote(e.detail.value || '')}
                        rows={2}
                        style={{
                          background: '#F8FAFC',
                          border: '1px solid #CBD5E1',
                          borderRadius: '10px',
                          padding: '10px',
                          fontSize: '14px',
                        }}
                      />
                    </div>

                    <IonButton
                      expand="block"
                      type="submit"
                      color="primary"
                      style={{
                        minHeight: '52px',
                        fontSize: '16px',
                        fontWeight: '700',
                        boxShadow: '0 4px 14px rgba(22, 163, 74, 0.3)',
                      }}
                    >
                      <IonIcon slot="start" icon={bicycleOutline} />
                      Kirim Panggilan Jemput Karung
                    </IonButton>
                  </form>
                </IonCardContent>
              </IonCard>

              {/* Status Penjemputan Aktif Warga */}
              <div style={{ margin: '0 4px 20px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                    flexWrap: 'wrap',
                    gap: '6px',
                  }}
                >
                  <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                    Riwayat Permintaan Jemput Saya
                  </h3>

                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      padding: '1px 6px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    <IonIcon icon={calendarOutline} style={{ color: '#16A34A', fontSize: '14px' }} />
                    <IonSelect
                      value={filterMonth}
                      interface="popover"
                      onIonChange={(e) => setFilterMonth(e.detail.value)}
                      style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        color: '#1E293B',
                        '--padding-start': '2px',
                        '--padding-end': '2px',
                      } as React.CSSProperties}
                    >
                      {availableMonths.map((opt) => (
                        <IonSelectOption key={opt.key} value={opt.key}>
                          {opt.label}
                        </IonSelectOption>
                      ))}
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {userPickups.length === 0 ? (
                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '12px',
                        padding: '16px',
                        textAlign: 'center',
                        color: '#64748B',
                        fontSize: '13px',
                      }}
                    >
                      Tidak ada permintaan jemput di bulan ini.
                    </div>
                  ) : (
                    userPickups.map((req) => (
                      <div
                        key={req.id}
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                            {req.sackSize} • {req.createdAt}
                          </div>
                          <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                            {req.note || 'Tidak ada catatan'}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                            Periode: {req.monthLabel}
                          </div>
                        </div>
                        <IonBadge
                          color={req.status === 'Selesai' ? 'success' : 'warning'}
                          style={{ padding: '6px 10px', borderRadius: '6px', fontSize: '12px' }}
                        >
                          {req.status === 'Selesai' ? 'Sudah Diambil' : 'Menunggu Petugas'}
                        </IonBadge>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Titik Kumpul & Drop Point RW */}
              <div style={{ margin: '0 4px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <IonIcon icon={flashlightOutline} style={{ color: '#F59E0B', fontSize: '20px' }} />
                    <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                      Titik Drop Point {userRw}
                    </h3>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#16A34A' }}>
                    {rwHuntingSpots.length} Titik di {userRw}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {rwHuntingSpots.length === 0 ? (
                    <div
                      style={{
                        background: '#FFFFFF',
                        borderRadius: '14px',
                        padding: '20px',
                        textAlign: 'center',
                        border: '1px dashed #CBD5E1',
                        fontSize: '13px',
                        color: '#64748B',
                      }}
                    >
                      Belum ada titik drop point terdaftar untuk {userRw}. Anda dapat menggunakan fitur <strong>Minta Dijemput ke Rumah</strong> di atas.
                    </div>
                  ) : (
                    rwHuntingSpots.map((spot) => {
                      const isFull = spot.status === 'Penuh' || spot.capacityPercent >= 100;
                      const isAlmostFull = !isFull && (spot.status === 'Hampir Penuh' || spot.capacityPercent >= 80);
                      return (
                        <IonCard
                          key={spot.id}
                          style={{
                            margin: 0,
                            borderRadius: '14px',
                            border: isFull ? '2px solid #EF4444' : '1px solid #E2E8F0',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                          }}
                        >
                          <IonCardContent style={{ padding: '14px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                  <IonBadge color="primary" style={{ fontSize: '11px', padding: '3px 6px' }}>
                                    {spot.rt}
                                  </IonBadge>
                                  <span style={{ fontSize: '15px', fontWeight: '700', color: '#1E293B' }}>
                                    {spot.name}
                                  </span>
                                </div>
                                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                                  📍 {spot.location}
                                </div>
                              </div>
                              <IonBadge
                                color={isFull ? 'danger' : isAlmostFull ? 'warning' : 'success'}
                                style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '800' }}
                              >
                                {isFull ? 'PENUH' : spot.status}
                              </IonBadge>
                            </div>

                            {isFull && (
                              <div
                                style={{
                                  marginTop: '10px',
                                  background: '#FEE2E2',
                                  border: '1px solid #FCA5A5',
                                  borderRadius: '8px',
                                  padding: '8px 10px',
                                  fontSize: '12px',
                                  color: '#B91C1C',
                                  fontWeight: '700',
                                }}
                              >
                                ⚠️ Drop point ini sedang PENUH. Silakan setor ke titik lain di {userRw} atau minta jemput karung.
                              </div>
                            )}

                            <div style={{ marginTop: '12px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                                <span style={{ color: '#475569', fontWeight: '600' }}>Kapasitas Wadah Botol:</span>
                                <span style={{ fontWeight: '700', color: isFull ? '#DC2626' : isAlmostFull ? '#D97706' : '#16A34A' }}>
                                  {spot.currentKg} Kg / {spot.maxKg} Kg ({spot.capacityPercent}%)
                                </span>
                              </div>
                              <IonProgressBar
                                value={spot.capacityPercent / 100}
                                color={isFull ? 'danger' : isAlmostFull ? 'warning' : 'success'}
                                style={{ height: '8px', borderRadius: '4px' }}
                              />
                            </div>

                            <div
                              style={{
                                marginTop: '10px',
                                background: isFull ? '#FEF2F2' : '#FEF3C7',
                                borderRadius: '8px',
                                padding: '8px 10px',
                                fontSize: '12px',
                                color: isFull ? '#991B1B' : '#92400E',
                                fontWeight: '600',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <IonIcon icon={sparklesOutline} />
                              <span>{spot.bonusNote}</span>
                            </div>
                          </IonCardContent>
                        </IonCard>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          ) : (
            /* ========================================================================= */
            /* PETUGAS & ADMIN VIEW: FEATURE 1 - LIVE CAMERA SCANNER & SETORAN FORM      */
            /* ========================================================================= */
            <>
              {/* LARGE PROMINENT SCAN BUTTON */}
              <div style={{ margin: '0 4px 16px' }}>
                <IonButton
                  expand="block"
                  color="success"
                  onClick={() => setIsScannerOpen(true)}
                  style={{
                    minHeight: '56px',
                    fontSize: '17px',
                    fontWeight: '800',
                    '--border-radius': '16px',
                    boxShadow: '0 6px 20px rgba(22, 163, 74, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  } as React.CSSProperties}
                >
                  <IonIcon slot="start" icon={cameraOutline} style={{ fontSize: '26px' }} />
                  Scan QR Warga Sekarang
                </IonButton>
                <div style={{ textAlign: 'center', marginTop: '6px', fontSize: '12px', color: '#64748B' }}>
                  Arahkan kamera ke Kartu QR Warga di HP mereka untuk verifikasi instan
                </div>
              </div>

              {/* RESIDENT VERIFICATION CARD */}
              {verifiedResident ? (
                <IonCard
                  style={{
                    borderRadius: '20px',
                    border: '2px solid #86EFAC',
                    background: '#F0FDF4',
                    margin: '0 4px 18px',
                    boxShadow: '0 4px 16px rgba(22, 163, 74, 0.1)',
                  }}
                >
                  <IonCardContent style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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
                            fontSize: '24px',
                          }}
                        >
                          <IonIcon icon={shieldCheckmarkOutline} />
                        </div>
                        <div>
                          <div style={{ fontSize: '11px', color: '#15803D', fontWeight: '800', textTransform: 'uppercase' }}>
                            ✓ Warga Terverifikasi
                          </div>
                          <div style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B' }}>
                            {verifiedResident.name}
                          </div>
                          <div style={{ fontSize: '13px', color: '#475569', fontWeight: '600' }}>
                            {verifiedResident.rwNumber || 'RW 05'} / {verifiedResident.rtNumber || 'RT ' + verifiedResident.rt} • 📞 {verifiedResident.phone}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsScannerOpen(true)}
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #86EFAC',
                          color: '#15803D',
                          fontSize: '12px',
                          fontWeight: '700',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          cursor: 'pointer',
                        }}
                      >
                        Ganti Warga
                      </button>
                    </div>

                    <div
                      style={{
                        marginTop: '12px',
                        paddingTop: '10px',
                        borderTop: '1px solid #BBF7D0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <IonIcon icon={walletOutline} style={{ color: '#16A34A', fontSize: '18px' }} />
                        <span style={{ fontSize: '13px', color: '#475569', fontWeight: '600' }}>Saldo Saat Ini:</span>
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: '800', color: '#16A34A' }}>
                        {verifiedResident.points.toLocaleString('id-ID')} Poin
                      </div>
                    </div>
                  </IonCardContent>
                </IonCard>
              ) : (
                <div
                  onClick={() => setIsScannerOpen(true)}
                  style={{
                    background: '#FFFFFF',
                    border: '2px dashed #CBD5E1',
                    borderRadius: '16px',
                    padding: '20px',
                    textAlign: 'center',
                    margin: '0 4px 18px',
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={qrCodeOutline} style={{ fontSize: '32px', color: '#94A3B8' }} />
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#475569', marginTop: '6px' }}>
                    Belum Ada Warga yang Dipindai
                  </div>
                  <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '2px' }}>
                    Ketuk untuk memindai kartu QR Code warga terlebih dahulu
                  </div>
                </div>
              )}

              {/* INPUT FORM TIMBANGAN BOTOL */}
              <IonCard
                style={{
                  borderRadius: '20px',
                  border: '1px solid #E2E8F0',
                  background: '#FFFFFF',
                  margin: '0 4px 18px',
                  boxShadow: '0 4px 16px rgba(30, 41, 59, 0.05)',
                }}
              >
                <IonCardHeader style={{ paddingBottom: '4px' }}>
                  <IonCardTitle style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B' }}>
                    Formulir Setoran & Timbangan
                  </IonCardTitle>
                  <IonCardSubtitle style={{ color: '#64748B', fontSize: '13px' }}>
                    Poin akan langsung dikreditkan ke saldo warga di atas
                  </IonCardSubtitle>
                </IonCardHeader>

                <IonCardContent>
                  <form onSubmit={handlePetugasDepositSubmit}>
                    {/* Category Selector */}
                    <div style={{ marginBottom: '14px' }}>
                      <IonLabel style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                        Kategori Sampah Botol:
                      </IonLabel>
                      <IonItem
                        lines="none"
                        style={
                          {
                            '--background': '#F8FAFC',
                            '--border-radius': '10px',
                            border: '1px solid #CBD5E1',
                          } as React.CSSProperties
                        }
                      >
                        <IonIcon icon={cubeOutline} slot="start" style={{ color: '#F59E0B', fontSize: '22px' }} />
                        <IonSelect
                          value={selectedCategory}
                          onIonChange={(e) => setSelectedCategory(e.detail.value)}
                          style={{ width: '100%', fontSize: '14px', fontWeight: '700' }}
                        >
                          {BOTTLE_CATEGORIES.map((cat) => (
                            <IonSelectOption key={cat.id} value={cat.id}>
                              {cat.name} ({cat.pointsPerKg} Poin/Kg)
                            </IonSelectOption>
                          ))}
                        </IonSelect>
                      </IonItem>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px', paddingLeft: '4px' }}>
                        {activeCategory.description}
                      </div>
                    </div>

                    {/* Weight Input (Kg) with quick-tap buttons */}
                    <div style={{ marginBottom: '14px' }}>
                      <IonLabel style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                        Berat Timbangan Digital (Kg):
                      </IonLabel>
                      <IonItem
                        lines="none"
                        style={
                          {
                            '--background': '#F8FAFC',
                            '--border-radius': '10px',
                            border: '1px solid #CBD5E1',
                          } as React.CSSProperties
                        }
                      >
                        <IonInput
                          value={weightKg}
                          type="number"
                          step="0.1"
                          placeholder="0.0"
                          onIonInput={(e) => setWeightKg(e.detail.value || '')}
                          style={{ fontSize: '20px', fontWeight: '800', color: '#16A34A' }}
                        />
                        <span slot="end" style={{ fontWeight: '800', color: '#475569', fontSize: '16px' }}>
                          Kg
                        </span>
                      </IonItem>

                      {/* Quick-tap buttons */}
                      <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                        {['0.5', '1.0', '2.0', '3.5', '5.0'].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setWeightKg(val)}
                            style={{
                              flex: 1,
                              border: weightKg === val ? '2px solid #16A34A' : '1px solid #CBD5E1',
                              background: weightKg === val ? '#DCFCE7' : '#FFFFFF',
                              color: weightKg === val ? '#15803D' : '#475569',
                              fontWeight: '700',
                              fontSize: '13px',
                              padding: '6px 4px',
                              borderRadius: '8px',
                              cursor: 'pointer',
                            }}
                          >
                            {val} kg
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Toggle Bonus Pipih */}
                    <div
                      style={{
                        background: isCleanAndFlattened ? '#F0FDF4' : '#F8FAFC',
                        border: isCleanAndFlattened ? '1px solid #86EFAC' : '1px solid #CBD5E1',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        marginBottom: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                          Bonus Botol Bersih & Dipipihkan (+20%)
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>
                          Botol sudah diinjak rata & dibilas dari sisa minuman
                        </div>
                      </div>
                      <IonToggle
                        checked={isCleanAndFlattened}
                        color="success"
                        onIonChange={(e) => setIsCleanAndFlattened(e.detail.checked)}
                      />
                    </div>

                    {/* Live Points Calculation Preview Box */}
                    <div
                      style={{
                        background: '#FEF3C7',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        marginBottom: '18px',
                        border: '1px solid #FCD34D',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#78350F' }}>
                        <span>Poin Dasar ({parsedWeight} Kg × {activeCategory.pointsPerKg}):</span>
                        <span style={{ fontWeight: '700' }}>{basePreviewPoints} Poin</span>
                      </div>
                      {isCleanAndFlattened && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#15803D', marginTop: '2px' }}>
                          <span>Bonus Botol Pipih & Bersih (+20%):</span>
                          <span style={{ fontWeight: '700' }}>+{bonusPreview} Poin</span>
                        </div>
                      )}
                      <div
                        style={{
                          borderTop: '1px dashed #D97706',
                          marginTop: '8px',
                          paddingTop: '8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontWeight: '800', fontSize: '15px', color: '#1E293B' }}>
                          Total Poin yang Diterima:
                        </span>
                        <span style={{ fontWeight: '800', fontSize: '22px', color: '#16A34A' }}>
                          +{totalPreview.toLocaleString('id-ID')} Poin
                        </span>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <IonButton
                      expand="block"
                      type="submit"
                      color="warning"
                      disabled={!verifiedResident || parsedWeight <= 0}
                      style={{
                        minHeight: '52px',
                        fontSize: '16px',
                        fontWeight: '800',
                        boxShadow: '0 4px 14px rgba(245, 158, 11, 0.3)',
                      }}
                    >
                      <IonIcon slot="start" icon={checkmarkCircleOutline} />
                      Simpan & Kirim Poin ke Warga
                    </IonButton>
                  </form>
                </IonCardContent>
              </IonCard>

              {/* Antrean Jemput Karung Warga */}
              <div style={{ margin: '0 4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <IonIcon icon={bicycleOutline} style={{ color: '#16A34A', fontSize: '20px' }} />
                    <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                      Antrean Jemput Karung Warga
                    </h3>
                  </div>

                  <div style={{ background: '#FFFFFF', borderRadius: '8px', border: '1px solid #CBD5E1', padding: '1px 6px' }}>
                    <IonSelect
                      value={filterMonth}
                      interface="popover"
                      onIonChange={(e) => setFilterMonth(e.detail.value)}
                      style={{ fontSize: '12px', fontWeight: '700', color: '#1E293B' }}
                    >
                      {availableMonths.map((opt) => (
                        <IonSelectOption key={opt.key} value={opt.key}>
                          {opt.label}
                        </IonSelectOption>
                      ))}
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {allFilteredPickups.length === 0 ? (
                    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '16px', textAlign: 'center', color: '#64748B', fontSize: '13px' }}>
                      Tidak ada antrean jemputan pada bulan ini.
                    </div>
                  ) : (
                    allFilteredPickups.map((req) => (
                      <IonCard
                        key={req.id}
                        style={{
                          margin: 0,
                          borderRadius: '14px',
                          border: req.status === 'Menunggu' ? '2px solid #FCD34D' : '1px solid #E2E8F0',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                        }}
                      >
                        <IonCardContent style={{ padding: '14px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <div style={{ fontSize: '15px', fontWeight: '800', color: '#1E293B' }}>
                                {req.residentName}
                              </div>
                              <div style={{ fontSize: '13px', color: '#475569', fontWeight: '600', marginTop: '2px' }}>
                                📍 {req.address}
                              </div>
                            </div>
                            <IonBadge color={req.status === 'Menunggu' ? 'warning' : 'success'} style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '11px' }}>
                              {req.status}
                            </IonBadge>
                          </div>

                          <div style={{ marginTop: '10px', fontSize: '13px', color: '#334155' }}>
                            <span style={{ fontWeight: '700' }}>Jumlah: </span>
                            <span style={{ background: '#DCFCE7', color: '#15803D', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>
                              {req.sackSize}
                            </span>
                            <span style={{ marginLeft: '8px', color: '#64748B' }}>({req.createdAt})</span>
                          </div>

                          {req.note && (
                            <div style={{ marginTop: '8px', background: '#F1F5F9', padding: '8px 10px', borderRadius: '8px', fontSize: '12px', color: '#475569', fontStyle: 'italic' }}>
                              "{req.note}"
                            </div>
                          )}

                          {req.status === 'Menunggu' && (
                            <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                              <IonButton
                                expand="block"
                                size="small"
                                color="success"
                                onClick={() => completePickupRequest(req.id)}
                                style={{ width: '100%', fontWeight: '700', fontSize: '13px' }}
                              >
                                <IonIcon slot="start" icon={checkmarkCircleOutline} />
                                Tandai Sudah Dijemput & Selesai
                              </IonButton>
                            </div>
                          )}
                        </IonCardContent>
                      </IonCard>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </IonGrid>

        {/* QR SCANNER LIVE CAMERA MODAL COMPONENT */}
        <QrScannerModal
          isOpen={isScannerOpen}
          onClose={() => setIsScannerOpen(false)}
          onScanSuccess={handleScanSuccess}
        />

        {/* SUCCESS CONFIRMATION MODAL */}
        <IonModal
          isOpen={lastDepositSuccess !== null}
          onDidDismiss={() => setLastDepositSuccess(null)}
          style={{ '--border-radius': '20px' } as React.CSSProperties}
        >
          {lastDepositSuccess && (
            <div style={{ padding: '24px 20px', textAlign: 'center', background: '#FFFFFF', minHeight: '100%' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: '#DCFCE7',
                  color: '#16A34A',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '36px',
                  marginBottom: '12px',
                }}
              >
                <IonIcon icon={checkmarkCircleOutline} />
              </div>

              <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#1E293B', margin: '0 0 6px 0' }}>
                Setoran Poin Berhasil!
              </h2>
              <p style={{ fontSize: '14px', color: '#64748B', margin: '0 0 20px 0' }}>
                Poin daur ulang telah langsung dikreditkan ke dompet warga
              </p>

              <div style={{ background: '#F8FAFC', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '16px', marginBottom: '20px', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                  <span style={{ color: '#64748B' }}>Nama Warga:</span>
                  <span style={{ fontWeight: '800', color: '#1E293B' }}>{lastDepositSuccess.residentName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '14px' }}>
                  <span style={{ color: '#64748B' }}>Kategori:</span>
                  <span style={{ fontWeight: '700', color: '#1E293B' }}>{lastDepositSuccess.categoryName}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px' }}>
                  <span style={{ color: '#64748B' }}>Berat Timbangan:</span>
                  <span style={{ fontWeight: '700', color: '#1E293B' }}>{lastDepositSuccess.weight} Kg</span>
                </div>
                <div style={{ borderTop: '1px dashed #CBD5E1', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '800', color: '#1E293B' }}>Poin Masuk:</span>
                  <span style={{ fontSize: '22px', fontWeight: '900', color: '#16A34A' }}>
                    +{lastDepositSuccess.pointsEarned.toLocaleString('id-ID')} Poin
                  </span>
                </div>
              </div>

              <IonButton
                expand="block"
                color="primary"
                onClick={() => setLastDepositSuccess(null)}
                style={{ minHeight: '50px', fontSize: '16px', fontWeight: '800' }}
              >
                Selesai & Lanjut Timbang
              </IonButton>
            </div>
          )}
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

export default Setor;
