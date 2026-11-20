export interface WargaLevel {
  level: number;
  name: string;
  minPoints: number;
  icon: string;
  color: string;
}

export const WARGA_LEVELS: WargaLevel[] = [
  { level: 1, name: 'Pemula Hijau', minPoints: 0, icon: '🌱', color: '#16a34a' },
  { level: 2, name: 'Pemburu Botol', minPoints: 1500, icon: '🥉', color: '#d97706' },
  { level: 3, name: 'Juara Daur Ulang', minPoints: 3000, icon: '🥈', color: '#475569' },
  { level: 4, name: 'Duta RW 05', minPoints: 6000, icon: '🥇', color: '#b45309' },
  { level: 5, name: 'Legenda Hijau', minPoints: 10000, icon: '👑', color: '#7c3aed' },
];

export interface LevelInfo {
  current: WargaLevel;
  next: WargaLevel | null;
  progress: number;
  remaining: number;
}

export const getLevelInfo = (points: number): LevelInfo => {
  let index = 0;
  WARGA_LEVELS.forEach((item, i) => {
    if (points >= item.minPoints) index = i;
  });

  const current = WARGA_LEVELS[index];
  const next = WARGA_LEVELS[index + 1] ?? null;

  return {
    current,
    next,
    progress: next
      ? Math.min(
          100,
          Math.round(((points - current.minPoints) / (next.minPoints - current.minPoints)) * 100)
        )
      : 100,
    remaining: next ? Math.max(0, next.minPoints - points) : 0,
  };
};
