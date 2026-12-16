import React, { useMemo, useState } from 'react';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonPage,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import {
  checkmarkCircle,
  clipboardOutline,
  cubeOutline,
  filterOutline,
  heartOutline,
  keyOutline,
  locationOutline,
  personCircleOutline,
  scaleOutline,
  searchOutline,
  timeOutline,
  walletOutline,
} from 'ionicons/icons';
import { useApp } from '../context/AppContext';
import { AuditActionType, AuditLogEntry, UserRole } from '../types';

export const AuditLog: React.FC = () => {
  const { auditLogs, currentUser } = useApp();
  const [selectedAction, setSelectedAction] = useState<string>('ALL');
  const [selectedRole, setSelectedRole] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      // Filter action
      if (selectedAction !== 'ALL' && log.actionType !== selectedAction) {
        return false;
      }
      // Filter role
      if (selectedRole !== 'ALL' && log.actorRole !== selectedRole) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchActor = log.actorName.toLowerCase().includes(q);
        const matchDesc = log.description.toLowerCase().includes(q);
        const matchRw = (log.rwNumber || '').toLowerCase().includes(q);
        const matchRt = (log.rtNumber || '').toLowerCase().includes(q);
        if (!matchActor && !matchDesc && !matchRw && !matchRt) {
          return false;
        }
      }
      return true;
    });
  }, [auditLogs, selectedAction, selectedRole, searchQuery]);

  const getActionBadge = (type: AuditActionType) => {
    switch (type) {
      case 'PENIMBANGAN':
        return {
          label: 'Timbang Botol',
          color: 'success',
          icon: scaleOutline,
          bg: '#DCFCE7',
          textColor: '#15803D',
        };
      case 'EDIT_SEMBAKO':
        return {
          label: 'Stok Sembako',
          color: 'warning',
          icon: cubeOutline,
          bg: '#FEF3C7',
          textColor: '#B45309',
        };
      case 'EDIT_TRANSPARANSI':
        return {
          label: 'Kas & Transparansi',
          color: 'primary',
          icon: walletOutline,
          bg: '#DBEAFE',
          textColor: '#1D4ED8',
        };
      case 'KELOLA_AKUN':
        return {
          label: 'Kelola Akun / PIN',
          color: 'tertiary',
          icon: keyOutline,
          bg: '#F3E8FF',
          textColor: '#7E22CE',
        };
      case 'DOKUMENTASI_SEDEKAH':
        return {
          label: 'Dokumentasi Sedekah',
          color: 'danger',
          icon: heartOutline,
          bg: '#FFE4E6',
          textColor: '#BE123C',
        };
      case 'EDIT_DROP_POINT':
        return {
          label: 'Drop Point RW',
          color: 'success',
          icon: locationOutline,
          bg: '#ECFDF5',
          textColor: '#047857',
        };
      default:
        return {
          label: 'Aktivitas',
          color: 'medium',
          icon: clipboardOutline,
          bg: '#F3F4F6',
          textColor: '#4B5563',
        };
    }
  };

  const stats = useMemo(() => {
    const weighing = auditLogs.filter((l) => l.actionType === 'PENIMBANGAN').length;
    const accounts = auditLogs.filter((l) => l.actionType === 'KELOLA_AKUN').length;
    const sembako = auditLogs.filter((l) => l.actionType === 'EDIT_SEMBAKO').length;
    const ledger = auditLogs.filter((l) => l.actionType === 'EDIT_TRANSPARANSI').length;
    return { weighing, accounts, sembako, ledger, total: auditLogs.length };
  }, [auditLogs]);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ '--background': '#16A34A', color: '#FFFFFF' } as React.CSSProperties}>
          <IonTitle style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
            Log Aktivitas Sistem
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding" style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        {/* Header Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
            color: '#FFFFFF',
            padding: '20px',
            borderRadius: '16px',
            marginBottom: '16px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.1)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span
              style={{
                background: 'rgba(255,255,255,0.15)',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 'bold',
                letterSpacing: '0.5px',
              }}
            >
              AUDIT & TRANSPARANSI SISTEM
            </span>
            <span style={{ fontSize: '13px', color: '#94A3B8' }}>
              Diakses oleh: <strong>{currentUser.name}</strong>
            </span>
          </div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '1.4rem', fontWeight: 'bold' }}>
            Rekam Jejak Aktivitas Lapangan & Pengurus
          </h2>
          <p style={{ margin: 0, fontSize: '0.95rem', color: '#CBD5E1', lineHeight: '1.4' }}>
            Seluruh transaksi penimbangan botol, pembaruan stok sembako, pembukuan kas, serta pengelolaan akun tercatat secara otomatis.
          </p>

          {/* Quick Metrics */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '10px',
              marginTop: '16px',
            }}
          >
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                padding: '10px',
                borderRadius: '10px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Total Log</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#38BDF8' }}>
                {stats.total}
              </div>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                padding: '10px',
                borderRadius: '10px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Penimbangan</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#4ADE80' }}>
                {stats.weighing}
              </div>
            </div>
            <div
              style={{
                background: 'rgba(255,255,255,0.08)',
                padding: '10px',
                borderRadius: '10px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Akun & PIN</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#FACC15' }}>
                {stats.accounts}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Controls Card */}
        <IonCard
          style={{
            margin: '0 0 16px 0',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            boxShadow: 'none',
          }}
        >
          <IonCardContent style={{ padding: '14px' }}>
            <div style={{ marginBottom: '12px' }}>
              <IonSearchbar
                value={searchQuery}
                onIonInput={(e) => setSearchQuery(e.detail.value || '')}
                placeholder="Cari nama aktor, warga, atau rincian..."
                style={{
                  '--background': '#FFFFFF',
                  '--border-radius': '10px',
                  '--box-shadow': 'none',
                  border: '1.5px solid #CBD5E1',
                  borderRadius: '10px',
                  padding: 0,
                } as React.CSSProperties}
              />
            </div>

            {/* Filter by Action Type Chips */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                Jenis Aktivitas:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {[
                  { key: 'ALL', label: 'Semua Aktivitas' },
                  { key: 'PENIMBANGAN', label: 'Timbang Botol' },
                  { key: 'EDIT_SEMBAKO', label: 'Stok Sembako' },
                  { key: 'EDIT_TRANSPARANSI', label: 'Kas RW' },
                  { key: 'KELOLA_AKUN', label: 'Akun & PIN' },
                  { key: 'DOKUMENTASI_SEDEKAH', label: 'Sedekah' },
                  { key: 'EDIT_DROP_POINT', label: 'Drop Point' },
                ].map((act) => {
                  const isActive = selectedAction === act.key;
                  return (
                    <button
                      key={act.key}
                      onClick={() => setSelectedAction(act.key)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        border: isActive ? '2px solid #16A34A' : '1px solid #CBD5E1',
                        background: isActive ? '#DCFCE7' : '#FFFFFF',
                        color: isActive ? '#15803D' : '#475569',
                        fontSize: '0.85rem',
                        fontWeight: isActive ? 'bold' : 'normal',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {act.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter by Role */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', minWidth: '85px' }}>
                Peran Aktor:
              </div>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  color: '#1E293B',
                  background: '#FFFFFF',
                }}
              >
                <option value="ALL">Semua Peran (Operator, RW, RT, Petugas)</option>
                <option value="petugas">Petugas Karang Taruna</option>
                <option value="rw">Pengurus RW</option>
                <option value="rt">Pengurus RT</option>
                <option value="operator">Operator Sistem</option>
              </select>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Results Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
            padding: '0 4px',
          }}
        >
          <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#0F172A' }}>
            Daftar Log ({filteredLogs.length} Aktivitas)
          </div>
          {(selectedAction !== 'ALL' || selectedRole !== 'ALL' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedAction('ALL');
                setSelectedRole('ALL');
                setSearchQuery('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#2563EB',
                fontSize: '0.85rem',
                fontWeight: 'bold',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Reset Filter
            </button>
          )}
        </div>

        {/* Log Entries List */}
        {filteredLogs.length === 0 ? (
          <div
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              padding: '40px 20px',
              textAlign: 'center',
              border: '1px dashed #CBD5E1',
            }}
          >
            <IonIcon icon={clipboardOutline} style={{ fontSize: '48px', color: '#94A3B8' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#334155', marginTop: '12px' }}>
              Tidak ada catatan aktivitas
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748B', margin: '4px 0 0 0' }}>
              Tidak ditemukan aktivitas yang cocok dengan filter atau kata kunci pencarian.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '30px' }}>
            {filteredLogs.map((log) => {
              const badge = getActionBadge(log.actionType);
              return (
                <div
                  key={log.id}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                    padding: '16px',
                  }}
                >
                  {/* Top row: badge + timestamp */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '8px',
                      flexWrap: 'wrap',
                      gap: '6px',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: badge.bg,
                        color: badge.textColor,
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                      }}
                    >
                      <IonIcon icon={badge.icon} style={{ fontSize: '14px' }} />
                      <span>{badge.label}</span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '0.8rem',
                        color: '#64748B',
                      }}
                    >
                      <IonIcon icon={timeOutline} style={{ fontSize: '13px' }} />
                      <span>{log.timestamp}</span>
                    </div>
                  </div>

                  {/* Actor info */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '8px',
                      padding: '6px 10px',
                      background: '#F8FAFC',
                      borderRadius: '8px',
                    }}
                  >
                    <IonIcon icon={personCircleOutline} style={{ fontSize: '18px', color: '#475569' }} />
                    <div style={{ fontSize: '0.85rem', color: '#334155' }}>
                      Dilakukan oleh:{' '}
                      <strong style={{ color: '#0F172A' }}>{log.actorName}</strong>{' '}
                      <span
                        style={{
                          background: '#E2E8F0',
                          color: '#334155',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                          marginLeft: '4px',
                        }}
                      >
                        {log.actorRole.toUpperCase()}
                      </span>
                      {log.rwNumber && (
                        <span style={{ color: '#64748B', marginLeft: '6px', fontSize: '0.8rem' }}>
                          • {log.rwNumber} {log.rtNumber ? `/ ${log.rtNumber}` : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div
                    style={{
                      fontSize: '0.95rem',
                      lineHeight: '1.45',
                      color: '#1E293B',
                      fontWeight: '500',
                    }}
                  >
                    {log.description}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default AuditLog;
