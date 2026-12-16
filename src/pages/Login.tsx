import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonRow,
  IonText,
  IonToast,
} from '@ionic/react';
import {
  checkmarkCircleOutline,
  homeOutline,
  lockClosedOutline,
  logInOutline,
  peopleOutline,
  phonePortraitOutline,
  ribbonOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

const Login: React.FC = () => {
  const { loginAsRole, loginWithPhonePin } = useApp();
  const navigate = useNavigate();

  const [phone, setPhone] = useState('081234567890');
  const [pin, setPin] = useState('123456');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastColor, setToastColor] = useState('success');

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim()) {
      setToastMessage('Silakan masukkan nomor HP / WhatsApp Anda');
      setToastColor('warning');
      setShowToast(true);
      return;
    }
    if (pin.length < 4) {
      setToastMessage('PIN minimal 4 - 6 digit angka');
      setToastColor('warning');
      setShowToast(true);
      return;
    }

    const res = loginWithPhonePin(phone, pin);
    if (res.success && res.user) {
      setToastMessage(`Login berhasil! Selamat datang, ${res.user.name}`);
      setToastColor('success');
      setShowToast(true);
      setTimeout(() => {
        navigate('/home');
      }, 350);
    } else {
      setToastMessage(res.message || 'Login gagal. Periksa nomor HP dan PIN Anda.');
      setToastColor('danger');
      setShowToast(true);
    }
  };

  const handleRoleSelect = (role: UserRole, label: string) => {
    loginAsRole(role);
    setToastMessage(`Beralih peran: ${label}`);
    setToastColor('success');
    setShowToast(true);
    setTimeout(() => {
      navigate('/home');
    }, 350);
  };

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding" style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        <IonGrid style={{ maxWidth: '520px', margin: '0 auto', paddingTop: '20px' }}>
          <IonRow>
            <IonCol>
              {/* Header Branding */}
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '76px',
                    height: '76px',
                    borderRadius: '24px',
                    backgroundColor: '#DCFCE7',
                    color: '#16A34A',
                    fontSize: '40px',
                    boxShadow: '0 8px 20px rgba(22, 163, 74, 0.15)',
                    marginBottom: '12px',
                  }}
                >
                  ♻️
                </div>
                <h1
                  style={{
                    fontSize: '28px',
                    fontWeight: '800',
                    color: '#1E293B',
                    margin: '4px 0',
                    letterSpacing: '-0.5px',
                  }}
                >
                  Bottle Hunter
                </h1>
                <p
                  style={{
                    fontSize: '15px',
                    color: '#64748B',
                    margin: '0',
                    fontWeight: '500',
                  }}
                >
                  Bank Sampah Digital & Gerakan Pilah Botol RW 05
                </p>
              </div>

              {/* Form Card */}
              <IonCard
                style={{
                  margin: '0 0 20px 0',
                  borderRadius: '20px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 8px 24px rgba(30, 41, 59, 0.06)',
                  background: '#FFFFFF',
                }}
              >
                <IonCardHeader style={{ paddingBottom: '8px' }}>
                  <IonCardTitle
                    style={{
                      fontSize: '20px',
                      fontWeight: '700',
                      color: '#1E293B',
                    }}
                  >
                    Masuk ke Akun
                  </IonCardTitle>
                  <IonCardSubtitle style={{ color: '#64748B', fontSize: '14px' }}>
                    Gunakan Nomor HP dan PIN yang terdaftar di RW/RT Anda
                  </IonCardSubtitle>
                </IonCardHeader>

                <IonCardContent>
                  <form onSubmit={handleManualLogin}>
                    <div style={{ marginBottom: '16px' }}>
                      <IonLabel
                        style={{
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#334155',
                          display: 'block',
                          marginBottom: '6px',
                        }}
                      >
                        Nomor Handphone / WhatsApp
                      </IonLabel>
                      <IonItem
                        lines="none"
                        style={
                          {
                            '--background': '#F1F5F9',
                            '--border-radius': '12px',
                            '--padding-start': '14px',
                            border: '1px solid #CBD5E1',
                          } as React.CSSProperties
                        }
                      >
                        <IonIcon
                          icon={phonePortraitOutline}
                          slot="start"
                          style={{ color: '#16A34A', fontSize: '20px' }}
                        />
                        <IonInput
                          value={phone}
                          type="tel"
                          placeholder="Contoh: 081234567890"
                          onIonInput={(e) => setPhone(e.detail.value || '')}
                          style={{ fontSize: '16px', fontWeight: '500' }}
                        />
                      </IonItem>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                      <IonLabel
                        style={{
                          fontSize: '14px',
                          fontWeight: '600',
                          color: '#334155',
                          display: 'block',
                          marginBottom: '6px',
                        }}
                      >
                        6-Digit PIN Keamanan
                      </IonLabel>
                      <IonItem
                        lines="none"
                        style={
                          {
                            '--background': '#F1F5F9',
                            '--border-radius': '12px',
                            '--padding-start': '14px',
                            border: '1px solid #CBD5E1',
                          } as React.CSSProperties
                        }
                      >
                        <IonIcon
                          icon={lockClosedOutline}
                          slot="start"
                          style={{ color: '#16A34A', fontSize: '20px' }}
                        />
                        <IonInput
                          value={pin}
                          type="password"
                          inputMode="numeric"
                          maxlength={6}
                          placeholder="Masukkan 6 digit angka"
                          onIonInput={(e) => setPin(e.detail.value || '')}
                          style={{ fontSize: '16px', fontWeight: '500' }}
                        />
                      </IonItem>
                      <p
                        style={{
                          fontSize: '12px',
                          color: '#64748B',
                          marginTop: '6px',
                          marginBottom: '0',
                        }}
                      >
                        Lupa PIN? Hubungi Ketua RT atau Administrator RW Anda
                      </p>
                    </div>

                    <IonButton
                      expand="block"
                      type="submit"
                      color="primary"
                      style={{
                        minHeight: '52px',
                        fontSize: '17px',
                        fontWeight: '700',
                        boxShadow: '0 4px 14px rgba(22, 163, 74, 0.3)',
                      }}
                    >
                      <IonIcon slot="start" icon={logInOutline} />
                      Masuk ke Akun
                    </IonButton>
                  </form>
                </IonCardContent>
              </IonCard>

              {/* Quick Demo Role Switcher (4 Roles) */}
              <div
                style={{
                  background: '#FFFFFF',
                  borderRadius: '20px',
                  padding: '20px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 16px rgba(30, 41, 59, 0.04)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <span style={{ fontSize: '20px' }}>⚡</span>
                  <div>
                    <h3
                      style={{
                        fontSize: '16px',
                        fontWeight: '700',
                        color: '#1E293B',
                        margin: 0,
                      }}
                    >
                      Akses Cepat Mode Presentasi & Uji Coba
                    </h3>
                    <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
                      Pilih salah satu peran untuk simulasi instan tanpa ketik PIN
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {/* 1. Warga Button */}
                  <IonButton
                    expand="block"
                    fill="outline"
                    color="primary"
                    onClick={() => handleRoleSelect('warga', 'Warga (Ibu Siti - RT 03)')}
                    style={
                      {
                        '--border-color': '#16A34A',
                        '--border-width': '2px',
                        background: '#F0FDF4',
                        borderRadius: '12px',
                        textAlign: 'left',
                        minHeight: '54px',
                      } as React.CSSProperties
                    }
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <IonIcon icon={peopleOutline} style={{ fontSize: '22px', color: '#16A34A' }} />
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: '700', color: '#16A34A', fontSize: '15px' }}>
                            1. Masuk sebagai Warga
                          </div>
                          <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500' }}>
                            Ibu Siti Khadijah (RT 03) • 2.450 Poin • Tunjukkan QR
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '12px', color: '#16A34A', fontWeight: 'bold' }}>PILIH →</span>
                    </div>
                  </IonButton>

                  {/* 2. Petugas Button */}
                  <IonButton
                    expand="block"
                    fill="outline"
                    color="warning"
                    onClick={() => handleRoleSelect('petugas', 'Petugas (Karang Taruna)')}
                    style={
                      {
                        '--border-color': '#F59E0B',
                        '--border-width': '2px',
                        background: '#FFFBEB',
                        borderRadius: '12px',
                        textAlign: 'left',
                        minHeight: '54px',
                      } as React.CSSProperties
                    }
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <IonIcon icon={ribbonOutline} style={{ fontSize: '22px', color: '#D97706' }} />
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: '700', color: '#B45309', fontSize: '15px' }}>
                            2. Masuk sebagai Petugas
                          </div>
                          <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500' }}>
                            Budi Santoso (Karang Taruna) • Live QR Scanner & Timbang
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '12px', color: '#B45309', fontWeight: 'bold' }}>PILIH →</span>
                    </div>
                  </IonButton>

                  {/* 3. Pengurus RT Button */}
                  <IonButton
                    expand="block"
                    fill="outline"
                    color="primary"
                    onClick={() => handleRoleSelect('rt', 'Pengurus RT (Pak Hendra - RT 03)')}
                    style={
                      {
                        '--border-color': '#3B82F6',
                        '--border-width': '2px',
                        background: '#EFF6FF',
                        borderRadius: '12px',
                        textAlign: 'left',
                        minHeight: '54px',
                      } as React.CSSProperties
                    }
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <IonIcon icon={homeOutline} style={{ fontSize: '22px', color: '#2563EB' }} />
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: '700', color: '#2563EB', fontSize: '15px' }}>
                            3. Masuk sebagai Pengurus RT
                          </div>
                          <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500' }}>
                            Pak Hendra Pratama (Ketua RT 03) • Kelola Warga & Reset PIN RT
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '12px', color: '#2563EB', fontWeight: 'bold' }}>PILIH →</span>
                    </div>
                  </IonButton>

                  {/* 4. Pengurus RW Button */}
                  <IonButton
                    expand="block"
                    fill="outline"
                    color="dark"
                    onClick={() => handleRoleSelect('rw', 'Pengurus RW (Pak Bambang - RW 05)')}
                    style={
                      {
                        '--border-color': '#1E3A8A',
                        '--border-width': '2px',
                        background: '#EFF6FF',
                        borderRadius: '12px',
                        textAlign: 'left',
                        minHeight: '54px',
                      } as React.CSSProperties
                    }
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '22px', color: '#1E3A8A' }} />
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: '700', color: '#1E3A8A', fontSize: '15px' }}>
                            4. Masuk sebagai Pengurus RW
                          </div>
                          <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500' }}>
                            Pak Bambang (Ketua RW 05) • Stok Sembako, Kas RW & Sedekah
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '12px', color: '#1E3A8A', fontWeight: 'bold' }}>PILIH →</span>
                    </div>
                  </IonButton>

                  {/* 5. Operator Sistem (Admin Pusat) */}
                  <IonButton
                    expand="block"
                    fill="outline"
                    color="dark"
                    onClick={() => handleRoleSelect('operator', 'Operator Sistem (Admin Pusat)')}
                    style={
                      {
                        '--border-color': '#0F172A',
                        '--border-width': '2px',
                        background: '#F8FAFC',
                        borderRadius: '12px',
                        textAlign: 'left',
                        minHeight: '54px',
                      } as React.CSSProperties
                    }
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '6px',
                            background: '#0F172A',
                            color: '#FFFFFF',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '14px',
                            fontWeight: 'bold',
                          }}
                        >
                          ⚙️
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '15px' }}>
                            5. Masuk sebagai Operator Sistem
                          </div>
                          <div style={{ fontSize: '12px', color: '#475569', fontWeight: '500' }}>
                            Admin Pusat • Audit Log Sistem & Kelola Semua Akun
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '12px', color: '#0F172A', fontWeight: 'bold' }}>PILIH →</span>
                    </div>
                  </IonButton>
                </div>
              </div>

              {/* Footer Note */}
              <div style={{ textAlign: 'center', marginTop: '24px', paddingBottom: '30px' }}>
                <IonText color="medium">
                  <p style={{ fontSize: '13px', margin: 0 }}>
                    Inisiatif Lingkungan Bersih & Berdaya Bersama Rukun Warga (RW) 05
                  </p>
                </IonText>
              </div>
            </IonCol>
          </IonRow>
        </IonGrid>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          position="bottom"
          icon={checkmarkCircleOutline}
          color={toastColor}
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;
