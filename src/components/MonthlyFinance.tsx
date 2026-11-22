import React, { useEffect, useMemo, useState } from 'react';

import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { ActivityItem, MonthlyFinanceEntry } from '../types';
import { getActivityTimestamp } from '../utils/activityDate';
import './MonthlyFinance.css';

interface MonthlyFinanceProps {
  activities: ActivityItem[];
  history: MonthlyFinanceEntry[];
}

type FinanceUnit = 'poin' | 'rupiah';
type ChartMode = 'bar' | 'line';

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const NOTES_KEY = 'bh_finance_notes';

const currentKey = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

const getMonthKey = (activity: ActivityItem): string => {
  const date = new Date(getActivityTimestamp(activity));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

const formatValue = (value: number, unit: FinanceUnit): string =>
  unit === 'rupiah'
    ? `Rp${(value * 10).toLocaleString('id-ID')}`
    : `${value.toLocaleString('id-ID')} poin`;

const MonthlyFinance: React.FC<MonthlyFinanceProps> = ({ activities, history }) => {
  const todayKey = useMemo(() => currentKey(), []);
  const [unit, setUnit] = useState<FinanceUnit>('poin');
  const [mode, setMode] = useState<ChartMode>('bar');
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [notes, setNotes] = useState<Record<string, string>>(() => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(NOTES_KEY) ?? '{}');
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
      return Object.fromEntries(
        Object.entries(parsed).filter(([, value]) => typeof value === 'string')
      );
    } catch {
      return {};
    }
  });
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  const months = useMemo(() => {
    const real = new Map<string, { masuk: number; keluar: number }>();
    activities.forEach((activity) => {
      const key = getMonthKey(activity);
      const entry = real.get(key) ?? { masuk: 0, keluar: 0 };
      if (activity.points >= 0) {
        entry.masuk += activity.points;
      } else {
        entry.keluar += Math.abs(activity.points);
      }
      real.set(key, entry);
    });

    const liveKey = currentKey();
    // Aktivitas bulan lampau juga harus masuk grafik, bukan hanya bulan berjalan.
    const keys = new Set([...history.map((entry) => entry.key), ...real.keys(), liveKey]);
    return Array.from(keys)
      .map((key) => {
        const template = history.find((entry) => entry.key === key);
        const fallback: MonthlyFinanceEntry = {
          key,
          label: SHORT_MONTHS[Number(key.slice(5)) - 1] ?? key,
          year: Number(key.slice(0, 4)),
          poinMasuk: 0,
          poinKeluar: 0,
        };
        const base = template ?? fallback;
        const live = real.get(key);
        return {
          ...base,
          poinMasuk: base.poinMasuk + (live?.masuk ?? 0),
          poinKeluar: base.poinKeluar + (live?.keluar ?? 0),
        };
      })
      .sort((a, b) => a.key.localeCompare(b.key));
  }, [activities, history]);

  const selected = months.find((month) => month.key === selectedKey) ?? months[months.length - 1];
  const maxValue = Math.max(1, ...months.flatMap((month) => [month.poinMasuk, month.poinKeluar]));
  const totalMasuk = months.reduce((sum, month) => sum + month.poinMasuk, 0);
  const totalKeluar = months.reduce((sum, month) => sum + month.poinKeluar, 0);
  const animatedNet = useAnimatedNumber(totalMasuk - totalKeluar, 900);
  const selectedIndex = months.findIndex((month) => month.key === selected.key);
  const previous = months[selectedIndex - 1];
  const delta = previous
    ? selected.poinMasuk - selected.poinKeluar - (previous.poinMasuk - previous.poinKeluar)
    : 0;

  const linePoints = (field: 'poinMasuk' | 'poinKeluar'): string =>
    months
      .map((month, index) => {
        const x = (index / Math.max(1, months.length - 1)) * 100;
        const y = 100 - (month[field] / maxValue) * 100;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
      })
      .join(' ');
  const selectedDot = (field: 'poinMasuk' | 'poinKeluar') => ({
    cx: (selectedIndex / Math.max(1, months.length - 1)) * 100,
    cy: 100 - (selected[field] / maxValue) * 100,
  });

  const savedText = notes[selected.key] ?? selected.catatan ?? '';
  const draft = drafts[selected.key] ?? savedText;

  const handleSave = () => {
    const value = draft.trim();
    setNotes((previous) => ({ ...previous, [selected.key]: value }));
    setDrafts((previous) => {
      const next = { ...previous };
      delete next[selected.key];
      return next;
    });
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1400);
  };

  return (
    <div className="bh-finance">
      <div className="bh-finance-card">
        <div className="bh-finance-head">
          <div>
            <strong>Grafik Arus Poin Bulanan</strong>
            <span>6 bulan terakhir • data langsung dari aktivitas</span>
          </div>
          <div className="bh-finance-unit">
            <button
              type="button"
              className={unit === 'poin' ? 'is-active' : ''}
              onClick={() => setUnit('poin')}
            >
              Poin
            </button>
            <button
              type="button"
              className={unit === 'rupiah' ? 'is-active' : ''}
              onClick={() => setUnit('rupiah')}
            >
              Rp
            </button>
          </div>
        </div>

        <div className="bh-finance-toolbar">
          <div className="bh-finance-mode">
            <button
              type="button"
              className={mode === 'bar' ? 'is-active' : ''}
              onClick={() => setMode('bar')}
            >
              ▮ Batang
            </button>
            <button
              type="button"
              className={mode === 'line' ? 'is-active' : ''}
              onClick={() => setMode('line')}
            >
              〰 Garis
            </button>
          </div>
          <span className="bh-finance-hint">Ketuk {mode === 'bar' ? 'batang' : 'titik'} untuk detail</span>
        </div>

        <div className={`bh-finance-chart is-${mode}`}>
          <div className="bh-finance-axis">
            <span>{formatValue(maxValue, unit)}</span>
            <span>{formatValue(Math.round(maxValue / 2), unit)}</span>
            <span>0</span>
          </div>
          <div className="bh-finance-plot">
            <span className="bh-finance-grid is-top" />
            <span className="bh-finance-grid is-mid" />
            <span className="bh-finance-grid is-base" />

            {mode === 'bar' ? (
              <div className="bh-finance-bars">
                {months.map((month, index) => (
                  <button
                    type="button"
                    key={month.key}
                    className={`bh-finance-group ${month.key === selected.key ? 'is-selected' : ''}`}
                    onClick={() => setSelectedKey(month.key)}
                    aria-label={`${month.label} ${month.year}`}
                    style={{ animationDelay: `${index * 0.07}s` }}
                  >
                    <span className="bh-finance-tip">
                      +{month.poinMasuk.toLocaleString('id-ID')} / -{month.poinKeluar.toLocaleString('id-ID')}
                    </span>
                    <span className="bh-finance-bar-pair">
                      <span
                        className="bh-finance-bar is-in"
                        style={{
                          height: `${month.poinMasuk === 0 ? 0 : Math.max(3, (month.poinMasuk / maxValue) * 100)}%`,
                          animationDelay: `${index * 0.07}s`,
                        }}
                      />
                      <span
                        className="bh-finance-bar is-out"
                        style={{
                          height: `${month.poinKeluar === 0 ? 0 : Math.max(3, (month.poinKeluar / maxValue) * 100)}%`,
                          animationDelay: `${index * 0.07 + 0.08}s`,
                        }}
                      />
                    </span>
                    <span className="bh-finance-month">{month.label}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="bh-finance-line-wrap">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="bh-finance-line" role="img" aria-label="Grafik garis arus poin bulanan">
                  <polyline className="bh-finance-path is-in" points={linePoints('poinMasuk')} />
                  <polyline className="bh-finance-path is-out" points={linePoints('poinKeluar')} />
                  <line
                    className="bh-finance-cursor"
                    x1={(selectedIndex / Math.max(1, months.length - 1)) * 100}
                    x2={(selectedIndex / Math.max(1, months.length - 1)) * 100}
                    y1="0"
                    y2="100"
                  />
                  <circle className="bh-finance-dot is-in" {...selectedDot('poinMasuk')} r="1.8" />
                  <circle className="bh-finance-dot is-out" {...selectedDot('poinKeluar')} r="1.8" />
                </svg>
                <div className="bh-finance-line-labels">
                  {months.map((month) => (
                    <button
                      type="button"
                      key={month.key}
                      className={month.key === selected.key ? 'is-active' : ''}
                      onClick={() => setSelectedKey(month.key)}
                    >
                      {month.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bh-finance-legend">
          <span>
            <i className="is-in" /> Poin masuk (setor)
          </span>
          <span>
            <i className="is-out" /> Poin keluar (tukar/sedekah)
          </span>
        </div>

        <div className="bh-finance-summary">
          <div>
            <span>Total Masuk</span>
            <strong className="is-in">+{formatValue(totalMasuk, unit)}</strong>
          </div>
          <div>
            <span>Total Keluar</span>
            <strong className="is-out">-{formatValue(totalKeluar, unit)}</strong>
          </div>
          <div>
            <span>Saldo Bersih</span>
            <strong>
              {unit === 'rupiah'
                ? `Rp${(animatedNet * 10).toLocaleString('id-ID')}`
                : `${animatedNet.toLocaleString('id-ID')} poin`}
            </strong>
          </div>
        </div>
      </div>

      <div className="bh-finance-card bh-finance-notes">
        <div className="bh-finance-head">
          <div>
            <strong>Catatan Keuangan Bulanan</strong>
            <span>Tersimpan otomatis di perangkat ini</span>
          </div>
          <span className="bh-finance-month-chip">
            {selected.label} {selected.year}
          </span>
        </div>

        <div className="bh-finance-month-tabs">
          {months.map((month) => (
            <button
              type="button"
              key={month.key}
              className={month.key === selected.key ? 'is-active' : ''}
              onClick={() => setSelectedKey(month.key)}
            >
              {month.label}
            </button>
          ))}
        </div>

        {previous && (
          <div className={`bh-finance-delta ${delta >= 0 ? 'is-up' : 'is-down'}`}>
            <span>
              Dibanding {previous.label}: saldo {delta >= 0 ? 'naik' : 'turun'}
            </span>
            <strong>
              {delta >= 0 ? '▲ +' : '▼ '}
              {formatValue(Math.abs(delta), unit)}
            </strong>
          </div>
        )}

        <div className="bh-finance-month-stats">
          <div>
            <span>Pemasukan</span>
            <strong className="is-in">+{formatValue(selected.poinMasuk, unit)}</strong>
          </div>
          <div>
            <span>Pengeluaran</span>
            <strong className="is-out">-{formatValue(selected.poinKeluar, unit)}</strong>
          </div>
          <div>
            <span>Saldo</span>
            <strong>{formatValue(selected.poinMasuk - selected.poinKeluar, unit)}</strong>
          </div>
        </div>

        <label className="bh-finance-note-label" htmlFor="bh-finance-note">
          Catatan {selected.label} {selected.year}
        </label>
        <textarea
          id="bh-finance-note"
          className="bh-finance-note-input"
          value={draft}
          onChange={(event) =>
            setDrafts((previous) => ({ ...previous, [selected.key]: event.target.value }))
          }
          placeholder="Tulis catatan keuangan bulan ini..."
          rows={3}
        />
        <button
          type="button"
          className={`bh-finance-save ${justSaved ? 'is-saved' : ''}`}
          onClick={handleSave}
        >
          {justSaved ? '✓ Catatan Tersimpan' : 'Simpan Catatan'}
        </button>

        <div className="bh-finance-note-list">
          {months
            .filter((month) => (notes[month.key] ?? month.catatan ?? '').trim())
            .map((month, index) => (
              <button
                type="button"
                key={month.key}
                className={`bh-finance-note-item ${month.key === selected.key ? 'is-selected' : ''}`}
                onClick={() => setSelectedKey(month.key)}
                style={{ animationDelay: `${index * 0.06}s` }}
              >
                <span className="bh-finance-note-month">{month.label}</span>
                <span className="bh-finance-note-text">{notes[month.key] ?? month.catatan}</span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default MonthlyFinance;
