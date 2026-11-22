import {
  IonContent,
  IonHeader,
  IonIcon,
  IonModal,
  IonPage,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonToolbar,
} from '@ionic/react';
import {
  arrowDownOutline,
  arrowUpOutline,
  calendarOutline,
  checkmarkCircleOutline,
  chevronForwardOutline,
  closeOutline,
  copyOutline,
  funnelOutline,
  giftOutline,
  heartOutline,
  swapHorizontalOutline,
  walletOutline,
} from 'ionicons/icons';
import React, { useMemo, useState } from 'react';

import NotificationCenter from '../components/NotificationCenter';
import { useApp } from '../context/AppContext';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { ActivityItem } from '../types';
import {
  formatAbsoluteDate,
  formatDayHeading,
  formatRelativeTime,
  getActivityTimestamp,
} from '../utils/activityDate';
import './Riwayat.css';

type TypeFilter = 'all' | 'deposit' | 'redeem' | 'donation';
type RangeFilter = 'all' | '7' | '30' | 'month';
type SortMode = 'newest' | 'oldest' | 'highest' | 'lowest';

const TYPE_FILTERS: { key: TypeFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'deposit', label: 'Setoran' },
  { key: 'redeem', label: 'Penukaran' },
  { key: 'donation', label: 'Sedekah' },
];

const TYPE_META: Record<
  ActivityItem['type'],
  { label: string; icon: string; color: string; background: string }
> = {
  deposit: {
    label: 'Setoran',
    icon: swapHorizontalOutline,
    color: '#15803D',
    background: '#DCFCE7',
  },
  redeem: {
    label: 'Penukaran',
    icon: giftOutline,
    color: '#B45309',
    background: '#FEF3C7',
  },
  donation: {
    label: 'Sedekah',
    icon: heartOutline,
    color: '#BE123C',
    background: '#FFE4E6',
  },
};

