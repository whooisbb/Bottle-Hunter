import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonProgressBar,
  IonRadio,
  IonRadioGroup,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonToast,
  IonToggle,
  IonToolbar,
} from '@ionic/react';
import {
  bicycleOutline,
  checkmarkCircleOutline,
  cubeOutline,
  flashlightOutline,
  locationOutline,
  personCircleOutline,
  scaleOutline,
  sparklesOutline,
} from 'ionicons/icons';
import React, { useState } from 'react';

import PickupTracker from '../components/PickupTracker';
import { useApp } from '../context/AppContext';
import { BOTTLE_CATEGORIES, HUNTING_SPOTS } from '../data/mockData';

const Setor: React.FC = () => {
  const {
    currentUser,
    currentRole,
    users,
    pickupRequests,
    addPickupRequest,
    completePickupRequest,
    recordDeposit,
  } = useApp();

  // Warga Form State
  const [sackSize, setSackSize] = useState<'1 Karung Kecil' | '1 Karung Besar'>('1 Karung Besar');
  const [pickupNote, setPickupNote] = useState('');

  // Petugas Form State
  const [selectedUserKey, setSelectedUserKey] = useState('warga');
  const [selectedCategory, setSelectedCategory] = useState(BOTTLE_CATEGORIES[0].id);
  const [weightKg, setWeightKg] = useState('3.5');
  const [isCleanAndFlattened, setIsCleanAndFlattened] = useState(true);

  // Toast State
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState('success');

  // Submit Warga Pickup
  const handleWargaPickupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPickupRequest(sackSize, pickupNote);
    setPickupNote('');
    setToastMessage('Permintaan jemput berhasil dibuat! Petugas akan segera meluncur.');
    setToastColor('success');
    setShowToast(true);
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

    const targetUser = users[selectedUserKey] || users.warga;
    const result = recordDeposit(targetUser.id, selectedCategory, weight, isCleanAndFlattened);

    setToastMessage(
      `Sukses! ${result.pointsEarned.toLocaleString('id-ID')} poin berhasil dikirim ke akun ${
        targetUser.name
      }.`
    );
    setToastColor('success');
    setShowToast(true);
  };

  // Quick calculate preview for Petugas
  const activeCategory =
    BOTTLE_CATEGORIES.find((c) => c.id === selectedCategory) || BOTTLE_CATEGORIES[0];
  const parsedWeight = parseFloat(weightKg) || 0;
  const basePreviewPoints = Math.round(activeCategory.pointsPerKg * parsedWeight);
  const bonusPreview = isCleanAndFlattened ? Math.round(basePreviewPoints * 0.2) : 0;
  const totalPreview = basePreviewPoints + bonusPreview;

  // Filter pickups for resident
  const userPickups = pickupRequests.filter((p) => p.residentId === currentUser.id);

  return (
    <IonPage>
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
                  {currentRole === 'warga' ? 'Setor & Titik Kumpul' : 'Timbang & Setoran Warga'}
                </h1>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  {currentRole === 'warga'
                    ? 'Pilih drop-box terdekat atau panggil jemputan'
                    : 'Catat timbangan & verifikasi bonus botol bersih'}
                </p>
              </div>
            </div>

            <IonBadge color={currentRole === 'warga' ? 'success' : 'warning'} style={{ padding: '6px 10px', borderRadius: '8px' }}>
              {currentRole === 'warga' ? 'Mode Warga' : 'Mode Petugas'}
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
                      <IonLabel style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', display: 'block', marginBottom: '8px' }}>
                        Pilih Perkiraan Ukuran Karung Botol:
                      </IonLabel>

                      <IonRadioGroup
                        value={sackSize}
                        onIonChange={(e) => setSackSize(e.detail.value)}
                      >
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '10px',
                          }}
                        >
                          <div
                            onClick={() => setSackSize('1 Karung Kecil')}
                            style={{
                              border:
                                sackSize === '1 Karung Kecil'
                                  ? '2px solid #16A34A'
                                  : '1px solid #CBD5E1',
                              borderRadius: '12px',
                              padding: '12px',
                              background:
                                sackSize === '1 Karung Kecil' ? '#F0FDF4' : '#F8FAFC',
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
                              border:
                                sackSize === '1 Karung Besar'
                                  ? '2px solid #16A34A'
                                  : '1px solid #CBD5E1',
                              borderRadius: '12px',
                              padding: '12px',
                              background:
                                sackSize === '1 Karung Besar' ? '#F0FDF4' : '#F8FAFC',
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
                      <IonLabel style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', display: 'block', marginBottom: '6px' }}>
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
                      <IonLabel style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                        Catatan untuk Petugas (Opsional):
                      </IonLabel>
                      <IonTextarea
                        value={pickupNote}
                        placeholder="Contoh: Tolong jemput sebelum pukul 17:00, botol ada di teras depan samping pagar..."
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
              {userPickups.length > 0 && (
                <div style={{ margin: '0 4px 20px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#1E293B', marginBottom: '8px' }}>
                    Status Permintaan Jemput Saya
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {userPickups.map((req) => (
                      <div
                        key={req.id}
                        style={{
                          background: '#FFFFFF',
                          border: '1px solid #E2E8F0',
                          borderRadius: '12px',
                          padding: '12px 14px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                          <div>
                            <div style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                              {req.sackSize} • {req.createdAt}
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                              {req.note || 'Tidak ada catatan'}
                            </div>
                          </div>
                          <IonBadge
                            color={req.status === 'Selesai' ? 'success' : 'warning'}
                            style={{ padding: '6px 10px', borderRadius: '6px', fontSize: '12px', flexShrink: 0 }}
                          >
                            {req.status === 'Selesai' ? 'Sudah Diambil' : 'Menunggu Petugas'}
                          </IonBadge>
                        </div>
                        <PickupTracker status={req.status} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Card 2: Titik Kumpul & Radar Hunting Spot RW */}
              <div style={{ margin: '0 4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <IonIcon icon={flashlightOutline} style={{ color: '#F59E0B', fontSize: '20px' }} />
                    <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                      Titik Drop Point & Radar RW 05
                    </h3>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#16A34A' }}>
                    4 Titik Aktif
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 12px 0' }}>
                  Warga dapat menyetor langsung ke drop-box di pos ronda masing-masing RT
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {HUNTING_SPOTS.map((spot) => {
                    const isAlmostFull = spot.capacityPercent >= 80;
                    return (
                      <IonCard
                        key={spot.id}
                        style={{
                          margin: 0,
                          borderRadius: '14px',
                          border: '1px solid #E2E8F0',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                        }}
                      >
                        <IonCardContent style={{ padding: '14px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <IonBadge color="primary" style={{ fontSize: '11px', padding: '3px 6px' }}>
                                  {spot.rt}
                                </IonBadge>
                                <span style={{ fontSize: '15px', fontWeight: '700', color: '#1E293B' }}>
                                  {spot.name}
                                </span>
                              </div>
                              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                                {spot.location}
                              </div>
                            </div>

                            <IonBadge
                              color={isAlmostFull ? 'danger' : 'success'}
                              style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '11px' }}
                            >
                              {spot.status}
                            </IonBadge>
                          </div>

                          {/* Capacity Progress Bar */}
                          <div style={{ marginTop: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                              <span style={{ color: '#475569', fontWeight: '600' }}>Kapasitas Wadah Botol:</span>
                              <span style={{ fontWeight: '700', color: isAlmostFull ? '#DC2626' : '#16A34A' }}>
                                {spot.currentKg} Kg / {spot.maxKg} Kg ({spot.capacityPercent}%)
                              </span>
                            </div>
                            <IonProgressBar
                              value={spot.capacityPercent / 100}
                              color={isAlmostFull ? 'danger' : 'success'}
                              style={{ height: '8px', borderRadius: '4px' }}
                            />
                          </div>

                          <div
                            style={{
                              marginTop: '10px',
                              background: '#FEF3C7',
                              borderRadius: '8px',
                              padding: '8px 10px',
                              fontSize: '12px',
                              color: '#92400E',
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
                  })}
                </div>
              </div>
            </>
          ) : (
            /* ========================================================= */
            /* PETUGAS & ADMIN VIEW: Scan QR Timbang & Antrean Jemput */
            /* ========================================================= */
            <>
              {/* Petugas Card 1: Simulasi Scan QR & Input Setoran */}
              <IonCard
                style={{
                  borderRadius: '20px',
                  border: '2px solid #FCD34D',
                  background: '#FFFFFF',
                  margin: '0 4px 18px',
                  boxShadow: '0 6px 18px rgba(245, 158, 11, 0.12)',
                }}
              >
                <IonCardHeader style={{ paddingBottom: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '10px',
                        background: '#FEF3C7',
                        color: '#D97706',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '22px',
                      }}
                    >
                      <IonIcon icon={scaleOutline} />
                    </div>
                    <div>
                      <IonCardTitle style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B' }}>
                        Simulasi Scan QR & Input Timbangan
                      </IonCardTitle>
                      <IonCardSubtitle style={{ color: '#64748B', fontSize: '13px' }}>
                        Petugas Karang Taruna: Masukkan hasil timbangan untuk mengkredit poin
                      </IonCardSubtitle>
                    </div>
                  </div>
                </IonCardHeader>

                <IonCardContent>
                  <form onSubmit={handlePetugasDepositSubmit}>
                    {/* Select Warga */}
                    <div style={{ marginBottom: '14px' }}>
                      <IonLabel style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                        Pilih Akun Warga yang Menyetor:
                      </IonLabel>
                      <IonItem
                        lines="none"
                        style={{
                          '--background': '#F8FAFC',
                          '--border-radius': '10px',
                          border: '1px solid #CBD5E1',
                        }}
                      >
                        <IonIcon icon={personCircleOutline} slot="start" style={{ color: '#16A34A', fontSize: '22px' }} />
                        <IonSelect
                          value={selectedUserKey}
                          onIonChange={(e) => setSelectedUserKey(e.detail.value)}
                          style={{ width: '100%', fontSize: '15px', fontWeight: '600' }}
                        >
                          <IonSelectOption value="warga">
                            Ibu Siti Khadijah (RT 03) - [BH-RW05-RT03-014]
                          </IonSelectOption>
                          <IonSelectOption value="petugas">
                            Budi Santoso (Karang Taruna RT 02)
                          </IonSelectOption>
                          <IonSelectOption value="admin">
                            Pak Bambang (Ketua RW 05)
                          </IonSelectOption>
                        </IonSelect>
                      </IonItem>
                    </div>

                    {/* Select Category */}
                    <div style={{ marginBottom: '14px' }}>
                      <IonLabel style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                        Kategori Sampah Botol:
                      </IonLabel>
                      <IonItem
                        lines="none"
                        style={{
                          '--background': '#F8FAFC',
                          '--border-radius': '10px',
                          border: '1px solid #CBD5E1',
                        }}
                      >
                        <IonIcon icon={cubeOutline} slot="start" style={{ color: '#F59E0B', fontSize: '22px' }} />
                        <IonSelect
                          value={selectedCategory}
                          onIonChange={(e) => setSelectedCategory(e.detail.value)}
                          style={{ width: '100%', fontSize: '14px', fontWeight: '600' }}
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

                    {/* Weight Input */}
                    <div style={{ marginBottom: '14px' }}>
                      <IonLabel style={{ fontSize: '14px', fontWeight: '700', color: '#1E293B', display: 'block', marginBottom: '6px' }}>
                        Berat Timbangan Digital (Kilogram):
                      </IonLabel>
                      <IonItem
                        lines="none"
                        style={{
                          '--background': '#F8FAFC',
                          '--border-radius': '10px',
                          border: '1px solid #CBD5E1',
                        }}
                      >
                        <IonInput
                          value={weightKg}
                          type="number"
                          step="0.1"
                          placeholder="Contoh: 3.5"
                          onIonInput={(e) => setWeightKg(e.detail.value || '')}
                          style={{ fontSize: '18px', fontWeight: '700', color: '#16A34A' }}
                        />
                        <span slot="end" style={{ fontWeight: '700', color: '#475569', fontSize: '16px' }}>
                          Kg
                        </span>
                      </IonItem>
                      {/* Quick weight shortcuts */}
                      <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                        {['1.0', '2.5', '3.5', '5.0', '10.0'].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setWeightKg(val)}
                            style={{
                              border: '1px solid #CBD5E1',
                              background: weightKg === val ? '#DCFCE7' : '#FFFFFF',
                              color: weightKg === val ? '#15803D' : '#475569',
                              fontWeight: '700',
                              fontSize: '12px',
                              padding: '4px 10px',
                              borderRadius: '6px',
                              cursor: 'pointer',
                            }}
                          >
                            {val} kg
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Bonus Pipih Toggle */}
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
                          Botol sudah diinjak rata & dicuci dari sisa cairan
                        </div>
                      </div>
                      <IonToggle
                        checked={isCleanAndFlattened}
                        color="success"
                        onIonChange={(e) => setIsCleanAndFlattened(e.detail.checked)}
                      />
                    </div>

                    {/* Points Calculation Preview Box */}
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
                          Total Poin yang Diterima Warga:
                        </span>
                        <span style={{ fontWeight: '800', fontSize: '20px', color: '#16A34A' }}>
                          +{totalPreview.toLocaleString('id-ID')} Poin
                        </span>
                      </div>
                    </div>

                    <IonButton
                      expand="block"
                      type="submit"
                      color="warning"
                      style={{
                        minHeight: '52px',
                        fontSize: '16px',
                        fontWeight: '700',
                        boxShadow: '0 4px 14px rgba(245, 158, 11, 0.3)',
                      }}
                    >
                      <IonIcon slot="start" icon={checkmarkCircleOutline} />
                      Simpan & Kirim Poin ke Warga
                    </IonButton>
                  </form>
                </IonCardContent>
              </IonCard>

              {/* Petugas Card 2: Antrean Jemput Karung Warga */}
              <div style={{ margin: '0 4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <IonIcon icon={bicycleOutline} style={{ color: '#16A34A', fontSize: '20px' }} />
                    <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                      Antrean Jemput Karung Warga
                    </h3>
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#D97706' }}>
                    {pickupRequests.filter((r) => r.status === 'Menunggu').length} Menunggu
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {pickupRequests.map((req) => (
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
                          <IonBadge
                            color={req.status === 'Menunggu' ? 'warning' : 'success'}
                            style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '11px' }}
                          >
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
                          <div
                            style={{
                              marginTop: '8px',
                              background: '#F1F5F9',
                              padding: '8px 10px',
                              borderRadius: '8px',
                              fontSize: '12px',
                              color: '#475569',
                              fontStyle: 'italic',
                            }}
                          >
                            "{req.note}"
                          </div>
                        )}

                        <PickupTracker status={req.status} />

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
                  ))}
                </div>
              </div>
            </>
          )}

        </IonGrid>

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
