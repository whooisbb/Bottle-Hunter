import {
  IonBadge,
  IonButton,
  IonIcon,
  IonInput,
  IonItem,
  IonModal,
} from '@ionic/react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  cameraOutline,
  checkmarkCircleOutline,
  closeOutline,
  personCircleOutline,
  qrCodeOutline,
  warningOutline,
} from 'ionicons/icons';
import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (scannedText: string) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
}) => {
  const { users } = useApp();
  const [scannerError, setScannerError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [manualCode, setManualCode] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  // Parse QR result string (supports both raw ID and URL format)
  const extractQrId = (raw: string): string => {
    const trimmed = raw.trim();
    if (trimmed.includes('/user/')) {
      const parts = trimmed.split('/user/');
      return parts[parts.length - 1];
    }
    return trimmed;
  };

  const handleDetectedCode = (code: string) => {
    const cleanId = extractQrId(code);
    stopScanner();
    onScanSuccess(cleanId);
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch {
        // scanner stopped or cleared
      }
      scannerRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    let isMounted = true;

    if (isOpen) {
      setScannerError(null);
      setManualCode('');

      const initScanner = async () => {
        try {
          // Wait briefly for DOM modal rendering
          await new Promise((resolve) => setTimeout(resolve, 300));
          if (!isMounted) return;

          const readerElement = document.getElementById('bh-qr-reader');
          if (!readerElement) return;

          const html5QrCode = new Html5Qrcode('bh-qr-reader');
          scannerRef.current = html5QrCode;

          const cameras = await Html5Qrcode.getCameras().catch(() => []);

          if (!cameras || cameras.length === 0) {
            setScannerError('Tidak ada kamera fisik yang terdeteksi di perangkat ini.');
            return;
          }

          await html5QrCode.start(
            { facingMode: 'environment' },
            {
              fps: 10,
              qrbox: { width: 250, height: 250 },
              aspectRatio: 1.0,
            },
            (decodedText) => {
              if (isMounted) {
                handleDetectedCode(decodedText);
              }
            },
            () => {
              // frame scanned without QR
            }
          );

          if (isMounted) {
            setIsCameraActive(true);
          }
        } catch (err: any) {
          if (isMounted) {
            setScannerError(
              'Akses kamera tidak diizinkan atau tidak didukung browser ini. Anda dapat memilih warga secara manual di bawah.'
            );
          }
        }
      };

      initScanner();
    } else {
      stopScanner();
    }

    return () => {
      isMounted = false;
      stopScanner();
    };
  }, [isOpen]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleDetectedCode(manualCode);
  };

  const registeredWargaList = Object.values(users).filter((u) => u.role === 'warga');

  return (
    <IonModal
      isOpen={isOpen}
      onDidDismiss={() => {
        stopScanner();
        onClose();
      }}
      style={{ '--border-radius': '20px' } as React.CSSProperties}
    >
      <div
        style={{
          padding: '20px 16px',
          background: '#0F172A',
          color: '#FFFFFF',
          minHeight: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'rgba(34, 197, 94, 0.2)',
                  color: '#22C55E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                }}
              >
                <IonIcon icon={cameraOutline} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: '800', margin: 0, color: '#FFFFFF' }}>
                  Pemindai Kamera QR Warga
                </h2>
                <span style={{ fontSize: '12px', color: '#94A3B8' }}>
                  Arahkan ke QR Code di Beranda Warga
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                stopScanner();
                onClose();
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                color: '#FFFFFF',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={closeOutline} style={{ fontSize: '22px' }} />
            </button>
          </div>

          {/* Camera Viewfinder Container */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '320px',
              margin: '0 auto 16px',
              borderRadius: '20px',
              overflow: 'hidden',
              background: '#1E293B',
              minHeight: '260px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #334155',
            }}
          >
            {/* HTML5 QR Code Mount Div */}
            <div
              id="bh-qr-reader"
              style={{
                width: '100%',
                height: '100%',
                display: isCameraActive ? 'block' : 'none',
              }}
            />

            {/* Viewfinder Overlay Graphic when Camera is active */}
            {isCameraActive && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '220px',
                    height: '220px',
                    border: '2px solid rgba(34, 197, 94, 0.8)',
                    borderRadius: '16px',
                    boxShadow: '0 0 20px rgba(34, 197, 94, 0.3)',
                  }}
                >
                  {/* Laser Scan Line */}
                  <div
                    style={{
                      position: 'absolute',
                      width: '100%',
                      height: '3px',
                      background: '#22C55E',
                      boxShadow: '0 0 10px #22C55E',
                      top: '50%',
                      transform: 'translateY(-50%)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Fallback Graphic when Camera is not active / error */}
            {!isCameraActive && (
              <div style={{ textAlign: 'center', padding: '24px 16px' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'rgba(245, 158, 11, 0.15)',
                    color: '#F59E0B',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '32px',
                    marginBottom: '12px',
                  }}
                >
                  <IonIcon icon={qrCodeOutline} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#F1F5F9' }}>
                  {scannerError || 'Menghubungkan ke sensor kamera...'}
                </div>
                <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '6px' }}>
                  Gunakan pilihan cepat warga atau input ID di bawah untuk uji coba langsung.
                </div>
              </div>
            )}
          </div>

          {/* Quick Manual Code Input */}
          <form onSubmit={handleManualSubmit} style={{ margin: '0 4px 16px' }}>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#CBD5E1', marginBottom: '6px' }}>
              Atau Masukkan Kode QR / ID Warga:
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <IonItem
                lines="none"
                style={
                  {
                    '--background': '#1E293B',
                    '--border-radius': '10px',
                    border: '1px solid #475569',
                    flex: 1,
                  } as React.CSSProperties
                }
              >
                <IonInput
                  value={manualCode}
                  placeholder="Contoh: BH-RW05-RT03-014"
                  onIonInput={(e) => setManualCode(e.detail.value || '')}
                  style={{ color: '#FFFFFF', fontSize: '14px' }}
                />
              </IonItem>
              <IonButton
                type="submit"
                color="success"
                style={
                  {
                    minHeight: '44px',
                    fontWeight: '700',
                    '--border-radius': '10px',
                  } as React.CSSProperties
                }
              >
                Cek ID
              </IonButton>
            </div>
          </form>

          {/* Quick Resident Tap List for Seamless Testing */}
          <div style={{ margin: '0 4px' }}>
            <div
              style={{
                fontSize: '13px',
                fontWeight: '700',
                color: '#CBD5E1',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <IonIcon icon={personCircleOutline} style={{ color: '#22C55E' }} />
              <span>Pilih Cepat Warga Terdaftar (Mode Simulasi):</span>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                maxHeight: '180px',
                overflowY: 'auto',
                paddingRight: '4px',
              }}
            >
              {registeredWargaList.map((warga) => (
                <div
                  key={warga.id}
                  onClick={() => handleDetectedCode(warga.qrCodeId)}
                  style={{
                    background: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#F8FAFC' }}>
                      {warga.name}
                    </div>
                    <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '2px' }}>
                      {warga.address} • Saldo: {warga.points.toLocaleString('id-ID')} Poin
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span
                      style={{
                        background: '#064E3B',
                        color: '#6EE7B7',
                        fontSize: '11px',
                        fontWeight: '700',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        display: 'inline-block',
                      }}
                    >
                      {warga.qrCodeId}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Close Button */}
        <div style={{ marginTop: '16px' }}>
          <IonButton
            expand="block"
            fill="outline"
            color="light"
            onClick={() => {
              stopScanner();
              onClose();
            }}
            style={
              {
                minHeight: '48px',
                fontSize: '15px',
                fontWeight: '700',
                '--border-radius': '12px',
              } as React.CSSProperties
            }
          >
            Tutup Pemindai
          </IonButton>
        </div>
      </div>
    </IonModal>
  );
};