const Riwayat: React.FC = () => {
  const { activities, currentUser, currentRole } = useApp();
  const animatedSaldo = useAnimatedNumber(currentUser.points);
  const now = useMemo(() => new Date(), []);

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [range, setRange] = useState<RangeFilter>('all');
  const [sort, setSort] = useState<SortMode>('newest');
  const [selected, setSelected] = useState<ActivityItem | null>(null);
  const [copied, setCopied] = useState(false);

  // Aktivitas lama tanpa userId hanya dianggap milik warga (data warisan).
  const owned = useMemo(
    () =>
      activities.filter(
        (activity) =>
          activity.userId === currentUser.id ||
          (currentRole === 'warga' && !activity.userId)
      ),
    [activities, currentRole, currentUser.id]
  );

  const chronological = useMemo(
    () => [...owned].sort((a, b) => getActivityTimestamp(b, now) - getActivityTimestamp(a, now)),
    [owned, now]
  );

  // Saldo setelah tiap transaksi: pakai nilai yang disimpan saat transaksi,
  // dengan fallback rekonstruksi untuk data lama.
  const saldoMap = useMemo(() => {
    const map = new Map<string, number>();
    let balance = currentUser.points;
    chronological.forEach((activity) => {
      map.set(
        activity.id,
        typeof activity.balanceAfter === 'number' ? activity.balanceAfter : balance
      );
      balance -= activity.points;
    });
    return map;
  }, [chronological, currentUser.points]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const result = chronological.filter((activity) => {
      if (typeFilter !== 'all' && activity.type !== typeFilter) return false;

      const timestamp = getActivityTimestamp(activity, now);
      if (range === '7' && timestamp < now.getTime() - 7 * 24 * 60 * 60 * 1000) return false;
      if (range === '30' && timestamp < now.getTime() - 30 * 24 * 60 * 60 * 1000) return false;
      if (range === 'month' && timestamp < monthStart) return false;

      if (!needle) return true;
      const haystack = [
        activity.title,
        activity.description,
        activity.reference ?? '',
        activity.metadata?.category ?? '',
        activity.metadata?.vendor ?? '',
        TYPE_META[activity.type].label,
        activity.status,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(needle);
    });

    return result.sort((a, b) => {
      if (sort === 'oldest') {
        return getActivityTimestamp(a, now) - getActivityTimestamp(b, now);
      }
      if (sort === 'highest') return b.points - a.points;
      if (sort === 'lowest') return a.points - b.points;
      return getActivityTimestamp(b, now) - getActivityTimestamp(a, now);
    });
  }, [chronological, query, typeFilter, range, sort, now]);

  const totalMasuk = visible
    .filter((activity) => activity.points > 0)
    .reduce((sum, activity) => sum + activity.points, 0);
  const totalKeluar = visible
    .filter((activity) => activity.points < 0)
    .reduce((sum, activity) => sum + Math.abs(activity.points), 0);

  const openReceipt = (activity: ActivityItem) => {
    setCopied(false);
    setSelected(activity);
  };

  const copyReceipt = async () => {
    if (!selected) return;
    const saldoAfter = saldoMap.get(selected.id) ?? currentUser.points;
    const text = [
      'BOTTLE HUNTER RW 05 — STRUK TRANSAKSI',
      selected.title,
      `Status: ${selected.status}`,
      `Waktu: ${formatAbsoluteDate(getActivityTimestamp(selected, now))}`,
      `Kode: ${selected.reference ?? '-'}`,
      `Poin: ${selected.points > 0 ? '+' : ''}${selected.points.toLocaleString('id-ID')}`,
      `Saldo setelah transaksi: ${saldoAfter.toLocaleString('id-ID')} poin`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: '#DCFCE7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                }}
              >
                🧾
              </span>
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#64748B',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                  }}
                >
                  Bottle Hunter RW 05
                </div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1E293B' }}>
                  Riwayat Transaksi
                </div>
              </div>
            </div>
            <NotificationCenter />
          </div>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen style={{ '--background': '#F8FAFC' } as React.CSSProperties}>
        <div className="bh-hist-wrap">
          <div className="bh-hist-intro">
            <span className="bh-hist-avatar" aria-hidden="true">
              {currentRole === 'petugas' ? '🛵' : currentRole === 'admin' ? '👨‍💼' : '👩'}
            </span>
            <div>
              <strong>{currentUser.name}</strong>
              <span>
                RT {currentUser.rt} / RW {currentUser.rw} · {owned.length} transaksi tercatat
              </span>
            </div>
          </div>

          <div className="bh-hist-summary">
            <div className="bh-hist-stat is-primary">
              <span className="bh-hist-stat-icon"><IonIcon icon={walletOutline} /></span>
              <span className="bh-hist-stat-label">Saldo saat ini</span>
              <strong className="bh-hist-stat-value">
                {animatedSaldo.toLocaleString('id-ID')}
              </strong>
              <span className="bh-hist-stat-unit">poin</span>
            </div>
            <div className="bh-hist-stat">
              <span className="bh-hist-stat-icon is-in"><IonIcon icon={arrowUpOutline} /></span>
              <span className="bh-hist-stat-label">Poin masuk</span>
              <strong className="bh-hist-stat-value">
                {totalMasuk.toLocaleString('id-ID')}
              </strong>
              <span className="bh-hist-stat-unit">dari filter ini</span>
            </div>
            <div className="bh-hist-stat">
              <span className="bh-hist-stat-icon is-out"><IonIcon icon={arrowDownOutline} /></span>
              <span className="bh-hist-stat-label">Poin keluar</span>
              <strong className="bh-hist-stat-value">
                {totalKeluar.toLocaleString('id-ID')}
              </strong>
              <span className="bh-hist-stat-unit">dari filter ini</span>
            </div>
          </div>

          <div className="bh-hist-search">
            <IonSearchbar
              value={query}
              onIonInput={(event) => setQuery(event.detail.value ?? '')}
              placeholder="Cari transaksi atau kode voucher..."
              debounce={150}
              animated={false}
              showCancelButton="never"
            />
          </div>

          <div className="bh-hist-chips" role="group" aria-label="Filter jenis transaksi">
            {TYPE_FILTERS.map((filter) => (
              <button
                type="button"
                key={filter.key}
                className={typeFilter === filter.key ? 'is-active' : ''}
                onClick={() => setTypeFilter(filter.key)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="bh-hist-selects">
            <label>
              <IonIcon icon={calendarOutline} aria-hidden="true" />
              <span className="bh-sr-only">Filter waktu</span>
              <IonSelect
                value={range}
                interface="popover"
                aria-label="Filter waktu"
                onIonChange={(event) => setRange(event.detail.value as RangeFilter)}
              >
                <IonSelectOption value="all">Semua waktu</IonSelectOption>
                <IonSelectOption value="7">7 hari terakhir</IonSelectOption>
                <IonSelectOption value="30">30 hari terakhir</IonSelectOption>
                <IonSelectOption value="month">Bulan ini</IonSelectOption>
              </IonSelect>
            </label>
            <label>
              <IonIcon icon={funnelOutline} aria-hidden="true" />
              <span className="bh-sr-only">Urutkan transaksi</span>
              <IonSelect
                value={sort}
                interface="popover"
                aria-label="Urutkan transaksi"
                onIonChange={(event) => setSort(event.detail.value as SortMode)}
              >
                <IonSelectOption value="newest">Terbaru</IonSelectOption>
                <IonSelectOption value="oldest">Terlama</IonSelectOption>
                <IonSelectOption value="highest">Poin terbesar</IonSelectOption>
                <IonSelectOption value="lowest">Poin terkecil</IonSelectOption>
              </IonSelect>
            </label>
          </div>

          <div className="bh-hist-count">
            Menampilkan {visible.length} dari {owned.length} transaksi
          </div>

          {visible.length === 0 ? (
            <div className="bh-hist-empty">
              <span aria-hidden="true">🔍</span>
              <strong>Tidak ada transaksi cocok</strong>
              <p>Coba kata kunci lain atau longgarkan filter tanggal dan jenis.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setTypeFilter('all');
                  setRange('all');
                }}
              >
                Reset filter
              </button>
            </div>
          ) : (
            <div className="bh-hist-list">
              {visible.map((activity, index) => {
                const meta = TYPE_META[activity.type];
                const timestamp = getActivityTimestamp(activity, now);
                const heading = formatDayHeading(timestamp, now);
                const previousHeading =
                  index > 0 ? formatDayHeading(getActivityTimestamp(visible[index - 1], now), now) : null;
                const isIncome = activity.points >= 0;

                return (
                  <React.Fragment key={activity.id}>
                    {heading !== previousHeading && (
                      <div className="bh-hist-divider">{heading}</div>
                    )}
                    <button
                      type="button"
                      className="bh-hist-row"
                      style={{ animationDelay: `${Math.min(index, 8) * 0.045}s` }}
                      onClick={() => openReceipt(activity)}
                    >
                      <span
                        className="bh-hist-row-icon"
                        style={{ color: meta.color, background: meta.background }}
                      >
                        <IonIcon icon={meta.icon} />
                      </span>
                      <span className="bh-hist-row-body">
                        <span className="bh-hist-row-title">{activity.title}</span>
                        <span className="bh-hist-row-desc">{activity.description}</span>
                        <span className="bh-hist-row-meta">
                          <span className="bh-hist-row-kind">{meta.label}</span>
                          <span>{formatRelativeTime(timestamp, now.getTime())}</span>
                          {activity.reference && (
                            <span className="bh-hist-row-ref">#{activity.reference}</span>
                          )}
                        </span>
                      </span>
                      <span className="bh-hist-row-end">
                        <strong className={isIncome ? 'is-income' : 'is-expense'}>
                          {isIncome ? '+' : ''}
                          {activity.points.toLocaleString('id-ID')}
                        </strong>
                        <IonIcon icon={chevronForwardOutline} />
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          )}

          <p className="bh-hist-note">
            Setiap transaksi tersimpan di perangkat ini. Ketuk baris untuk melihat struk dan saldo
            setelah transaksi.
          </p>
        </div>

        <IonModal
          isOpen={!!selected}
          onDidDismiss={() => setSelected(null)}
          className="bh-receipt-modal"
        >
          {selected && (
            <div className="bh-receipt-sheet">
              <div className="bh-receipt-header">
                <div>
                  <span className="bh-receipt-eyebrow">Struk Transaksi</span>
                  <strong>{selected.title}</strong>
                </div>
                <button
                  type="button"
                  aria-label="Tutup struk"
                  onClick={() => setSelected(null)}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              <IonContent className="bh-receipt-content">
                <div className="bh-receipt-hero">
                  <span
                    className="bh-receipt-badge"
                    style={{
                      color: TYPE_META[selected.type].color,
                      background: TYPE_META[selected.type].background,
                    }}
                  >
                    <IonIcon icon={TYPE_META[selected.type].icon} />
                    {TYPE_META[selected.type].label}
                  </span>
                  <strong className={selected.points >= 0 ? 'is-income' : 'is-expense'}>
                    {selected.points >= 0 ? '+' : ''}
                    {selected.points.toLocaleString('id-ID')} poin
                  </strong>
                  <span className={selected.status === 'Berhasil' ? 'is-success' : 'is-pending'}>
                    <IonIcon icon={checkmarkCircleOutline} /> {selected.status}
                  </span>
                </div>

                <div className="bh-receipt-lines">
                  <div>
                    <span>Waktu transaksi</span>
                    <strong>{formatAbsoluteDate(getActivityTimestamp(selected, now))}</strong>
                  </div>
                  <div>
                    <span>Catatan waktu</span>
                    <strong>{selected.date}</strong>
                  </div>
                  <div>
                    <span>Kode referensi</span>
                    <strong>{selected.reference ?? 'Tidak tersedia'}</strong>
                  </div>
                  {selected.metadata?.weightKg !== undefined && (
                    <div>
                      <span>Berat terukur</span>
                      <strong>{selected.metadata.weightKg} Kg</strong>
                    </div>
                  )}
                  {selected.metadata?.category && (
                    <div>
                      <span>Kategori</span>
                      <strong>{selected.metadata.category}</strong>
                    </div>
                  )}
                  {selected.metadata?.bonusPoints !== undefined &&
                    selected.metadata.bonusPoints > 0 && (
                      <div>
                        <span>Bonus bersih</span>
                        <strong>+{selected.metadata.bonusPoints.toLocaleString('id-ID')} poin</strong>
                      </div>
                    )}
                  {selected.metadata?.vendor && (
                    <div>
                      <span>Lokasi / mitra</span>
                      <strong>{selected.metadata.vendor}</strong>
                    </div>
                  )}
                  <div>
                    <span>Keterangan</span>
                    <strong>{selected.description}</strong>
                  </div>
                  <div className="bh-receipt-line-total">
                    <span>Saldo setelah transaksi</span>
                    <strong>
                      {(saldoMap.get(selected.id) ?? currentUser.points).toLocaleString('id-ID')} poin
                    </strong>
                  </div>
                </div>
              </IonContent>

              <div className="bh-receipt-footer">
                <button type="button" onClick={copyReceipt}>
                  <IonIcon icon={copyOutline} />
                  {copied ? 'Ringkasan disalin' : 'Salin ringkasan struk'}
                </button>
              </div>
            </div>
          )}
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Riwayat;
