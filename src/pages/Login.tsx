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
  settingsOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

/* Ubah ke false untuk menyembunyikan semua tombol masuk tanpa PIN (mode demo) */
const SHOW_DEMO_LOGIN = true;

interface DemoRole {
  role: UserRole;
  title: string;
  description: string;
  toast: string;
  icon: string;
  color: string; // warna tombol Ionic
  accent: string; // warna garis dan teks
  bg: string; // warna latar tombol
}

const DEMO_ROLES: DemoRole[] = [
  {
    role: 'warga',
    title: 'Masuk sebagai Warga (Demo)',
    description: 'Ibu Siti Khadijah (RT 03) • 2.450 Poin • Tunjukkan QR',
    toast: 'Warga (Ibu Siti - RT 03)',
    icon: peopleOutline,
    color: 'primary',
    accent: '#16A34A',
    bg: '#F0FDF4',
  },
  {
    role: 'petugas',
    title: 'Masuk sebagai Petugas (Demo)',
    description: 'Budi Santoso (Karang Taruna) • Live QR Scanner & Timbang',
    toast: 'Petugas (Karang Taruna)',
    icon: ribbonOutline,
    color: 'warning',
    accent: '#B45309',
    bg: '#FFFBEB',
  },
  {
    role: 'rt',
    title: 'Masuk sebagai Pengurus RT (Demo)',
    description: 'Pak Hendra Pratama (Ketua RT 03) • Kelola Warga & Reset PIN RT',
    toast: 'Pengurus RT (Pak Hendra - RT 03)',
    icon: homeOutline,
    color: 'primary',
    accent: '#2563EB',
    bg: '#EFF6FF',
  },
  {
    role: 'rw',
    title: 'Masuk sebagai Pengurus RW (Demo)',
    description: 'Pak Bambang (Ketua RW 05) • Stok Sembako, Kas RW & Sedekah',
    toast: 'Pengurus RW (Pak Bambang - RW 05)',
    icon: shieldCheckmarkOutline,
    color: 'dark',
    accent: '#1E3A8A',
    bg: '#EFF6FF',
  },
  {
    role: 'operator',
    title: 'Masuk sebagai Operator Sistem (Demo)',
    description: 'Admin Pusat • Audit Log Sistem & Kelola Semua Akun',
    toast: 'Operator Sistem (Admin Pusat)',
    icon: settingsOutline,
    color: 'dark',
    accent: '#0F172A',
    bg: '#F8FAFC',
  },
];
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

              {/* Akses cepat tanpa PIN (hanya untuk demo dan uji coba) */}
{SHOW_DEMO_LOGIN && (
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
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1E293B', margin: 0 }}>
          Akses Cepat (Demo)
        </h3>
        <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>
          Hanya untuk presentasi dan uji coba. Masuk tanpa PIN.
        </p>
      </div>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {DEMO_ROLES.map((item) => (
        <IonButton
          key={item.role}
          expand="block"
          fill="outline"
          color={item.color}
          onClick={() => handleRoleSelect(item.role, item.toast)}
          style={
            {
              '--border-color': item.accent,
              '--border-width': '2px',
              background: item.bg,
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
              <IonIcon icon={item.icon} style={{ fontSize: '22px', color: item.accent }} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: '700', color: item.accent, fontSize: '15px' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500' }}>
                  {item.description}
                </div>
              </div>
            </div>
            <span style={{ fontSize: '12px', color: item.accent, fontWeight: 'bold' }}>PILIH →</span>
          </div>
        </IonButton>
      ))}
    </div>
  </div>
)}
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
