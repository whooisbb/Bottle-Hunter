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
  IonModal,
  IonPage,
  IonRow,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonText,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  alertCircleOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  closeOutline,
  copyOutline,
  keyOutline,
  logoWhatsapp,
  peopleOutline,
  personAddOutline,
  personCircleOutline,
  phonePortraitOutline,
  qrCodeOutline,
  refreshOutline,
  ribbonOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { QRCodeSVG } from 'qrcode.react';
import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserProfile, UserRole } from '../types';

const RW_OPTIONS = Array.from({ length: 20 }, (_, i) => `RW ${(i + 1).toString().padStart(2, '0')}`);
const RT_OPTIONS = Array.from({ length: 15 }, (_, i) => `RT ${(i + 1).toString().padStart(2, '0')}`);

export const ManageAccounts: React.FC = () => {
  const { currentUser, currentRole, users, createAccount, validateUserAccount, resetUserPin } = useApp();

  // Active view tab: 'create' | 'list'
  const [activeTab, setActiveTab] = useState<'create' | 'list'>('create');

  // Form State for Create Account
  const defaultRoleToCreate: UserRole =
    currentRole === 'operator' ? 'rw' : currentRole === 'rw' ? 'rt' : 'warga';
  const [roleToCreate, setRoleToCreate] = useState<UserRole>(defaultRoleToCreate);
  const [selectedRw, setSelectedRw] = useState<string>(currentUser.rwNumber || 'RW 05');
  const [selectedRt, setSelectedRt] = useState<string>(currentUser.rtNumber || 'RT 03');
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [pin, setPin] = useState<string>('123456');
  const [address, setAddress] = useState<string>('');
  const [kelurahan, setKelurahan] = useState<string>('Kelurahan Sukamaju');

  // Success Created Account Modal
  const [createdUser, setCreatedUser] = useState<UserProfile | null>(null);

  // Reset PIN Modal State
  const [resetModalUser, setResetModalUser] = useState<UserProfile | null>(null);
  const [newPinInput, setNewPinInput] = useState<string>('123456');
  const [resetSuccessMessage, setResetSuccessMessage] = useState<string>('');

  // Filter Directory State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [filterRt, setFilterRt] = useState<string>('ALL');
  const [filterValidation, setFilterValidation] = useState<'ALL' | 'PENDING'>('ALL');

  // Toast
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [toastColor, setToastColor] = useState<string>('success');

  // Random PIN Helper
  const handleRandomPin = () => {
    const randomPin = Math.floor(100000 + Math.random() * 900000).toString();
    setPin(randomPin);
    setToastMessage(`PIN Baru Otomatis: ${randomPin}`);
    setToastColor('success');
    setShowToast(true);
  };

  const handleRandomResetPin = () => {
    const randomPin = Math.floor(100000 + Math.random() * 900000).toString();
    setNewPinInput(randomPin);
  };

  // Submit Account Creation
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalRole: UserRole = roleToCreate;
    let finalRw: string = selectedRw;
    let finalRt: string = selectedRt;
    let finalAddress: string = address.trim();

    if (currentRole === 'rt') {
      // RT can create Warga and set RW & RT as needed (defaults to RT's RW/RT)
      finalRole = 'warga';
      finalRw = selectedRw;
      finalRt = selectedRt;
      if (!finalAddress) {
        finalAddress = `Rumah Warga ${finalRt} / ${finalRw}, ${currentUser.kelurahan || kelurahan}`;
      }
    } else if (currentRole === 'rw') {
      // RW can only create RT accounts within their assigned RW
      finalRole = 'rt';
      finalRw = currentUser.rwNumber || 'RW 05';
      finalRt = selectedRt;
      if (!finalAddress) {
        finalAddress = `Kantor/Rumah Ketua ${finalRt} / ${finalRw}, ${currentUser.kelurahan || kelurahan}`;
      }
    } else {
      // Operator can create any role (RW, RT, Petugas, Warga)
      finalRole = roleToCreate;
      finalRw = selectedRw;
      finalRt = roleToCreate === 'operator' || roleToCreate === 'rw' ? 'Semua RT' : selectedRt;
      if (!finalAddress) {
        finalAddress = `${finalRt} / ${finalRw}, ${kelurahan}`;
      }
    }

    const res = createAccount({
      name: fullName,
      phone,
      pin,
      role: finalRole,
      rwNumber: finalRw,
      rtNumber: finalRt,
      address: finalAddress,
      kelurahan: currentUser.kelurahan || kelurahan,
    });

    if (!res.success) {
      setToastMessage(res.message);
      setToastColor('danger');
      setShowToast(true);
      return;
    }

    if (res.user) {
      setCreatedUser(res.user);
      setFullName('');
      setPhone('');
      setPin('123456');
      setAddress('');
      setToastMessage(res.message);
      setToastColor('success');
      setShowToast(true);
    }
  };

  // Helper: Copy WhatsApp credential text
  const handleCopyWhatsApp = (userToShare: UserProfile) => {
    const roleLabel =
      userToShare.role === 'operator'
        ? 'Operator Sistem'
        : userToShare.role === 'rw'
        ? 'Pengurus RW'
        : userToShare.role === 'rt'
        ? 'Pengurus RT'
        : userToShare.role === 'petugas'
        ? 'Petugas Karang Taruna'
        : 'Warga';

    const waText = `*AKUN RESMI BANK SAMPAH BOTTLE HUNTER*\n\nYth. Bapak/Ibu *${userToShare.name}*,\nAkun digital Bottle Hunter Anda telah berhasil dibuat / diperbarui!\n\n📋 *Data Login Anda:*\n• Peran: *${roleLabel}*\n• Wilayah: *${userToShare.rwNumber || 'RW 05'} / ${userToShare.rtNumber || 'RT 03'}*\n• Nomor HP: *${userToShare.phone}*\n• PIN 6 Digit: *${userToShare.pin}*\n• Kode QR: *${userToShare.qrCodeId}*\n\n📲 *Cara Masuk:*\n1. Buka aplikasi Bottle Hunter\n2. Masukkan Nomor HP dan 6-Digit PIN Anda di atas.\n3. Tunjukkan QR Code Anda saat menyetor botol.\n\n_Mari bersama ciptakan lingkungan bersih dan berdaya!_`;

    navigator.clipboard.writeText(waText);
    setToastMessage('Format info login berhasil disalin! Siap dikirimkan ke WhatsApp.');
    setToastColor('success');
    setShowToast(true);
  };

  // Submit Reset PIN
  const handleSaveResetPin = () => {
    if (!resetModalUser) return;
    const res = resetUserPin(resetModalUser.id, newPinInput);
    if (!res.success) {
      setToastMessage(res.message);
      setToastColor('danger');
      setShowToast(true);
      return;
    }
    setResetSuccessMessage(`PIN akun ${resetModalUser.name} berhasil diubah menjadi ${newPinInput}.`);
    setToastMessage(res.message);
    setToastColor('success');
    setShowToast(true);
  };

  // Scoped Directory List
  const allUsersList = Object.values(users);
  const pendingCount = useMemo(
    () => allUsersList.filter((u) => u.validationStatus === 'PENDING').length,
    [allUsersList]
  );

  const filteredUsers = useMemo(() => {
    return allUsersList.filter((u) => {
      // Scoping: RT only sees users in their RT (or pending ones they created)
      if (currentRole === 'rt') {
        const matchRt = u.rtNumber === currentUser.rtNumber || u.rt === currentUser.rt;
        if (!matchRt && u.validationStatus !== 'PENDING') return false;
      }
      // Scoping: RW only sees users in their RW
      if (currentRole === 'rw') {
        const matchRw = u.rwNumber === currentUser.rwNumber || u.rw === currentUser.rw;
        if (!matchRw && u.role !== 'rw') return false;
      }

      // Validation filter
      if (filterValidation === 'PENDING' && u.validationStatus !== 'PENDING') {
        return false;
      }

      // Role filter
      if (filterRole !== 'ALL' && u.role !== filterRole) {
        return false;
      }

      // RT filter
      if (filterRt !== 'ALL' && u.rtNumber !== filterRt && u.rt !== filterRt) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = u.name.toLowerCase().includes(q);
        const matchPhone = u.phone.includes(q);
        const matchQr = u.qrCodeId.toLowerCase().includes(q);
        return matchName || matchPhone || matchQr;
      }

      return true;
    });
  }, [allUsersList, currentRole, currentUser, filterRole, filterRt, filterValidation, searchQuery]);

  const handleValidateAccount = (user: UserProfile, approve: boolean) => {
    const res = validateUserAccount(user.id, approve);
    setToastMessage(res.message);
    setToastColor(approve ? 'success' : 'warning');
    setShowToast(true);
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'operator':
        return (
          <span
            style={{
              background: '#0F172A',
              color: '#FFFFFF',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 'bold',
            }}
          >
            Operator Sistem
          </span>
        );
      case 'rw':
        return (
          <span
            style={{
              background: '#1E3A8A',
              color: '#FFFFFF',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 'bold',
            }}
          >
            Pengurus RW
          </span>
        );
      case 'rt':
        return (
          <span
            style={{
              background: '#DBEAFE',
              color: '#1D4ED8',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 'bold',
            }}
          >
            Pengurus RT
          </span>
        );
      case 'petugas':
        return (
          <span
            style={{
              background: '#FEF3C7',
              color: '#B45309',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 'bold',
            }}
          >
            Petugas Karang Taruna
          </span>
        );
      default:
        return (
          <span
            style={{
              background: '#DCFCE7',
              color: '#15803D',
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: 'bold',
            }}
          >
            Warga
          </span>
        );
    }
  };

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
                <IonIcon icon={peopleOutline} />
              </div>
              <div>
                <h1 style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B', margin: 0 }}>
                  Kelola Akun & Reset PIN
                </h1>
                <p style={{ fontSize: '12px', color: '#64748B', margin: 0 }}>
                  {currentRole === 'operator'
                    ? 'Operator Sistem • Kelola Akun Seluruh RW & RT'
                    : currentRole === 'rw'
                    ? `Pengurus ${currentUser.rwNumber || 'RW 05'} • Tambah & Kelola Akun RT`
                    : `Pengurus ${currentUser.rtNumber || 'RT 03'} • Tambah & Kelola Akun Warga`}
                </p>
              </div>
            </div>

            <span
              style={{
                background: currentRole === 'operator' ? '#0F172A' : currentRole === 'rw' ? '#1E3A8A' : '#16A34A',
                color: '#FFFFFF',
                padding: '5px 10px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              {currentRole === 'operator' ? 'OPERATOR' : currentRole === 'rw' ? 'PENGURUS RW' : currentRole.toUpperCase()}
            </span>
          </div>
        </IonToolbar>

        {/* Tab Segment: Buat Akun vs Daftar Akun */}
        <div style={{ background: '#FFFFFF', padding: '4px 12px 10px', borderBottom: '1px solid #E2E8F0' }}>
          <IonSegment
            value={activeTab}
            onIonChange={(e) => setActiveTab(e.detail.value as 'create' | 'list')}
            style={
              {
                '--background': '#F1F5F9',
                borderRadius: '12px',
                padding: '2px',
              } as React.CSSProperties
            }
          >
            <IonSegmentButton
              value="create"
              style={{ '--color-checked': '#16A34A', fontWeight: '700' } as React.CSSProperties}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                <IonIcon icon={personAddOutline} />
                <span>
                  {currentRole === 'rt'
                    ? '+ Daftarkan Warga'
                    : currentRole === 'rw'
                    ? '+ Buat Akun RT'
                    : '+ Buat Akun Baru'}
                </span>
              </div>
            </IonSegmentButton>

            <IonSegmentButton
              value="list"
              style={{ '--color-checked': '#16A34A', fontWeight: '700' } as React.CSSProperties}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                <IonIcon icon={peopleOutline} />
                <span>Daftar Akun ({filteredUsers.length})</span>
              </div>
            </IonSegmentButton>
          </IonSegment>
        </div>
      </IonHeader>

      <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        <IonGrid style={{ maxWidth: '640px', margin: '0 auto', padding: '12px 10px 40px' }}>
          {/* TAB 1: FORM CREATE ACCOUNT */}
          {activeTab === 'create' && (
            <IonCard
              style={{
                borderRadius: '20px',
                border: '1px solid #E2E8F0',
                background: '#FFFFFF',
                boxShadow: '0 4px 16px rgba(30, 41, 59, 0.05)',
                margin: '0 4px 20px',
              }}
            >
              <IonCardHeader style={{ paddingBottom: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: currentRole === 'rt' ? '#DCFCE7' : currentRole === 'rw' ? '#EFF6FF' : '#F1F5F9',
                      color: currentRole === 'rt' ? '#16A34A' : currentRole === 'rw' ? '#1E3A8A' : '#0F172A',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                    }}
                  >
                    <IonIcon icon={personAddOutline} />
                  </div>
                  <div>
                    <IonCardTitle style={{ fontSize: '18px', fontWeight: '800', color: '#1E293B' }}>
                      {currentRole === 'rt'
                        ? 'Pendaftaran Warga Baru'
                        : currentRole === 'rw'
                        ? 'Pendaftaran Pengurus RT Baru'
                        : 'Pendaftaran Akun Sistem (Operator)'}
                    </IonCardTitle>
                    <IonCardSubtitle style={{ color: '#64748B', fontSize: '13px' }}>
                      {currentRole === 'rt'
                        ? `Daftarkan warga untuk lingkungan ${currentUser.rtNumber || 'RT 03'} / ${currentUser.rwNumber || 'RW 05'}`
                        : currentRole === 'rw'
                        ? `Buat akun login untuk pengurus RT di lingkungan ${currentUser.rwNumber || 'RW 05'}`
                        : 'Operator dapat membuat akun untuk seluruh RW, RT, Petugas, dan Warga'}
                    </IonCardSubtitle>
                  </div>
                </div>
              </IonCardHeader>

              <IonCardContent style={{ paddingTop: '10px' }}>
                <form onSubmit={handleCreateSubmit}>
                  {/* ============================================================== */}
                  {/* CASE 1: PENGURUS RT VIEW (ISI RW/RT, NAMA, HP, PIN, ALAMAT)    */}
                  {/* ============================================================== */}
                  {currentRole === 'rt' && (
                    <>
                      {/* Info Banner: Validasi Operator */}
                      <div
                        style={{
                          background: '#FFFBEB',
                          border: '1.5px solid #FDE68A',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          marginBottom: '16px',
                        }}
                      >
                        <div style={{ fontSize: '13px', fontWeight: '800', color: '#B45309' }}>
                          Peran: Warga • Membutuhkan Validasi Operator
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                          Atur wilayah RW & RT warga sesuai data Anda. Setelah didaftarkan, akun warga akan divalidasi oleh Operator Sistem sebelum aktif.
                        </div>
                      </div>

                      {/* RW & RT Selector (Editable by RT) */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                            Setting Nomor RW:
                          </label>
                          <select
                            value={selectedRw}
                            onChange={(e) => setSelectedRw(e.target.value)}
                            style={{
                              width: '100%',
                              minHeight: '48px',
                              padding: '10px',
                              borderRadius: '10px',
                              border: '1.5px solid #CBD5E1',
                              fontSize: '14px',
                              fontWeight: '700',
                              background: '#FFFFFF',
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
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                            Setting Nomor RT:
                          </label>
                          <select
                            value={selectedRt}
                            onChange={(e) => setSelectedRt(e.target.value)}
                            style={{
                              width: '100%',
                              minHeight: '48px',
                              padding: '10px',
                              borderRadius: '10px',
                              border: '1.5px solid #CBD5E1',
                              fontSize: '14px',
                              fontWeight: '700',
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

                      {/* Nama Lengkap Warga */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Nama Lengkap Warga:
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Contoh: Ibu Siti Aminah / Pak Supriyanto"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '15px',
                          }}
                        />
                      </div>

                      {/* Nomor HP Warga */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Nomor HP / WhatsApp Warga (untuk Login):
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '15px',
                          }}
                        />
                      </div>

                      {/* PIN 6 Digit Warga */}
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <label style={{ fontSize: '13px', fontWeight: '700', color: '#1E293B' }}>
                            PIN 6 Digit Warga:
                          </label>
                          <button
                            type="button"
                            onClick={handleRandomPin}
                            style={{
                              background: '#EFF6FF',
                              border: 'none',
                              color: '#2563EB',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '700',
                              cursor: 'pointer',
                            }}
                          >
                            Acak PIN Otomatis
                          </button>
                        </div>
                        <input
                          type="text"
                          maxLength={6}
                          required
                          value={pin}
                          onChange={(e) => setPin(e.target.value)}
                          placeholder="123456"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '16px',
                            fontWeight: '800',
                            letterSpacing: '2px',
                          }}
                        />
                      </div>

                      {/* Alamat Rumah Warga */}
                      <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Alamat Rumah / Nomor Rumah Warga:
                        </label>
                        <input
                          type="text"
                          required
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Contoh: Jl. Melati 3 No. 14 / Blok B No. 05"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '14px',
                          }}
                        />
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        style={{
                          width: '100%',
                          minHeight: '52px',
                          backgroundColor: '#16A34A',
                          color: '#FFFFFF',
                          borderRadius: '12px',
                          border: 'none',
                          fontSize: '16px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)',
                        }}
                      >
                        <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '22px' }} />
                        <span>Simpan & Daftarkan Warga</span>
                      </button>
                    </>
                  )}

                  {/* ============================================================== */}
                  {/* CASE 2: PENGURUS RW VIEW (HANYA ISI RT BERAPA, NAMA, HP, PIN) */}
                  {/* ============================================================== */}
                  {currentRole === 'rw' && (
                    <>
                      {/* Auto-filled RW Info Banner */}
                      <div
                        style={{
                          background: '#EFF6FF',
                          border: '1.5px solid #93C5FD',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          marginBottom: '16px',
                        }}
                      >
                        <div style={{ fontSize: '13px', fontWeight: '800', color: '#1D4ED8' }}>
                          Peran: Pengurus RT • Bagian dari {currentUser.rwNumber || 'RW 05'}
                        </div>
                        <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                          Wilayah RW otomatis terdeteksi sebagai {currentUser.rwNumber || 'RW 05'}. Anda hanya perlu memilih nomor RT dan mengisi data pengurusnya.
                        </div>
                      </div>

                      {/* Nomor RT Selector */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Pilih Nomor RT yang Didaftarkan:
                        </label>
                        <select
                          value={selectedRt}
                          onChange={(e) => setSelectedRt(e.target.value)}
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '15px',
                            fontWeight: '700',
                            background: '#FFFFFF',
                          }}
                        >
                          {RT_OPTIONS.map((rt) => (
                            <option key={rt} value={rt}>
                              {rt} ({rt} / {currentUser.rwNumber || 'RW 05'})
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Nama Lengkap Ketua RT */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Nama Lengkap Ketua / Pengurus RT:
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Contoh: Pak Hendra Pratama"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '15px',
                          }}
                        />
                      </div>

                      {/* Nomor HP Ketua RT */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Nomor HP / WhatsApp (untuk Login RT):
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '15px',
                          }}
                        />
                      </div>

                      {/* PIN 6 Digit Ketua RT */}
                      <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <label style={{ fontSize: '13px', fontWeight: '700', color: '#1E293B' }}>
                            PIN 6 Digit Login RT:
                          </label>
                          <button
                            type="button"
                            onClick={handleRandomPin}
                            style={{
                              background: '#EFF6FF',
                              border: 'none',
                              color: '#2563EB',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '700',
                              cursor: 'pointer',
                            }}
                          >
                            Acak PIN Otomatis
                          </button>
                        </div>
                        <input
                          type="text"
                          maxLength={6}
                          required
                          value={pin}
                          onChange={(e) => setPin(e.target.value)}
                          placeholder="123456"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '16px',
                            fontWeight: '800',
                            letterSpacing: '2px',
                          }}
                        />
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        style={{
                          width: '100%',
                          minHeight: '52px',
                          backgroundColor: '#1E3A8A',
                          color: '#FFFFFF',
                          borderRadius: '12px',
                          border: 'none',
                          fontSize: '16px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          boxShadow: '0 4px 12px rgba(30, 58, 138, 0.25)',
                        }}
                      >
                        <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '22px' }} />
                        <span>Simpan & Buat Akun Pengurus RT</span>
                      </button>
                    </>
                  )}

                  {/* ============================================================== */}
                  {/* CASE 3: OPERATOR SISTEM VIEW (BISA MEMBUAT SEMUA PERAN) */}
                  {/* ============================================================== */}
                  {currentRole === 'operator' && (
                    <>
                      {/* Select Role */}
                      <div style={{ marginBottom: '16px' }}>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: '800', color: '#1E293B', marginBottom: '8px' }}>
                          Pilih Peran Akun yang Dibuat:
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => setRoleToCreate('rw')}
                            style={{
                              minHeight: '46px',
                              borderRadius: '10px',
                              border: roleToCreate === 'rw' ? '2px solid #1E3A8A' : '1px solid #CBD5E1',
                              background: roleToCreate === 'rw' ? '#EFF6FF' : '#FFFFFF',
                              color: roleToCreate === 'rw' ? '#1E3A8A' : '#475569',
                              fontWeight: '700',
                              fontSize: '13px',
                              cursor: 'pointer',
                            }}
                          >
                            Pengurus RW
                          </button>

                          <button
                            type="button"
                            onClick={() => setRoleToCreate('rt')}
                            style={{
                              minHeight: '46px',
                              borderRadius: '10px',
                              border: roleToCreate === 'rt' ? '2px solid #2563EB' : '1px solid #CBD5E1',
                              background: roleToCreate === 'rt' ? '#EFF6FF' : '#FFFFFF',
                              color: roleToCreate === 'rt' ? '#1D4ED8' : '#475569',
                              fontWeight: '700',
                              fontSize: '13px',
                              cursor: 'pointer',
                            }}
                          >
                            Pengurus RT
                          </button>

                          <button
                            type="button"
                            onClick={() => setRoleToCreate('petugas')}
                            style={{
                              minHeight: '46px',
                              borderRadius: '10px',
                              border: roleToCreate === 'petugas' ? '2px solid #F59E0B' : '1px solid #CBD5E1',
                              background: roleToCreate === 'petugas' ? '#FEF3C7' : '#FFFFFF',
                              color: roleToCreate === 'petugas' ? '#B45309' : '#475569',
                              fontWeight: '700',
                              fontSize: '13px',
                              cursor: 'pointer',
                            }}
                          >
                            Petugas
                          </button>

                          <button
                            type="button"
                            onClick={() => setRoleToCreate('warga')}
                            style={{
                              minHeight: '46px',
                              borderRadius: '10px',
                              border: roleToCreate === 'warga' ? '2px solid #16A34A' : '1px solid #CBD5E1',
                              background: roleToCreate === 'warga' ? '#DCFCE7' : '#FFFFFF',
                              color: roleToCreate === 'warga' ? '#15803D' : '#475569',
                              fontWeight: '700',
                              fontSize: '13px',
                              cursor: 'pointer',
                            }}
                          >
                            Warga
                          </button>
                        </div>
                      </div>

                      {/* RW and RT Selector for Operator */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '14px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                            Nomor RW:
                          </label>
                          <select
                            value={selectedRw}
                            onChange={(e) => setSelectedRw(e.target.value)}
                            style={{
                              width: '100%',
                              minHeight: '48px',
                              padding: '10px',
                              borderRadius: '10px',
                              border: '1.5px solid #CBD5E1',
                              fontSize: '14px',
                              fontWeight: '700',
                              background: '#FFFFFF',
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
                          <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                            Nomor RT:
                          </label>
                          <select
                            value={selectedRt}
                            disabled={roleToCreate === 'rw'}
                            onChange={(e) => setSelectedRt(e.target.value)}
                            style={{
                              width: '100%',
                              minHeight: '48px',
                              padding: '10px',
                              borderRadius: '10px',
                              border: '1.5px solid #CBD5E1',
                              fontSize: '14px',
                              fontWeight: '700',
                              background: roleToCreate === 'rw' ? '#F1F5F9' : '#FFFFFF',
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

                      {/* Nama Lengkap */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Nama Lengkap:
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Nama lengkap pemilik akun"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '15px',
                          }}
                        />
                      </div>

                      {/* Nomor HP */}
                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Nomor HP / WhatsApp (untuk Login):
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '15px',
                          }}
                        />
                      </div>

                      {/* PIN & Auto Random Button */}
                      <div style={{ marginBottom: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <label style={{ fontSize: '13px', fontWeight: '700', color: '#1E293B' }}>
                            PIN 6 Digit:
                          </label>
                          <button
                            type="button"
                            onClick={handleRandomPin}
                            style={{
                              background: '#EFF6FF',
                              border: 'none',
                              color: '#2563EB',
                              padding: '4px 8px',
                              borderRadius: '6px',
                              fontSize: '12px',
                              fontWeight: '700',
                              cursor: 'pointer',
                            }}
                          >
                            Acak PIN Otomatis
                          </button>
                        </div>
                        <input
                          type="text"
                          maxLength={6}
                          required
                          value={pin}
                          onChange={(e) => setPin(e.target.value)}
                          placeholder="123456"
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '16px',
                            fontWeight: '800',
                            letterSpacing: '2px',
                          }}
                        />
                      </div>

                      {/* Address */}
                      <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '13px', fontWeight: '700', color: '#1E293B', marginBottom: '4px' }}>
                          Alamat / Keterangan Wilayah:
                        </label>
                        <input
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder={`Jl. Melati No. 12, ${selectedRt} / ${selectedRw}`}
                          style={{
                            width: '100%',
                            minHeight: '48px',
                            padding: '10px 14px',
                            borderRadius: '10px',
                            border: '1.5px solid #CBD5E1',
                            fontSize: '14px',
                          }}
                        />
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        style={{
                          width: '100%',
                          minHeight: '52px',
                          backgroundColor: '#0F172A',
                          color: '#FFFFFF',
                          borderRadius: '12px',
                          border: 'none',
                          fontSize: '16px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.25)',
                        }}
                      >
                        <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '22px' }} />
                        <span>Simpan & Buat Akun Sistem</span>
                      </button>
                    </>
                  )}
                </form>
              </IonCardContent>
            </IonCard>
          )}

          {/* TAB 2: DIRECTORY LIST & PIN RESET */}
          {activeTab === 'list' && (
            <div>
              {/* Operator Pending Validation Banner */}
              {currentRole === 'operator' && pendingCount > 0 && (
                <div
                  style={{
                    background: '#FFFBEB',
                    border: '1.5px solid #F59E0B',
                    borderRadius: '14px',
                    padding: '12px 14px',
                    marginBottom: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#B45309' }}>
                      {pendingCount} Akun Warga Menunggu Validasi
                    </div>
                    <div style={{ fontSize: '12px', color: '#78350F' }}>
                      Didaftarkan oleh Pengurus RT dan perlu persetujuan Operator
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setFilterValidation(filterValidation === 'PENDING' ? 'ALL' : 'PENDING')
                    }
                    style={{
                      padding: '8px 12px',
                      borderRadius: '10px',
                      border: 'none',
                      background: filterValidation === 'PENDING' ? '#0F172A' : '#F59E0B',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {filterValidation === 'PENDING' ? 'Tampilkan Semua' : 'Lihat Antrean'}
                  </button>
                </div>
              )}

              {/* Searchbar */}
              <div style={{ marginBottom: '12px' }}>
                <IonSearchbar
                  value={searchQuery}
                  onIonInput={(e) => setSearchQuery(e.detail.value || '')}
                  placeholder="Cari nama, nomor HP, atau ID QR..."
                  style={{
                    '--background': '#FFFFFF',
                    '--border-radius': '12px',
                    '--box-shadow': 'none',
                    border: '1.5px solid #CBD5E1',
                    borderRadius: '12px',
                    padding: 0,
                  } as React.CSSProperties}
                />
              </div>

              {/* Filters */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '13px',
                    fontWeight: '600',
                    background: '#FFFFFF',
                    color: '#1E293B',
                  }}
                >
                  <option value="ALL">Semua Peran</option>
                  <option value="warga">Warga</option>
                  <option value="petugas">Petugas</option>
                  <option value="rt">Pengurus RT</option>
                  <option value="rw">Pengurus RW</option>
                  {currentRole === 'operator' && <option value="operator">Operator</option>}
                </select>

                <select
                  value={filterRt}
                  onChange={(e) => setFilterRt(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '13px',
                    fontWeight: '600',
                    background: '#FFFFFF',
                    color: '#1E293B',
                  }}
                >
                  <option value="ALL">Semua RT</option>
                  {RT_OPTIONS.map((rt) => (
                    <option key={rt} value={rt}>
                      {rt}
                    </option>
                  ))}
                </select>
              </div>

              {/* User Cards List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '14px',
                      border: '1px solid #E2E8F0',
                      padding: '14px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                          <span style={{ fontSize: '15px', fontWeight: '800', color: '#1E293B' }}>
                            {user.name}
                          </span>
                          {getRoleBadge(user.role)}
                          {user.validationStatus === 'PENDING' && (
                            <span
                              style={{
                                background: '#FEF3C7',
                                color: '#B45309',
                                border: '1px solid #FCD34D',
                                padding: '2px 8px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: '800',
                              }}
                            >
                              Menunggu Validasi Operator
                            </span>
                          )}
                          {user.validationStatus === 'REJECTED' && (
                            <span
                              style={{
                                background: '#FEE2E2',
                                color: '#DC2626',
                                padding: '2px 8px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                fontWeight: '800',
                              }}
                            >
                              Ditolak
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '13px', color: '#64748B' }}>
                          Wilayah: <strong>{user.rwNumber || 'RW 05'} / {user.rtNumber || 'RT 03'}</strong>
                        </div>
                        <div style={{ fontSize: '13px', color: '#64748B' }}>
                          Nomor HP: <strong style={{ color: '#0F172A' }}>{user.phone}</strong>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>Saldo Poin</div>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: '#16A34A' }}>
                          {user.points.toLocaleString('id-ID')} P
                        </div>
                      </div>
                    </div>

                    {/* Operator Validation Controls for Pending Accounts */}
                    {currentRole === 'operator' && user.validationStatus === 'PENDING' && (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '8px',
                          marginTop: '10px',
                          padding: '10px',
                          background: '#FFFBEB',
                          borderRadius: '10px',
                          border: '1px solid #FDE68A',
                        }}
                      >
                        <button
                          onClick={() => handleValidateAccount(user, true)}
                          style={{
                            minHeight: '42px',
                            background: '#16A34A',
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '800',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                          }}
                        >
                          <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '16px' }} />
                          <span>Validasi & Aktifkan</span>
                        </button>
                        <button
                          onClick={() => handleValidateAccount(user, false)}
                          style={{
                            minHeight: '42px',
                            background: '#FFFFFF',
                            color: '#DC2626',
                            border: '1.5px solid #FCA5A5',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '800',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                          }}
                        >
                          <IonIcon icon={closeOutline} style={{ fontSize: '16px' }} />
                          <span>Tolak</span>
                        </button>
                      </div>
                    )}

                    {/* QR Code and Actions */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: '10px',
                        paddingTop: '10px',
                        borderTop: '1px solid #F1F5F9',
                        flexWrap: 'wrap',
                        gap: '6px',
                      }}
                    >
                      <span style={{ fontSize: '12px', color: '#475569', fontWeight: '600' }}>
                        ID: <code style={{ color: '#16A34A' }}>{user.qrCodeId}</code>
                      </span>

                      <div style={{ display: 'flex', gap: '6px' }}>
                        {/* Reset PIN Helper Button */}
                        <button
                          onClick={() => {
                            setResetModalUser(user);
                            setNewPinInput(user.pin || '123456');
                            setResetSuccessMessage('');
                          }}
                          style={{
                            padding: '6px 10px',
                            background: '#EFF6FF',
                            border: '1px solid #93C5FD',
                            borderRadius: '8px',
                            color: '#1D4ED8',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <IonIcon icon={keyOutline} />
                          <span>Reset PIN</span>
                        </button>

                        {/* WhatsApp Copy */}
                        <button
                          onClick={() => handleCopyWhatsApp(user)}
                          style={{
                            padding: '6px 10px',
                            background: '#DCFCE7',
                            border: '1px solid #86EFAC',
                            borderRadius: '8px',
                            color: '#15803D',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <IonIcon icon={copyOutline} />
                          <span>Salin WA</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </IonGrid>

        {/* MODAL: RESET PIN / LUPA SANDI */}
        <IonModal isOpen={resetModalUser !== null} onDidDismiss={() => setResetModalUser(null)}>
          {resetModalUser && (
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: '#1E293B' }}>
                  Reset PIN / Bantu Lupa Sandi
                </h2>
                <button
                  onClick={() => setResetModalUser(null)}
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

              {resetSuccessMessage && (
                <div
                  style={{
                    background: '#DCFCE7',
                    color: '#15803D',
                    padding: '12px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    marginBottom: '14px',
                    fontWeight: '600',
                  }}
                >
                  {resetSuccessMessage}
                </div>
              )}

              {/* User details card */}
              <div
                style={{
                  background: '#F8FAFC',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  padding: '14px',
                  marginBottom: '16px',
                }}
              >
                <div style={{ fontSize: '16px', fontWeight: '800', color: '#0F172A', marginBottom: '4px' }}>
                  {resetModalUser.name}
                </div>
                <div style={{ fontSize: '13px', color: '#64748B' }}>
                  Peran: <strong>{resetModalUser.role.toUpperCase()}</strong> • Wilayah:{' '}
                  <strong>{resetModalUser.rwNumber || 'RW 05'} / {resetModalUser.rtNumber || 'RT 03'}</strong>
                </div>
                <div style={{ fontSize: '13px', color: '#64748B' }}>
                  Nomor HP: <strong>{resetModalUser.phone}</strong>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '14px', fontWeight: '800', color: '#1E293B' }}>
                    PIN Baru 6-Digit:
                  </label>
                  <button
                    type="button"
                    onClick={handleRandomResetPin}
                    style={{
                      background: '#EFF6FF',
                      border: 'none',
                      color: '#2563EB',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                    }}
                  >
                    Acak PIN
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  placeholder="123456"
                  style={{
                    width: '100%',
                    minHeight: '48px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '18px',
                    fontWeight: '800',
                    letterSpacing: '3px',
                    textAlign: 'center',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
                <button
                  type="button"
                  onClick={handleSaveResetPin}
                  style={{
                    width: '100%',
                    minHeight: '50px',
                    backgroundColor: '#16A34A',
                    color: '#FFFFFF',
                    borderRadius: '12px',
                    border: 'none',
                    fontSize: '15px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <IonIcon icon={checkmarkCircle} style={{ fontSize: '20px' }} />
                  <span>Simpan PIN Baru</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyWhatsApp({ ...resetModalUser, pin: newPinInput })}
                  style={{
                    width: '100%',
                    minHeight: '50px',
                    backgroundColor: '#2563EB',
                    color: '#FFFFFF',
                    borderRadius: '12px',
                    border: 'none',
                    fontSize: '15px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <IonIcon icon={copyOutline} style={{ fontSize: '20px' }} />
                  <span>Salin Info Akun ke WhatsApp</span>
                </button>
              </div>
            </div>
          )}
        </IonModal>

        {/* MODAL: SUCCESS CREATED USER */}
        <IonModal isOpen={createdUser !== null} onDidDismiss={() => setCreatedUser(null)}>
          {createdUser && (
            <div
              style={{
                padding: '24px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                background: '#FFFFFF',
                overflowY: 'auto',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: '#DCFCE7',
                  color: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 12px',
                  fontSize: '32px',
                }}
              >
                <IonIcon icon={checkmarkCircle} />
              </div>

              <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#1E293B', margin: '0 0 4px 0' }}>
                {createdUser.validationStatus === 'PENDING'
                  ? 'Pendaftaran Terkirim!'
                  : 'Akun Berhasil Dibuat!'}
              </h2>
              <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 16px 0' }}>
                {createdUser.validationStatus === 'PENDING'
                  ? 'Menunggu validasi dari Operator Sistem sebelum akun dapat dipakai login'
                  : 'Identitas dan QR Code digital sudah aktif'}
              </p>

              {createdUser.validationStatus === 'PENDING' && (
                <div
                  style={{
                    background: '#FFFBEB',
                    border: '1.5px solid #F59E0B',
                    color: '#B45309',
                    borderRadius: '12px',
                    padding: '10px 12px',
                    fontSize: '13px',
                    fontWeight: '700',
                    marginBottom: '14px',
                  }}
                >
                  ⏳ Status: Menunggu Validasi Operator Sistem
                </div>
              )}

              <div
                style={{
                  background: '#F8FAFC',
                  borderRadius: '16px',
                  border: '2px solid #E2E8F0',
                  padding: '16px',
                  marginBottom: '18px',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontSize: '17px', fontWeight: '800', color: '#1E293B' }}>
                    {createdUser.name}
                  </span>
                  {getRoleBadge(createdUser.role)}
                </div>

                <div style={{ textAlign: 'center', margin: '14px 0' }}>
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
                      value={`https://bottlehunter.rw05.id/user/${createdUser.qrCodeId}`}
                      size={140}
                      level="H"
                    />
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: '#16A34A', marginTop: '6px' }}>
                    ID: {createdUser.qrCodeId}
                  </div>
                </div>

                <div style={{ background: '#FFFFFF', borderRadius: '10px', padding: '10px 12px', border: '1px solid #E2E8F0', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: '#64748B' }}>Nomor HP:</span>
                    <span style={{ fontWeight: '700', color: '#1E293B' }}>{createdUser.phone}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ color: '#64748B' }}>PIN Masuk:</span>
                    <span style={{ fontWeight: '800', color: '#16A34A', fontSize: '15px', letterSpacing: '1px' }}>
                      {createdUser.pin}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748B' }}>Wilayah:</span>
                    <span style={{ fontWeight: '700', color: '#1E293B' }}>
                      {createdUser.rwNumber} / {createdUser.rtNumber}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleCopyWhatsApp(createdUser)}
                  style={{
                    width: '100%',
                    minHeight: '50px',
                    backgroundColor: '#16A34A',
                    color: '#FFFFFF',
                    borderRadius: '12px',
                    border: 'none',
                    fontSize: '15px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <IonIcon icon={copyOutline} style={{ fontSize: '20px' }} />
                  <span>Salin Info Login (untuk WhatsApp)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCreatedUser(null)}
                  style={{
                    width: '100%',
                    minHeight: '46px',
                    backgroundColor: '#F1F5F9',
                    color: '#475569',
                    borderRadius: '12px',
                    border: '1px solid #CBD5E1',
                    fontSize: '14px',
                    fontWeight: '700',
                    cursor: 'pointer',
                  }}
                >
                  Selesai & Tutup
                </button>
              </div>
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

export default ManageAccounts;
