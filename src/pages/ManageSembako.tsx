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
  bagHandleOutline,
  checkmarkCircle,
  closeOutline,
  createOutline,
  cubeOutline,
  pencilOutline,
  pricetagOutline,
  storefrontOutline,
  trashOutline,
} from 'ionicons/icons';
import { useApp } from '../context/AppContext';
import { SembakoItem } from '../types';

export const ManageSembako: React.FC = () => {
  const { sembakoItems, warungVouchers, addSembakoItem, updateSembakoItem, deleteSembakoItem, currentUser } =
    useApp();

  const [activeTab, setActiveTab] = useState<'sembako' | 'voucher'>('sembako');

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SembakoItem | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'sembako' | 'voucher'>('sembako');
  const [pointsCost, setPointsCost] = useState<number>(1000);
  const [stock, setStock] = useState<number>(20);
  const [unit, setUnit] = useState('Pouch / Paket');
  const [description, setDescription] = useState('');
  const [vendorName, setVendorName] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Delete Alert State
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openAddModal = (cat: 'sembako' | 'voucher') => {
    setEditingItem(null);
    setName('');
    setCategory(cat);
    setPointsCost(cat === 'sembako' ? 1500 : 1000);
    setStock(20);
    setUnit(cat === 'sembako' ? 'Kantong 2.5 Kg' : 'Kupon Belanja');
    setDescription('');
    setVendorName(cat === 'voucher' ? 'Warung Mitra RT 03' : '');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: SembakoItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setPointsCost(item.pointsCost);
    setStock(item.stock);
    setUnit(item.unit);
    setDescription(item.description);
    setVendorName(item.vendorName || '');
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!name.trim()) {
      setErrorMessage('Nama barang / voucher wajib diisi.');
      return;
    }
    if (pointsCost <= 0) {
      setErrorMessage('Biaya poin harus lebih dari 0.');
      return;
    }
    if (stock < 0) {
      setErrorMessage('Jumlah stok tidak boleh minus.');
      return;
    }

    if (editingItem) {
      // Update
      updateSembakoItem({
        ...editingItem,
        name: name.trim(),
        category,
        pointsCost,
        stock,
        unit: unit.trim() || 'Unit',
        description: description.trim() || 'Tersedia di Balai RW 05',
        vendorName: category === 'voucher' ? vendorName.trim() || 'Warung Mitra RW' : undefined,
      });
    } else {
      // Add
      addSembakoItem({
        name: name.trim(),
        category,
        pointsCost,
        stock,
        unit: unit.trim() || 'Unit',
        description: description.trim() || 'Tersedia di Balai RW 05',
        vendorName: category === 'voucher' ? vendorName.trim() || 'Warung Mitra RW' : undefined,
        icon: category === 'sembako' ? 'cube-outline' : 'storefront-outline',
      });
    }

    setIsModalOpen(false);
  };

  const currentItems = activeTab === 'sembako' ? sembakoItems : warungVouchers;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar style={{ '--background': '#16A34A', color: '#FFFFFF' } as React.CSSProperties}>
          <IonTitle style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
            Kelola Stok & Katalog Sembako
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding" style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        {/* Banner */}
        <div
          style={{
            background: 'linear-gradient(135deg, #15803D 0%, #166534 100%)',
            color: '#FFFFFF',
            padding: '20px',
            borderRadius: '16px',
            marginBottom: '16px',
            boxShadow: '0 4px 12px rgba(22, 163, 74, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                background: 'rgba(255,255,255,0.2)',
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 'bold',
              }}
            >
              ADMIN RW 05
            </span>
            <span style={{ fontSize: '13px', color: '#DCFCE7' }}>
              Pengelola: <strong>{currentUser.name}</strong>
            </span>
          </div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '1.35rem', fontWeight: 'bold' }}>
            Katalog Penukaran Poin Botol Warga
          </h2>
          <p style={{ margin: 0, fontSize: '0.92rem', color: '#BBF7D0', lineHeight: '1.4' }}>
            Atur ketersediaan sembako fisik di Balai RW dan kupon belanja di warung-warung tetangga binaan RW.
          </p>
        </div>

        {/* Tab Segment */}
        <div style={{ marginBottom: '16px' }}>
          <IonSegment
            value={activeTab}
            onIonChange={(e) => setActiveTab(e.detail.value as 'sembako' | 'voucher')}
            style={{
              '--background': '#E2E8F0',
              borderRadius: '12px',
              padding: '4px',
            } as React.CSSProperties}
          >
            <IonSegmentButton
              value="sembako"
              style={{
                '--indicator-color': '#16A34A',
                '--color-checked': '#FFFFFF',
                borderRadius: '8px',
                fontWeight: 'bold',
                minHeight: '46px',
              } as React.CSSProperties}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <IonIcon icon={cubeOutline} />
                <span>Paket Sembako RW ({sembakoItems.length})</span>
              </div>
            </IonSegmentButton>

            <IonSegmentButton
              value="voucher"
              style={{
                '--indicator-color': '#F59E0B',
                '--color-checked': '#FFFFFF',
                borderRadius: '8px',
                fontWeight: 'bold',
                minHeight: '46px',
              } as React.CSSProperties}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <IonIcon icon={storefrontOutline} />
                <span>Voucher Warung ({warungVouchers.length})</span>
              </div>
            </IonSegmentButton>
          </IonSegment>
        </div>

        {/* Action Button: Add Item */}
        <div style={{ marginBottom: '16px' }}>
          <button
            onClick={() => openAddModal(activeTab)}
            style={{
              width: '100%',
              minHeight: '52px',
              backgroundColor: activeTab === 'sembako' ? '#16A34A' : '#F59E0B',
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
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
            }}
          >
            <IonIcon icon={addCircleOutline} style={{ fontSize: '22px' }} />
            <span>
              {activeTab === 'sembako'
                ? '+ Tambah Barang Sembako Baru'
                : '+ Tambah Voucher Warung Baru'}
            </span>
          </button>
        </div>

        {/* List of Catalog Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingBottom: '30px' }}>
          {currentItems.map((item) => {
            const isOutOfStock = item.stock <= 0;
            return (
              <div
                key={item.id}
                style={{
                  background: '#FFFFFF',
                  borderRadius: '14px',
                  border: isOutOfStock ? '1.5px solid #FCA5A5' : '1px solid #E2E8F0',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.04)',
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, paddingRight: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span
                        style={{
                          background: item.category === 'sembako' ? '#DCFCE7' : '#FEF3C7',
                          color: item.category === 'sembako' ? '#15803D' : '#B45309',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 'bold',
                        }}
                      >
                        {item.category === 'sembako' ? 'Sembako Balai RW' : item.vendorName || 'Voucher'}
                      </span>
                      {isOutOfStock ? (
                        <span
                          style={{
                            background: '#FEE2E2',
                            color: '#DC2626',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                          }}
                        >
                          Stok Habis
                        </span>
                      ) : (
                        <span
                          style={{
                            background: '#F1F5F9',
                            color: '#334155',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                          }}
                        >
                          Tersedia: {item.stock} {item.unit}
                        </span>
                      )}
                    </div>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', fontWeight: 'bold', color: '#0F172A' }}>
                      {item.name}
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: '#64748B' }}>
                      {item.description}
                    </p>
                  </div>

                  <div style={{ textAlign: 'right', minWidth: '90px' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#16A34A' }}>
                      {item.pointsCost.toLocaleString('id-ID')}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: '500' }}>
                      Poin / {item.unit}
                    </div>
                  </div>
                </div>

                {/* Quick Stock & Action Controls */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid #F1F5F9',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Atur Stok Cepat:</span>
                    <button
                      onClick={() => updateSembakoItem({ ...item, stock: Math.max(0, item.stock - 1) })}
                      style={{
                        padding: '4px 8px',
                        background: '#F1F5F9',
                        border: '1px solid #CBD5E1',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      -1
                    </button>
                    <button
                      onClick={() => updateSembakoItem({ ...item, stock: item.stock + 5 })}
                      style={{
                        padding: '4px 8px',
                        background: '#DCFCE7',
                        border: '1px solid #86EFAC',
                        color: '#15803D',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      +5
                    </button>
                    <button
                      onClick={() => updateSembakoItem({ ...item, stock: item.stock + 20 })}
                      style={{
                        padding: '4px 8px',
                        background: '#DCFCE7',
                        border: '1px solid #86EFAC',
                        color: '#15803D',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                      }}
                    >
                      +20
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      onClick={() => openEditModal(item)}
                      style={{
                        padding: '7px 12px',
                        background: '#EFF6FF',
                        border: '1px solid #93C5FD',
                        color: '#1D4ED8',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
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
                      onClick={() => setDeleteId(item.id)}
                      style={{
                        padding: '7px 10px',
                        background: '#FEF2F2',
                        border: '1px solid #FCA5A5',
                        color: '#DC2626',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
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

        {/* Modal Add / Edit Sembako */}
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
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold', color: '#0F172A' }}>
                {editingItem ? 'Edit Item Katalog' : 'Tambah Item Baru'}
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

            {errorMessage && (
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
                <span>{errorMessage}</span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', flex: 1 }}>
              {/* Category */}
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Kategori Penukaran:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setCategory('sembako')}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: category === 'sembako' ? '2px solid #16A34A' : '1px solid #CBD5E1',
                      background: category === 'sembako' ? '#DCFCE7' : '#FFFFFF',
                      color: category === 'sembako' ? '#15803D' : '#475569',
                      fontWeight: 'bold',
                      fontSize: '0.9rem',
                    }}
                  >
                    Paket Sembako RW
                  </button>
                  <button
                    type="button"
                    onClick={() => setCategory('voucher')}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      border: category === 'voucher' ? '2px solid #F59E0B' : '1px solid #CBD5E1',
                      background: category === 'voucher' ? '#FEF3C7' : '#FFFFFF',
                      color: category === 'voucher' ? '#B45309' : '#475569',
                      fontWeight: 'bold',
                      fontSize: '0.9rem',
                    }}
                  >
                    Voucher Warung
                  </button>
                </div>
              </div>

              {/* Item Name */}
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Nama Barang / Voucher:
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Beras Ramos 2.5 Kg atau Voucher Rp10.000"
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

              {/* Vendor Name (if voucher) */}
              {category === 'voucher' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                    Nama Warung / Toko Mitra:
                  </label>
                  <input
                    type="text"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    placeholder="Contoh: Warung Bu Siti RT 03"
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
              )}

              {/* Points Cost */}
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Harga Poin Penukaran:
                </label>
                <input
                  type="number"
                  value={pointsCost || ''}
                  onChange={(e) => setPointsCost(Number(e.target.value))}
                  placeholder="Contoh: 1500"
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

              {/* Stock and Unit Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                    Jumlah Stok:
                  </label>
                  <input
                    type="number"
                    value={stock || ''}
                    onChange={(e) => setStock(Number(e.target.value))}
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
                <div>
                  <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                    Satuan / Kemasan:
                  </label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="Pouch 1L / Kantong"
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

              {/* Description */}
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 'bold', color: '#334155', marginBottom: '6px' }}>
                  Keterangan / Lokasi Ambil:
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Ambil langsung di Balai RW 05 hari Sabtu/Minggu jam 09.00 - 12.00."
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
            </div>

            {/* Submit Button */}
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
                <span>{editingItem ? 'Simpan Perubahan' : 'Simpan Barang Baru'}</span>
              </button>
            </div>
          </div>
        </IonModal>

        {/* Delete Confirmation Alert */}
        <IonAlert
          isOpen={deleteId !== null}
          onDidDismiss={() => setDeleteId(null)}
          header="Konfirmasi Hapus"
          message="Apakah Anda yakin ingin menghapus barang ini dari katalog penukaran RW?"
          buttons={[
            {
              text: 'Batal',
              role: 'cancel',
            },
            {
              text: 'Hapus',
              role: 'destructive',
              handler: () => {
                if (deleteId) {
                  deleteSembakoItem(deleteId);
                  setDeleteId(null);
                }
              },
            },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default ManageSembako;
