import React, { useMemo, useState } from 'react';
import {
  IonAlert,
  IonContent,
  IonHeader,
  IonIcon,
  IonModal,
  IonPage,
  IonProgressBar,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  addCircleOutline,
  alertCircleOutline,
  checkmarkCircle,
  closeOutline,
  createOutline,
  locationOutline,
  sparklesOutline,
  trashOutline,
  warningOutline,
} from 'ionicons/icons';
import { useApp } from '../context/AppContext';
import { HuntingSpot } from '../types';

const RW_OPTIONS = Array.from({ length: 20 }, (_, i) => `RW ${(i + 1).toString().padStart(2, '0')}`);
const RT_OPTIONS = [
  'Semua RT',
  ...Array.from({ length: 15 }, (_, i) => `RT ${(i + 1).toString().padStart(2, '0')}`),
];

export const ManageDropPoints: React.FC = () => {
  const {
    currentUser,
    currentRole,
    huntingSpots,
    addHuntingSpot,
    updateHuntingSpot,
    deleteHuntingSpot,
  } = useApp();

  const defaultRw = currentUser.rwNumber && currentUser.rwNumber !== 'Semua RW' ? currentUser.rwNumber : 'RW 05';
  const [filterRw, setFilterRw] = useState<string>(currentRole === 'operator' ? 'ALL' : defaultRw);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSpot, setEditingSpot] = useState<HuntingSpot | null>(null);

  // Form Fields
  const [spotRw, setSpotRw] = useState<string>(defaultRw);
  const [spotRt, setSpotRt] = useState<string>('RT 01');
  const [spotName, setSpotName] = useState('');
  const [spotLocation, setSpotLocation] = useState('');
  const [currentKg, setCurrentKg] = useState<number>(0);
  const [maxKg, setMaxKg] = useState<number>(60);
  const [status, setStatus] = useState<'Tersedia' | 'Hampir Penuh' | 'Penuh'>('Tersedia');
  const [bonusNote, setBonusNote] = useState('');
  const [formError, setFormError] = useState('');

  // Delete Alert
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const visibleSpots = useMemo(() => {
    if (currentRole === 'rw') {
      return huntingSpots.filter((s) => s.rwNumber === defaultRw);
    }
    if (filterRw === 'ALL') return huntingSpots;
    return huntingSpots.filter((s) => s.rwNumber === filterRw);
  }, [huntingSpots, currentRole, defaultRw, filterRw]);

  const openAddModal = () => {
    setEditingSpot(null);
    setSpotRw(currentRole === 'rw' ? defaultRw : filterRw === 'ALL' ? 'RW 05' : filterRw);
    setSpotRt('RT 01');
    setSpotName('');
    setSpotLocation('');
    setCurrentKg(0);
    setMaxKg(60);
    setStatus('Tersedia');
    setBonusNote('Buka setiap hari untuk setor botol plastik & kaleng.');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (spot: HuntingSpot) => {
    setEditingSpot(spot);
    setSpotRw(spot.rwNumber || defaultRw);
    setSpotRt(spot.rt || 'Semua RT');
    setSpotName(spot.name);
    setSpotLocation(spot.location);
    setCurrentKg(spot.currentKg);
    setMaxKg(spot.maxKg);
    setStatus(spot.status);
    setBonusNote(spot.bonusNote);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleQuickStatus = (spot: HuntingSpot, newStatus: 'Tersedia' | 'Hampir Penuh' | 'Penuh') => {
    const nextCurrentKg =
      newStatus === 'Penuh'
        ? spot.maxKg
        : newStatus === 'Tersedia' && spot.currentKg >= spot.maxKg
        ? 0
        : spot.currentKg;

    updateHuntingSpot({
      ...spot,
      status: newStatus,
      currentKg: nextCurrentKg,
    });
    setToastMessage(`Status "${spot.name}" diubah menjadi ${newStatus}.`);
    setShowToast(true);
  };

  const handleSave = () => {
    if (!spotName.trim()) {
      setFormError('Nama titik drop point wajib diisi.');
      return;
    }
    if (!spotLocation.trim()) {
      setFormError('Alamat / lokasi drop point wajib diisi.');
      return;
    }
    if (maxKg <= 0) {
      setFormError('Kapasitas maksimal (Kg) harus lebih dari 0.');
      return;
    }

    const finalCurrentKg = status === 'Penuh' ? maxKg : Math.max(0, currentKg);

    if (editingSpot) {
      updateHuntingSpot({
        ...editingSpot,
        rwNumber: currentRole === 'rw' ? defaultRw : spotRw,
        rt: spotRt,
        name: spotName.trim(),
        location: spotLocation.trim(),
        currentKg: finalCurrentKg,
        maxKg,
        status,
        bonusNote: bonusNote.trim() || 'Titik penyetoran botol warga.',
      });
      setToastMessage(`Drop point "${spotName.trim()}" berhasil diperbarui.`);
    } else {
      addHuntingSpot({
        rwNumber: currentRole === 'rw' ? defaultRw : spotRw,
        rt: spotRt,
        name: spotName.trim(),
        location: spotLocation.trim(),
        currentKg: finalCurrentKg,
        maxKg,
        status,
        bonusNote: bonusNote.trim() || 'Titik penyetoran botol warga.',
      });
      setToastMessage(`Drop point baru "${spotName.trim()}" berhasil ditambahkan.`);
    }

    setShowToast(true);
    setIsModalOpen(false);
  };

  const getStatusStyle = (st: HuntingSpot['status']) => {
    if (st === 'Penuh') {
      return { bg: '#FEE2E2', text: '#DC2626', border: '#FCA5A5', progressColor: 'danger' as const };
    }
    if (st === 'Hampir Penuh') {
      return { bg: '#FEF3C7', text: '#B45309', border: '#FCD34D', progressColor: 'warning' as const };
    }
    return { bg: '#DCFCE7', text: '#15803D', border: '#86EFAC', progressColor: 'success' as const };
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ '--background': '#16A34A', color: '#FFFFFF' } as React.CSSProperties}>
          <IonTitle style={{ fontWeight: 'bold', fontSize: '1.15rem' }}>
            Kelola Titik Drop Point {currentRole === 'rw' ? defaultRw : 'RW'}
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding" style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        {/* Header Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1E3A8A 0%, #16A34A 100%)',
            color: '#FFFFFF',
            padding: '18px',
            borderRadius: '16px', 
            marginBottom: '16px',
            boxShadow: '0 4px 12px rgba(22, 163, 74, 0.2)',
          }}
        >
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#DCFCE7', marginBottom: '4px' }}>
            {currentRole === 'operator' ? 'OPERATOR PUSAT • SEMUA RW' : `PENGURUS ${defaultRw}`}
          </div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '1.3rem', fontWeight: 'bold' }}>
            Pengaturan Lokasi & Kapasitas Drop Point
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#E2E8F0', lineHeight: '1.4' }}>
            Atur titik penyetoran khusus untuk warga di {currentRole === 'rw' ? defaultRw : 'masing-masing RW'}. Tandai <strong>Penuh</strong> jika wadah sudah penuh agar warga mendapat pemberitahuan.
          </p>
        </div>

        {/* Operator RW Filter */}
        {currentRole === 'operator' && (
          <div style={{ marginBottom: '14px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#334155', marginBottom: '4px' }}>
              Filter Wilayah RW:
            </label>
            <select
              value={filterRw}
              onChange={(e) => setFilterRw(e.target.value)}
              style={{
                width: '100%',
                minHeight: '46px',
                padding: '8px 12px',
                borderRadius: '10px',
                border: '1.5px solid #CBD5E1',
                fontSize: '14px',
                fontWeight: '700',
                background: '#FFFFFF',
              }}
            >
              <option value="ALL">Semua RW ({huntingSpots.length} Titik)</option>
              {RW_OPTIONS.map((rw) => (
                <option key={rw} value={rw}>
                  {rw}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Add Drop Point Button */}
        <div style={{ marginBottom: '16px' }}>
          <button
            onClick={openAddModal}
            style={{
              width: '100%',
              minHeight: '52px',
              backgroundColor: '#16A34A',
              color: '#FFFFFF',
              borderRadius: '12px',
              border: 'none',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 4px 10px rgba(22, 163, 74, 0.25)',
            }}
          >
            <IonIcon icon={addCircleOutline} style={{ fontSize: '22px' }} />
            <span>+ Tambah Titik Drop Point {currentRole === 'rw' ? defaultRw : ''}</span>
          </button>
        </div>

        {/* Drop Points List */}
        {visibleSpots.length === 0 ? (
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              padding: '32px 20px',
              textAlign: 'center',
              border: '1px dashed #CBD5E1',
            }}
          >
            <IonIcon icon={locationOutline} style={{ fontSize: '42px', color: '#94A3B8' }} />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 'bold', color: '#334155', marginTop: '10px' }}>
              Belum ada titik drop point
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748B', margin: 0 }}>
              Klik tombol hijau di atas untuk menambahkan titik penyetoran pertama di RW ini.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '30px' }}>
            {visibleSpots.map((spot) => {
              const st = getStatusStyle(spot.status);
              return (
                <div
                  key={spot.id}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    border: spot.status === 'Penuh' ? '2px solid #EF4444' : '1px solid #E2E8F0',
                    padding: '16px',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <span
                          style={{
                            background: '#1E3A8A',
                            color: '#FFFFFF',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                          }}
                        >
                          {spot.rwNumber}
                        </span>
                        <span
                          style={{
                            background: '#DBEAFE',
                            color: '#1D4ED8',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 'bold',
                          }}
                        >
                          {spot.rt}
                        </span>
                      </div>
                      <h3 style={{ margin: '0 0 2px 0', fontSize: '1.05rem', fontWeight: '800', color: '#0F172A' }}>
                        {spot.name}
                      </h3>
                      <div style={{ fontSize: '0.88rem', color: '#64748B' }}>
                        📍 {spot.location}
                      </div>
                    </div>

                    <span
                      style={{
                        background: st.bg,
                        color: st.text,
                        border: `1px solid ${st.border}`,
                        padding: '4px 10px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: '800',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {spot.status === 'Penuh' ? 'PENUH' : spot.status}
                    </span>
                  </div>

                  {/* Capacity Bar */}
                  <div style={{ marginTop: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                      <span style={{ color: '#475569', fontWeight: '600' }}>Kapasitas Wadah:</span>
                      <span style={{ fontWeight: '800', color: st.text }}>
                        {spot.currentKg} Kg / {spot.maxKg} Kg ({spot.capacityPercent}%)
                      </span>
                    </div>
                    <IonProgressBar
                      value={spot.capacityPercent / 100}
                      color={st.progressColor}
                      style={{ height: '8px', borderRadius: '4px' }}
                    />
                  </div>

                  {/* Bonus / Full Note */}
                  <div
                    style={{
                      marginTop: '10px',
                      background: spot.status === 'Penuh' ? '#FEF2F2' : '#FEF3C7',
                      borderRadius: '8px',
                      padding: '8px 10px',
                      fontSize: '12px',
                      color: spot.status === 'Penuh' ? '#B91C1C' : '#92400E',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <IonIcon icon={spot.status === 'Penuh' ? warningOutline : sparklesOutline} />
                    <span>{spot.bonusNote}</span>
                  </div>

                  {/* Quick Status & Edit/Delete Actions */}
                  <div
                    style={{
                      marginTop: '12px',
                      paddingTop: '10px',
                      borderTop: '1px solid #F1F5F9',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handleQuickStatus(spot, 'Tersedia')}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: spot.status === 'Tersedia' ? '2px solid #16A34A' : '1px solid #CBD5E1',
                          background: spot.status === 'Tersedia' ? '#DCFCE7' : '#FFFFFF',
                          color: '#15803D',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Tersedia
                      </button>
                      <button
                        onClick={() => handleQuickStatus(spot, 'Hampir Penuh')}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: spot.status === 'Hampir Penuh' ? '2px solid #F59E0B' : '1px solid #CBD5E1',
                          background: spot.status === 'Hampir Penuh' ? '#FEF3C7' : '#FFFFFF',
                          color: '#B45309',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Hampir Penuh
                      </button>
                      <button
                        onClick={() => handleQuickStatus(spot, 'Penuh')}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: spot.status === 'Penuh' ? '2px solid #DC2626' : '1px solid #CBD5E1',
                          background: spot.status === 'Penuh' ? '#FEE2E2' : '#FFFFFF',
                          color: '#DC2626',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                        }}
                      >
                        Tandai Penuh
                      </button>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={() => openEditModal(spot)}
                        style={{
                          padding: '6px 10px',
                          background: '#EFF6FF',
                          border: '1px solid #93C5FD',
                          color: '#1D4ED8',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <IonIcon icon={createOutline} />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => setDeleteId(spot.id)}
                        style={{
                          padding: '6px 10px',
                          background: '#FEF2F2',
                          border: '1px solid #FCA5A5',
                          color: '#DC2626',
                          borderRadius: '8px',
                          fontSize: '12px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <IonIcon icon={trashOutline} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal Add / Edit Drop Point */}
        <IonModal isOpen={isModalOpen} onDidDismiss={() => setIsModalOpen(false)}>
          <div
            style={{
              padding: '24px',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              background: '#FFFFFF',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#0F172A' }}>
                {editingSpot ? 'Edit Titik Drop Point' : 'Tambah Titik Drop Point Baru'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IonIcon icon={closeOutline} style={{ fontSize: '20px' }} />
              </button>
            </div>

            {formError && (
              <div
                style={{
                  background: '#FEE2E2',
                  color: '#DC2626',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  marginBottom: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <IonIcon icon={alertCircleOutline} />
                <span>{formError}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
              {/* RW & RT */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                    Wilayah RW:
                  </label>
                  <select
                    value={spotRw}
                    disabled={currentRole === 'rw'}
                    onChange={(e) => setSpotRw(e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: '46px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      background: currentRole === 'rw' ? '#F1F5F9' : '#FFFFFF',
                    }}
                  >
                    {RW_OPTIONS.map((rw) => (
                      <option key={rw} value={rw}>
                        {rw}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                    Cakupan RT:
                  </label>
                  <select
                    value={spotRt}
                    onChange={(e) => setSpotRt(e.target.value)}
                    style={{
                      width: '100%',
                      minHeight: '46px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      background: '#FFFFFF',
                    }}
                  >
                    {RT_OPTIONS.map((rt) => (
                      <option key={rt} value={rt}>
                        {rt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Spot Name */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                  Nama Titik Drop Point:
                </label>
                <input
                  type="text"
                  value={spotName}
                  onChange={(e) => setSpotName(e.target.value)}
                  placeholder="Contoh: Pos Ronda RT 01 / Balai Warga RW 05"
                  style={{
                    width: '100%',
                    minHeight: '48px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '15px',
                  }}
                />
              </div>

              {/* Spot Location */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                  Alamat / Patokan Lokasi:
                </label>
                <input
                  type="text"
                  value={spotLocation}
                  onChange={(e) => setSpotLocation(e.target.value)}
                  placeholder="Contoh: Jl. Mawar Indah samping Musholla Al-Ikhlas"
                  style={{
                    width: '100%',
                    minHeight: '48px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '15px',
                  }}
                />
              </div>

              {/* Status */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Status Ketersediaan Drop Point:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  {(['Tersedia', 'Hampir Penuh', 'Penuh'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      style={{
                        minHeight: '44px',
                        borderRadius: '8px',
                        border:
                          status === st
                            ? `2px solid ${st === 'Penuh' ? '#DC2626' : st === 'Hampir Penuh' ? '#F59E0B' : '#16A34A'}`
                            : '1px solid #CBD5E1',
                        background:
                          status === st
                            ? st === 'Penuh'
                              ? '#FEE2E2'
                              : st === 'Hampir Penuh'
                              ? '#FEF3C7'
                              : '#DCFCE7'
                            : '#FFFFFF',
                        color: st === 'Penuh' ? '#DC2626' : st === 'Hampir Penuh' ? '#B45309' : '#15803D',
                        fontWeight: '800',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Current Kg & Max Kg */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                    Isi Saat Ini (Kg):
                  </label>
                  <input
                    type="number"
                    value={currentKg}
                    onChange={(e) => setCurrentKg(Number(e.target.value))}
                    style={{
                      width: '100%',
                      minHeight: '48px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '15px',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                    Kapasitas Maksimal (Kg):
                  </label>
                  <input
                    type="number"
                    value={maxKg}
                    onChange={(e) => setMaxKg(Number(e.target.value))}
                    style={{
                      width: '100%',
                      minHeight: '48px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '15px',
                    }}
                  />
                </div>
              </div>

              {/* Bonus / Keterangan Note */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' }}>
                  Keterangan / Catatan untuk Warga:
                </label>
                <textarea
                  rows={2}
                  value={bonusNote}
                  onChange={(e) => setBonusNote(e.target.value)}
                  placeholder="Contoh: Buka 24 jam, atau keterangan jika wadah penuh."
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            </div>

            <div style={{ marginTop: '20px' }}>
              <button
                type="button"
                onClick={handleSave}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  backgroundColor: '#16A34A',
                  color: '#FFFFFF',
                  borderRadius: '12px',
                  border: 'none',
                  fontSize: '1.05rem',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <IonIcon icon={checkmarkCircle} style={{ fontSize: '20px' }} />
                <span>{editingSpot ? 'Simpan Perubahan Drop Point' : 'Simpan Drop Point Baru'}</span>
              </button>
            </div>
          </div>
        </IonModal>

        {/* Delete Alert */}
        <IonAlert
          isOpen={deleteId !== null}
          onDidDismiss={() => setDeleteId(null)}
          header="Hapus Drop Point"
          message="Apakah Anda yakin ingin menghapus titik drop point ini?"
          buttons={[
            { text: 'Batal', role: 'cancel' },
            {
              text: 'Hapus',
              role: 'destructive',
              handler: () => {
                if (deleteId) {
                  deleteHuntingSpot(deleteId);
                  setDeleteId(null);
                  setToastMessage('Titik drop point berhasil dihapus.');
                  setShowToast(true);
                }
              },
            },
          ]}
        />

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          position="bottom"
          color="success"
        />
      </IonContent>
    </IonPage>
  );
};

export default ManageDropPoints;
