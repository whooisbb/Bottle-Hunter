import {
  IonBadge,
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
  IonPage,
  IonProgressBar,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonText,
  IonToolbar,
} from '@ionic/react';
import {
  calendarOutline,
  cashOutline,
  documentTextOutline,
  earthOutline,
  pieChartOutline,
  scaleOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const Ledger: React.FC = () => {
  const { monthlyLedgers, selectedMonth, setSelectedMonth, availableMonths } = useApp();

  // Local state or synchronize with app selected month
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const activeMonthKey = selectedMonth === 'ALL' ? currentMonthKey : selectedMonth;
  const currentLedger = monthlyLedgers[activeMonthKey] || monthlyLedgers[currentMonthKey];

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
                <IonIcon icon={pieChartOutline} />
              </div>
              <div>
                <h1 style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                  Transparansi Kas RW 05
                </h1>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  Siklus Sirkular Ekonomi & Penjualan Botol ke Pengepul
                </p>
              </div>
            </div>

            {/* Month Filter Dropdown */}
            <div
              style={{
                background: '#F1F5F9',
                borderRadius: '10px',
                border: '1px solid #CBD5E1',
                padding: '2px 8px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <IonIcon icon={calendarOutline} style={{ color: '#16A34A', fontSize: '16px' }} />
              <IonSelect
                value={activeMonthKey}
                interface="popover"
                onIonChange={(e) => setSelectedMonth(e.detail.value)}
                style={
                  {
                    fontSize: '12px',
                    fontWeight: '700',
                    color: '#1E293B',
                    '--padding-start': '2px',
                    '--padding-end': '2px',
                  } as React.CSSProperties
                }
              >
                {availableMonths
                  .filter((m) => m.key !== 'ALL')
                  .map((opt) => (
                    <IonSelectOption key={opt.key} value={opt.key}>
                      {opt.label}
                    </IonSelectOption>
                  ))}
              </IonSelect>
            </div>
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        <IonGrid style={{ maxWidth: '640px', margin: '0 auto', padding: '12px 10px 40px' }}>
          {/* Educational Banner: Circular Economy */}
          <div
            style={{
              background: 'linear-gradient(135deg, #15803D 0%, #16A34A 100%)',
              color: '#FFFFFF',
              borderRadius: '16px',
              padding: '16px',
              margin: '0 4px 16px',
              boxShadow: '0 6px 16px rgba(22, 163, 74, 0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <IonIcon icon={earthOutline} style={{ fontSize: '20px' }} />
              <span style={{ fontSize: '14px', fontWeight: '800' }}>
                Dari Botol Plastik Menjadi Beras & Kas Warga
              </span>
            </div>
            <p style={{ fontSize: '13px', margin: 0, opacity: 0.95, lineHeight: 1.4 }}>
              Setiap botol yang warga kumpulkan dijual secara transparan ke pabrik daur ulang mitra
              RW. Seluruh dana kembali 100% untuk kesejahteraan warga dan operasional lingkungan!
            </p>
          </div>

          {/* Month Indicator Banner */}
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '8px 14px',
              margin: '0 4px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '13px',
            }}
          >
            <span style={{ color: '#64748B', fontWeight: '600' }}>Menampilkan Laporan Bulan:</span>
            <span style={{ fontWeight: '800', color: '#16A34A' }}>{currentLedger.month}</span>
          </div>

          {/* Summary Metrics Cards */}
          <div style={{ margin: '0 4px 18px' }}>
            <IonGrid className="ion-no-padding">
              <IonRow>
                <IonCol size="6" style={{ paddingRight: '6px' }}>
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '16px',
                      padding: '16px 14px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 2px 8px rgba(30, 41, 59, 0.04)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748B' }}>
                      <IonIcon icon={scaleOutline} style={{ fontSize: '18px', color: '#16A34A' }} />
                      <span style={{ fontSize: '12px', fontWeight: '600' }}>Total Terkumpul</span>
                    </div>
                    <div
                      style={{
                        fontSize: '28px',
                        fontWeight: '800',
                        color: '#16A34A',
                        margin: '6px 0 2px',
                        letterSpacing: '-0.5px',
                      }}
                    >
                      {currentLedger.totalKgCollected}{' '}
                      <span style={{ fontSize: '16px', fontWeight: '600' }}>Kg</span>
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Bulan {currentLedger.month}</div>
                  </div>
                </IonCol>

                <IonCol size="6" style={{ paddingLeft: '6px' }}>
                  <div
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '16px',
                      padding: '16px 14px',
                      border: '1px solid #E2E8F0',
                      boxShadow: '0 2px 8px rgba(30, 41, 59, 0.04)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748B' }}>
                      <IonIcon icon={cashOutline} style={{ fontSize: '18px', color: '#D97706' }} />
                      <span style={{ fontSize: '12px', fontWeight: '600' }}>Hasil Penjualan</span>
                    </div>
                    <div
                      style={{
                        fontSize: '22px',
                        fontWeight: '800',
                        color: '#D97706',
                        margin: '6px 0 2px',
                        letterSpacing: '-0.5px',
                      }}
                    >
                      Rp{currentLedger.totalRevenue.toLocaleString('id-ID')}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>Dari Mitra Daur Ulang</div>
                  </div>
                </IonCol>
              </IonRow>
            </IonGrid>
          </div>

          {/* Visual Fund Allocation Breakdown */}
          <IonCard
            style={{
              borderRadius: '20px',
              border: '1px solid #E2E8F0',
              background: '#FFFFFF',
              boxShadow: '0 4px 16px rgba(30, 41, 59, 0.05)',
              margin: '0 4px 20px',
            }}
          >
            <IonCardHeader style={{ paddingBottom: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <IonIcon icon={pieChartOutline} style={{ color: '#16A34A', fontSize: '20px' }} />
                <IonCardTitle style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B' }}>
                  Alokasi Dana Penjualan RW 05
                </IonCardTitle>
              </div>
              <IonCardSubtitle style={{ color: '#64748B', fontSize: '13px' }}>
                Aturan baku musyawarah warga RW 05: 70% - 20% - 10%
              </IonCardSubtitle>
            </IonCardHeader>

            <IonCardContent>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* 70% Sembako */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '4px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          background: '#16A34A',
                          display: 'inline-block',
                        }}
                      />
                      <span style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                        70% Stok Sembako & Poin Warga
                      </span>
                    </div>
                    <span style={{ fontWeight: '800', fontSize: '14px', color: '#16A34A' }}>
                      Rp{currentLedger.allocations.sembakoAndPoints.amount.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <IonProgressBar
                    value={0.7}
                    color="success"
                    style={{ height: '8px', borderRadius: '4px' }}
                  />
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                    {currentLedger.allocations.sembakoAndPoints.description}
                  </div>
                </div>

                {/* 20% Insentif Petugas */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '4px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          background: '#F59E0B',
                          display: 'inline-block',
                        }}
                      />
                      <span style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                        20% Insentif Karang Taruna
                      </span>
                    </div>
                    <span style={{ fontWeight: '800', fontSize: '14px', color: '#D97706' }}>
                      Rp{currentLedger.allocations.officerIncentive.amount.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <IonProgressBar
                    value={0.2}
                    color="warning"
                    style={{ height: '8px', borderRadius: '4px' }}
                  />
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                    {currentLedger.allocations.officerIncentive.description}
                  </div>
                </div>

                {/* 10% Operasional RW */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '4px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          background: '#64748B',
                          display: 'inline-block',
                        }}
                      />
                      <span style={{ fontWeight: '700', fontSize: '14px', color: '#1E293B' }}>
                        10% Kas Operasional Lingkungan RW
                      </span>
                    </div>
                    <span style={{ fontWeight: '800', fontSize: '14px', color: '#475569' }}>
                      Rp{currentLedger.allocations.operationalRW.amount.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <IonProgressBar
                    value={0.1}
                    color="medium"
                    style={{ height: '8px', borderRadius: '4px' }}
                  />
                  <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                    {currentLedger.allocations.operationalRW.description}
                  </div>
                </div>
              </div>
            </IonCardContent>
          </IonCard>

          {/* Verified Batch Sales History */}
          <div style={{ margin: '0 4px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <IonIcon icon={documentTextOutline} style={{ color: '#16A34A', fontSize: '20px' }} />
                <h3 style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                  Riwayat Pengiriman ke Pengepul ({currentLedger.month})
                </h3>
              </div>
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#16A34A' }}>
                {currentLedger.batches.length} Batch Selesai
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentLedger.batches.map((batch) => (
                <IonCard
                  key={batch.id}
                  style={{
                    margin: 0,
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                  }}
                >
                  <IonCardContent style={{ padding: '14px 16px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '15px', fontWeight: '800', color: '#1E293B' }}>
                            {batch.batchNo}
                          </span>
                          <span
                            style={{
                              background: '#DCFCE7',
                              color: '#15803D',
                              fontSize: '11px',
                              fontWeight: '700',
                              padding: '2px 8px',
                              borderRadius: '6px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <IonIcon icon={shieldCheckmarkOutline} />
                            {batch.status}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: '13px',
                            color: '#475569',
                            marginTop: '4px',
                            fontWeight: '600',
                          }}
                        >
                          Mitra: {batch.partnerName}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                          Tanggal: {batch.date} • Diverifikasi oleh: {batch.verifiedBy}
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '16px', fontWeight: '800', color: '#16A34A' }}>
                          Rp{batch.revenue.toLocaleString('id-ID')}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>
                          {batch.totalKg} Kg Botol
                        </div>
                      </div>
                    </div>
                  </IonCardContent>
                </IonCard>
              ))}
            </div>
          </div>

          {/* Footer Transparency Quote */}
          <div style={{ textAlign: 'center', marginTop: '24px', paddingBottom: '20px' }}>
            <IonText color="medium">
              <p style={{ fontSize: '12px', lineHeight: '1.5' }}>
                Laporan kas ini diperbarui otomatis setiap batch selesai ditimbang dan divalidasi oleh
                Bendahara & Ketua RW 05.
              </p>
            </IonText>
          </div>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Ledger;
