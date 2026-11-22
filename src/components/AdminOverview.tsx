import React, { useMemo } from 'react';

import { useApp } from '../context/AppContext';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

import AllocationDonut from './AllocationDonut';
import './AdminOverview.css';

const AdminOverview: React.FC = () => {
  const { ledger, communityPool, sembakoItems, warungVouchers } = useApp();

  const segments = useMemo(
    () => [
      {
        label: 'Sembako & Poin',
        percent: ledger.allocations.sembakoAndPoints.percent,
        color: '#16a34a',
      },
      {
        label: 'Insentif Petugas',
        percent: ledger.allocations.officerIncentive.percent,
        color: '#f59e0b',
      },
      {
        label: 'Operasional RW',
        percent: ledger.allocations.operationalRW.percent,
        color: '#6366f1',
      },
    ],
    [ledger]
  );

  const lowStock = useMemo(
    () =>
      [...sembakoItems, ...warungVouchers]
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 4),
    [sembakoItems, warungVouchers]
  );

  const donorPercent = Math.min(
    100,
    Math.round((communityPool.collectedPoints / Math.max(1, communityPool.targetPoints)) * 100)
  );
  const animatedCollected = useAnimatedNumber(communityPool.collectedPoints, 1000);

  return (
    <section className="dash-admin">
      <div className="dash-section-head">
        <div>
          <strong>Ringkasan Pengurus RW</strong>
          <span>Alokasi dana, stok, dan kas solidaritas warga</span>
        </div>
        <span className="dash-admin-chip">Admin RW 05</span>
      </div>

      <div className="dash-admin-donut">
        <AllocationDonut total={ledger.totalRevenue} segments={segments} />
      </div>

      <div className="dash-admin-panel">
        <div className="dash-admin-panel-head">
          <strong>Stok perlu dipantau</strong>
          <span>4 item tersisa paling sedikit</span>
        </div>
        <div className="dash-admin-stock">
          {lowStock.map((item, index) => (
            <div
              key={item.id}
              className="dash-admin-stock-row"
              style={{ '--i': index } as React.CSSProperties}
            >
              <span className="dash-admin-stock-icon" aria-hidden="true">
                {item.icon && item.icon.length <= 2 ? item.icon : '📦'}
              </span>
              <div className="dash-admin-stock-body">
                <div className="dash-admin-stock-title">
                  <span>{item.name}</span>
                  <strong>{item.stock}</strong>
                </div>
                <div className="dash-admin-stock-track">
                  <span
                    className={item.stock <= 20 ? 'is-low' : ''}
                    style={{ width: `${Math.min(100, (item.stock / 30) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-admin-panel">
        <div className="dash-admin-panel-head">
          <strong>Kas Solidaritas</strong>
          <span>{donorPercent}% dari target pengumpulan</span>
        </div>
        <div className="dash-admin-donor">
          <div className="dash-admin-donor-value">
            {animatedCollected.toLocaleString('id-ID')} /{' '}
            {communityPool.targetPoints.toLocaleString('id-ID')} poin
          </div>
          <div className="dash-admin-donor-track">
            <span style={{ width: `${donorPercent}%` }} />
          </div>
          <div className="dash-admin-donor-foot">
            ❤️ {communityPool.donorCount} warga sudah ikut sedekah poin
          </div>
        </div>
      </div>

      <div className="dash-admin-panel">
        <div className="dash-admin-panel-head">
          <strong>Batch penjualan terakhir</strong>
          <span>{ledger.batches.length} batch tercatat</span>
        </div>
        <div className="dash-admin-batches">
          {ledger.batches.map((batch, index) => (
            <div
              key={batch.id}
              className="dash-admin-batch"
              style={{ '--i': index } as React.CSSProperties}
            >
              <span className="dash-admin-batch-no">{batch.batchNo}</span>
              <span className="dash-admin-batch-date">{batch.date}</span>
              <strong>Rp{batch.revenue.toLocaleString('id-ID')}</strong>
              <span className={`dash-admin-batch-status ${batch.status === 'Terverifikasi' ? 'is-ok' : ''}`}>
                {batch.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AdminOverview;
