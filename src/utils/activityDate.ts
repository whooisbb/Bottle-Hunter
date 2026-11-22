import type { ActivityItem } from '../types';

const MONTH_LOOKUP: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  mei: 4,
  jun: 5,
  jul: 6,
  agu: 7,
  aug: 7,
  sep: 8,
  okt: 9,
  nov: 10,
  des: 11,
};

/**
 * Mengubah format tanggal aktivitas (termasuk "Baru saja" / "Hari ini") menjadi
 * timestamp agar bisa diurutkan dan difilter dengan andal.
 */
export const parseActivityDate = (dateText: string, now: Date = new Date()): number => {
  const value = dateText.trim().toLowerCase();
  const timeMatch = value.match(/(\d{1,2}):(\d{2})/);
  const hours = timeMatch ? Number(timeMatch[1]) : now.getHours();
  const minutes = timeMatch ? Number(timeMatch[2]) : now.getMinutes();

  const result = new Date(now);
  result.setHours(hours, minutes, 0, 0);

  if (value.startsWith('baru saja') || value.startsWith('hari ini')) {
    return result.getTime();
  }

  if (value.startsWith('kemarin')) {
    result.setDate(result.getDate() - 1);
    return result.getTime();
  }

  const match = value.match(/(\d{1,2})\s+([a-z]{3})\s+(\d{4})/);
  if (match) {
    const month = MONTH_LOOKUP[match[2].slice(0, 3)];
    if (month !== undefined) {
      return new Date(Number(match[3]), month, Number(match[1]), hours, minutes).getTime();
    }
  }

  return result.getTime();
};

/** Memakai timestamp asli bila tersedia, fallback ke parser string untuk data lama. */
export const getActivityTimestamp = (
  activity: Pick<ActivityItem, 'date' | 'timestamp'>,
  now: Date = new Date()
): number =>
  typeof activity.timestamp === 'number' && Number.isFinite(activity.timestamp)
    ? activity.timestamp
    : parseActivityDate(activity.date, now);

/** Label relatif untuk notifikasi, dihitung dari timestamp agar tidak basi. */
export const formatRelativeTime = (timestamp: number, now: number = Date.now()): string => {
  if (!Number.isFinite(timestamp)) return 'Waktu tidak diketahui';
  const diffMinutes = Math.max(0, Math.round((now - timestamp) / 60000));
  if (diffMinutes < 1) return 'Baru saja';
  if (diffMinutes < 60) return `${diffMinutes} menit lalu`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return new Date(timestamp).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatAbsoluteDate = (timestamp: number): string =>
  new Date(timestamp).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export const formatDayHeading = (timestamp: number, now: Date = new Date()): string => {
  const date = new Date(timestamp);
  const today = new Date(now);
  const yesterday = new Date(now);
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Hari ini';
  if (date.toDateString() === yesterday.toDateString()) return 'Kemarin';
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
};
