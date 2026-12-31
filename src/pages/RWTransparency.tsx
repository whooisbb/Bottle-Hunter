import React, { useState } from 'react';
import {
  IonAlert,
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonModal,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import {
  addCircleOutline,
  alertCircleOutline,
  calendarOutline,
  cameraOutline,
  cashOutline,
  checkmarkCircle,
  closeOutline,
  createOutline,
  heartOutline,
  imageOutline,
  peopleOutline,
  scaleOutline,
  shieldCheckmarkOutline,
  walletOutline,
} from 'ionicons/icons';
import { useApp } from '../context/AppContext';
import { BatchSale, SedekahDistributionReport } from '../types';

export const RWTransparency: React.FC = () => {
  const {
    monthlyLedgers,
    selectedMonth,
    setSelectedMonth,
    availableMonths,
    addLedgerBatch,
    updateLedgerBatch,
    sedekahReports,
    addSedekahReport,
    currentUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'ledger' | 'sedekah'>('ledger');

  // Month for Ledger
  const now = new Date();
  const computedCurrentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthKey = selectedMonth === 'ALL' ? computedCurrentMonthKey : selectedMonth;
  const currentLedger = monthlyLedgers[currentMonthKey] || monthlyLedgers[computedCurrentMonthKey];

  // Modal: Batch Sale Add/Edit
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<BatchSale | null>(null);
  const [batchNo, setBatchNo] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [batchKg, setBatchKg] = useState<number>(100);
  const [batchRevenue, setBatchRevenue] = useState<number>(400000);
  const [batchDate, setBatchDate] = useState(
    new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
  );
  const [batchError, setBatchError] = useState('');

  // Modal: Sedekah Report
  const [isSedekahModalOpen, setIsSedekahModalOpen] = useState(false);
  const [sedekahMonthYear, setSedekahMonthYear] = useState(
    new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
  );
  const [sedekahPoints, setSedekahPoints] = useState<number>(10000);
  const [sedekahBeneficiaries, setSedekahBeneficiaries] = useState<number>(20);
  const [sedekahPackage, setSedekahPackage] = useState(
    '20 Paket Sembako (Beras 2,5 Kg + Minyak 1L + Gula Pasir)'
  );
  const [sedekahNotes, setSedekahNotes] = useState(
    'Penyaluran berjalan lancar di Balai Pertemuan RW 05 dan diantarkan ke rumah warga binaan.'
  );
  const [sedekahPhotoDataUrl, setSedekahPhotoDataUrl] = useState<string>('');
  const [sedekahError, setSedekahError] = useState('');

  // Handle Photo File Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setSedekahError('Ukuran file foto maksimal 2 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setSedekahPhotoDataUrl(reader.result as string);
        setSedekahError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const openAddBatchModal = () => {
    setEditingBatch(null);
    const nextNum = (currentLedger?.batches?.length || 0) + 1;
    setBatchNo(`Batch #${nextNum < 10 ? '0' + nextNum : nextNum}`);
    setPartnerName('Pengepul Mitra Hijau Berseri');
    setBatchKg(120);
    setBatchRevenue(480000);
    setBatchDate(
      new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    );
    setBatchError('');
    setIsBatchModalOpen(true);
  };

  const openEditBatchModal = (batch: BatchSale) => {
    setEditingBatch(batch);
    setBatchNo(batch.batchNo);
    setPartnerName(batch.partnerName);
    setBatchKg(batch.totalKg);
    setBatchRevenue(batch.revenue);
    setBatchDate(batch.date);
    setBatchError('');
    setIsBatchModalOpen(true);
  };

  const handleSaveBatch = () => {
    if (!batchNo.trim()) {
      setBatchError('Nomor batch wajib diisi.');
      return;
    }
    if (batchKg <= 0) {
      setBatchError('Total kg harus lebih dari 0.');
      return;
    }
    if (batchRevenue <= 0) {
      setBatchError('Hasil penjualan rupiah harus lebih dari 0.');
      return;
    }

    const currentMonthObj =
      availableMonths.find((m) => m.key === currentMonthKey) || availableMonths[0];

    if (editingBatch) {
      updateLedgerBatch(currentMonthKey, {
        ...editingBatch,
        batchNo: batchNo.trim(),
        partnerName: partnerName.trim() || 'Pengepul Mitra',
        totalKg: batchKg,
        revenue: batchRevenue,
        date: batchDate,
      });
    } else {
      addLedgerBatch(currentMonthKey, {
        batchNo: batchNo.trim(),
        partnerName: partnerName.trim() || 'Pengepul Mitra',
        totalKg: batchKg,
        revenue: batchRevenue,
        date: batchDate,
        verifiedBy: currentUser.name,
        status: 'Terverifikasi',
        monthKey: currentMonthKey,
        monthLabel: currentMonthObj.label,
      });
    }

    setIsBatchModalOpen(false);
  };

  const handleSaveSedekahReport = () => {
    if (!sedekahMonthYear.trim()) {
      setSedekahError('Periode bulan wajib diisi.');
      return;
    }
    if (sedekahPoints <= 0) {
      setSedekahError('Total poin sedekah harus lebih dari 0.');
      return;
    }
    if (sedekahBeneficiaries <= 0) {
      setSedekahError('Jumlah penerima manfaat harus lebih dari 0.');
      return;
    }
    if (!sedekahPackage.trim()) {
      setSedekahError('Rincian paket sembako wajib diisi.');
      return;
    }

    // Default image if no photo uploaded
    const defaultPhoto =
      'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80';

    addSedekahReport({
      monthYear: sedekahMonthYear.trim(),
      rwNumber: currentUser.rwNumber || 'RW 05',
      totalPointsDistributed: sedekahPoints,
      beneficiaryCount: sedekahBeneficiaries,
      packageSummary: sedekahPackage.trim(),
      notes: sedekahNotes.trim(),
      photoUrl: sedekahPhotoDataUrl || defaultPhoto,
    });

    setIsSedekahModalOpen(false);
    setSedekahPhotoDataUrl('');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ '--background': '#16A34A', color: '#FFFFFF' } as React.CSSProperties}>
          <IonTitle style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
            Transparansi Kas & Sedekah RW
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding" style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        {/* Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1E3A8A 0%, #172554 100%)',
            color: '#FFFFFF',
            padding: '20px',
            borderRadius: '16px',
            marginBottom: '16px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                background: 'rgba(255,255,255,0.15)',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              PENGURUS RW 05
            </span>
            <span style={{ fontSize: '13px', color: '#93C5FD' }}>
              Penanggung Jawab: <strong>{currentUser.name}</strong>
            </span>
          </div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '1.35rem', fontWeight: 'bold' }}>
            Pengelolaan Kas Terbuka & Solidaritas Warga
          </h2>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#BFDBFE', lineHeight: '1.4' }}>
            Setiap Rupiah dari penjualan botol dan sedekah poin warga dicatat transparan dan dapat dilihat oleh seluruh warga.
          </p>
        </div>

        {/* Tab Segment */}
        <div style={{ marginBottom: '16px' }}>
          <IonSegment
            value={activeTab}
            onIonChange={(e) => setActiveTab(e.detail.value as 'ledger' | 'sedekah')}
            style={{
              '--background': '#E2E8F0',
              borderRadius: '12px',
              padding: '4px',
            } as React.CSSProperties}
          >
            <IonSegmentButton
              value="ledger"
              style={{
                '--indicator-color': '#2563EB',
                '--color-checked': '#FFFFFF',
                borderRadius: '8px',
                fontWeight: 'bold',
                minHeight: '46px',
              } as React.CSSProperties}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <IonIcon icon={walletOutline} />
                <span>Kas & Penjualan Botol</span>
              </div>
            </IonSegmentButton>

            <IonSegmentButton
              value="sedekah"
              style={{
                '--indicator-color': '#E11D48',
                '--color-checked': '#FFFFFF',
                borderRadius: '8px',
                fontWeight: 'bold',
                minHeight: '46px',
              } as React.CSSProperties}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <IonIcon icon={heartOutline} />
                <span>Dokumentasi Sedekah ({sedekahReports.length})</span>
              </div>
            </IonSegmentButton>
          </IonSegment>
        </div>

        {/* TAB 1: LEDGER */}
        {activeTab === 'ledger' && (
          <div>
            {/* Month Filter Selector */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: '12px',
                padding: '12px 16px',
                border: '1.5px solid #CBD5E1',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <IonIcon icon={calendarOutline} style={{ fontSize: '20px', color: '#2563EB' }} />
                <span style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#1E293B' }}>
                  Pilih Periode Bulan:
                </span>
              </div>
              <select
                value={currentMonthKey}
                onChange={(e) => setSelectedMonth(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #94A3B8',
                  fontSize: '0.95rem',
                  fontWeight: 'bold',
                  color: '#1E293B',
                  background: '#F8FAFC',
                }}
              >
                {availableMonths.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Monthly Overview Card */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                padding: '18px',
                marginBottom: '16px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#0F172A', marginBottom: '12px' }}>
                Ringkasan Kas RW • {currentLedger?.month || 'Bulan Berjalan'}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                <div style={{ background: '#EFF6FF', padding: '14px', borderRadius: '12px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#1D4ED8', fontWeight: 'bold' }}>
                    Total Botol Terkumpul
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#1E40AF', marginTop: '4px' }}>
                    {currentLedger?.totalKgCollected || 0} Kg
                  </div>
                </div>

                <div style={{ background: '#DCFCE7', padding: '14px', borderRadius: '12px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#15803D', fontWeight: 'bold' }}>
                    Total Pendapatan Kas
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#166534', marginTop: '4px' }}>
                    Rp {(currentLedger?.totalRevenue || 0).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Allocations breakdown */}
              <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '8px' }}>
                Alokasi Pembagian Kas (Otomatis Sesuai Aturan RW):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    background: '#F8FAFC',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                  }}
                >
                  <div>
                    <strong>Sembako & Poin Warga (70%)</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      Modal stok sembako & pencairan poin warga
                    </div>
                  </div>
                  <span style={{ fontWeight: 'bold', color: '#16A34A', fontSize: '1rem' }}>
                    Rp {(currentLedger?.allocations?.sembakoAndPoints?.amount || 0).toLocaleString('id-ID')}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    background: '#F8FAFC',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                  }}
                >
                  <div>
                    <strong>Insentif Karang Taruna (20%)</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      Bensin & uang lelah relawan jemput botol
                    </div>
                  </div>
                  <span style={{ fontWeight: 'bold', color: '#F59E0B', fontSize: '1rem' }}>
                    Rp {(currentLedger?.allocations?.officerIncentive?.amount || 0).toLocaleString('id-ID')}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 12px',
                    background: '#F8FAFC',
                    borderRadius: '8px',
                    fontSize: '0.9rem',
                  }}
                >
                  <div>
                    <strong>Kas Lingkungan RW (10%)</strong>
                    <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                      Beli karung baru, timbangan & perawatan
                    </div>
                  </div>
                  <span style={{ fontWeight: 'bold', color: '#2563EB', fontSize: '1rem' }}>
                    Rp {(currentLedger?.allocations?.operationalRW?.amount || 0).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {/* Button: Add Batch */}
            <div style={{ marginBottom: '16px' }}>
              <button
                onClick={openAddBatchModal}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  backgroundColor: '#2563EB',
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
                  boxShadow: '0 4px 10px rgba(37,99,235,0.2)',
                }}
              >
                <IonIcon icon={addCircleOutline} style={{ fontSize: '22px' }} />
                <span>+ Catat Penjualan Batch Baru</span>
              </button>
            </div>

            {/* List of Batches */}
            <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#0F172A', marginBottom: '12px' }}>
              Riwayat Penjualan ke Pengepul ({currentLedger?.batches?.length || 0} Batch)
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingBottom: '30px' }}>
              {(currentLedger?.batches || []).map((batch) => (
                <div
                  key={batch.id}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    padding: '16px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span
                          style={{
                            background: '#EFF6FF',
                            color: '#1D4ED8',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                          }}
                        >
                          {batch.batchNo}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: '#64748B' }}>{batch.date}</span>
                      </div>
                      <h4 style={{ margin: '0 0 2px 0', fontSize: '1.05rem', fontWeight: 'bold', color: '#1E293B' }}>
                        {batch.partnerName}
                      </h4>
                      <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                        Total Timbangan: <strong>{batch.totalKg} Kg</strong> • Diverifikasi oleh: {batch.verifiedBy}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.15rem', fontWeight: 'bold', color: '#16A34A' }}>
                        Rp {batch.revenue.toLocaleString('id-ID')}
                      </div>
                      <button
                        onClick={() => openEditBatchModal(batch)}
                        style={{
                          marginTop: '6px',
                          padding: '5px 10px',
                          background: '#F1F5F9',
                          border: '1px solid #CBD5E1',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          color: '#2563EB',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <IonIcon icon={createOutline} />
                        <span>Edit</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SEDEKAH DOCUMENTATION */}
        {activeTab === 'sedekah' && (
          <div>
            {/* Sedekah Summary Card */}
            <div
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #E2E8F0',
                padding: '18px',
                marginBottom: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                <IonIcon icon={heartOutline} style={{ color: '#E11D48', fontSize: '22px' }} />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#0F172A' }}>
                  Laporan Solidaritas & Sedekah Poin RW
                </h3>
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem', color: '#64748B', lineHeight: '1.45' }}>
                Dokumentasikan penyaluran paket sembako untuk lansia dhuafa dan keluarga prasejahtera yang dibiayai dari poin sedekah botol warga.
              </p>
            </div>

            {/* Button: Publish Report */}
            <div style={{ marginBottom: '16px' }}>
              <button
                onClick={() => {
                  setSedekahError('');
                  setIsSedekahModalOpen(true);
                }}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  backgroundColor: '#E11D48',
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
                  boxShadow: '0 4px 10px rgba(225,29,72,0.2)',
                }}
              >
                <IonIcon icon={addCircleOutline} style={{ fontSize: '22px' }} />
                <span>+ Publikasikan Dokumentasi Penyaluran Baru</span>
              </button>
            </div>

            {/* Reports List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '30px' }}>
              {sedekahReports.map((report) => (
                <div
                  key={report.id}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                  }}
                >
                  {/* Photo Banner */}
                  {report.photoUrl && (
                    <div style={{ width: '100%', height: '180px', overflow: 'hidden', position: 'relative' }}>
                      <img
                        src={report.photoUrl}
                        alt="Dokumentasi Penyaluran Sembako"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          bottom: '10px',
                          left: '10px',
                          background: 'rgba(0,0,0,0.65)',
                          color: '#FFFFFF',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                        }}
                      >
                        {report.monthYear}
                      </div>
                    </div>
                  )}

                  <div style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span
                        style={{
                          background: '#FFE4E6',
                          color: '#BE123C',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                        }}
                      >
                        {report.totalPointsDistributed.toLocaleString('id-ID')} Poin Disalurkan
                      </span>
                      <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                        {report.publishedAt}
                      </span>
                    </div>

                    <h4 style={{ margin: '0 0 6px 0', fontSize: '1.15rem', fontWeight: 'bold', color: '#0F172A' }}>
                      {report.packageSummary}
                    </h4>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.9rem',
                        color: '#475569',
                        marginBottom: '10px',
                      }}
                    >
                      <IonIcon icon={peopleOutline} style={{ color: '#E11D48' }} />
                      <span>
                        Penerima Manfaat: <strong>{report.beneficiaryCount} Lansia & Keluarga Prasejahtera</strong>
                      </span>
                    </div>

                    <p style={{ margin: '0 0 12px 0', fontSize: '0.92rem', color: '#334155', lineHeight: '1.45' }}>
                      {report.notes}
                    </p>

                    <div
                      style={{
                        paddingTop: '10px',
                        borderTop: '1px solid #F1F5F9',
                        fontSize: '0.8rem',
                        color: '#64748B',
                      }}
                    >
                      Dipublikasikan oleh: <strong>{report.publishedBy}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODAL: Input / Edit Batch Sale */}
        <IonModal isOpen={isBatchModalOpen} onDidDismiss={() => setIsBatchModalOpen(false)}>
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
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold', color: '#0F172A' }}>
                {editingBatch ? 'Edit Penjualan Batch' : 'Catat Penjualan Batch Baru'}
              </h2>
              <button
                onClick={() => setIsBatchModalOpen(false)}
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

            {batchError && (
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
                <span>{batchError}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Nomor Batch:
                </label>
                <input
                  type="text"
                  value={batchNo}
                  onChange={(e) => setBatchNo(e.target.value)}
                  placeholder="Contoh: Batch #14"
                  style={{
                    width: '100%',
                    minHeight: '48px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Nama Mitra Pengepul / Pabrik Daur Ulang:
                </label>
                <input
                  type="text"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="Contoh: Pengepul Mitra Hijau Berseri"
                  style={{
                    width: '100%',
                    minHeight: '48px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                    Total Berat (Kg):
                  </label>
                  <input
                    type="number"
                    value={batchKg || ''}
                    onChange={(e) => setBatchKg(Number(e.target.value))}
                    placeholder="120"
                    style={{
                      width: '100%',
                      minHeight: '48px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '1rem',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                    Hasil Penjualan (Rp):
                  </label>
                  <input
                    type="number"
                    value={batchRevenue || ''}
                    onChange={(e) => setBatchRevenue(Number(e.target.value))}
                    placeholder="480000"
                    style={{
                      width: '100%',
                      minHeight: '48px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '1rem',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Tanggal Transaksi:
                </label>
                <input
                  type="text"
                  value={batchDate}
                  onChange={(e) => setBatchDate(e.target.value)}
                  placeholder="21 Nov 2026"
                  style={{
                    width: '100%',
                    minHeight: '48px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '1rem',
                  }}
                />
              </div>
            </div>

            <div style={{ marginTop: '20px' }}>
              <button
                type="button"
                onClick={handleSaveBatch}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  backgroundColor: '#2563EB',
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
                <span>{editingBatch ? 'Simpan Perubahan Batch' : 'Simpan Batch Penjualan'}</span>
              </button>
            </div>
          </div>
        </IonModal>

        {/* MODAL: Sedekah Distribution Report */}
        <IonModal isOpen={isSedekahModalOpen} onDidDismiss={() => setIsSedekahModalOpen(false)}>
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
              <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold', color: '#0F172A' }}>
                Publikasikan Laporan Sedekah
              </h2>
              <button
                onClick={() => setIsSedekahModalOpen(false)}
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

            {sedekahError && (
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
                <span>{sedekahError}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Periode Bulan & Tahun:
                </label>
                <input
                  type="text"
                  value={sedekahMonthYear}
                  onChange={(e) => setSedekahMonthYear(e.target.value)}
                  placeholder="Contoh: November 2026"
                  style={{
                    width: '100%',
                    minHeight: '48px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                    Total Poin Disalurkan:
                  </label>
                  <input
                    type="number"
                    value={sedekahPoints || ''}
                    onChange={(e) => setSedekahPoints(Number(e.target.value))}
                    placeholder="10000"
                    style={{
                      width: '100%',
                      minHeight: '48px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '1rem',
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                    Jumlah Penerima (Orang):
                  </label>
                  <input
                    type="number"
                    value={sedekahBeneficiaries || ''}
                    onChange={(e) => setSedekahBeneficiaries(Number(e.target.value))}
                    placeholder="20"
                    style={{
                      width: '100%',
                      minHeight: '48px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      border: '1.5px solid #CBD5E1',
                      fontSize: '1rem',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Rincian Paket Bantuan:
                </label>
                <input
                  type="text"
                  value={sedekahPackage}
                  onChange={(e) => setSedekahPackage(e.target.value)}
                  placeholder="Contoh: 20 Paket Sembako (Beras 2,5 Kg + Minyak 1L)"
                  style={{
                    width: '100%',
                    minHeight: '48px',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '1rem',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Catatan & Cerita Penyaluran:
                </label>
                <textarea
                  rows={3}
                  value={sedekahNotes}
                  onChange={(e) => setSedekahNotes(e.target.value)}
                  placeholder="Tuliskan bagaimana penyaluran bantuan berlangsung..."
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '0.95rem',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Upload Foto Kegiatan */}
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Unggah Foto Kegiatan Penyaluran:
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1.5px dashed #CBD5E1',
                    background: '#F8FAFC',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                  }}
                />
                {sedekahPhotoDataUrl && (
                  <div style={{ marginTop: '10px', borderRadius: '8px', overflow: 'hidden', height: '140px' }}>
                    <img
                      src={sedekahPhotoDataUrl}
                      alt="Pratinjau Foto"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginTop: '20px' }}>
              <button
                type="button"
                onClick={handleSaveSedekahReport}
                style={{
                  width: '100%',
                  minHeight: '52px',
                  backgroundColor: '#E11D48',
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
                <span>Publikasikan ke Warga</span>
              </button>
            </div>
          </div>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default RWTransparency;
