import { act, render, screen } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it } from 'vitest';

import { AppProvider, useApp } from './AppContext';

const Probe: React.FC = () => {
  const { currentUser, communityPool, donatePoints, poolProgress, poolStatusLabel } = useApp();

  return (
    <div>
      <span data-testid="user-points">{currentUser.points}</span>
      <span data-testid="collected">{communityPool.collectedPoints}</span>
      <span data-testid="donors">{communityPool.donorCount}</span>
      <span data-testid="percent">{poolProgress.percent}</span>
      <span data-testid="status">{poolStatusLabel}</span>
      <button onClick={() => donatePoints(200)}>donate-200</button>
      <button onClick={() => donatePoints(25)}>donate-25</button>
      <button onClick={() => donatePoints(999999)}>donate-too-much</button>
    </div>
  );
};

const renderProbe = () =>
  render(
    <AppProvider>
      <Probe />
    </AppProvider>,
  );

describe('AppContext — Community Pool', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('memuat data seed pool yang konsisten', () => {
    renderProbe();

    expect(screen.getByTestId('collected').textContent).toBe('14200');
    expect(screen.getByTestId('donors').textContent).toBe('19');
    expect(screen.getByTestId('percent').textContent).toBe('71');
    expect(screen.getByTestId('status').textContent).toBe('Aktif');
  });

  it('memotong poin user dan menambah progres pool saat sedekah', () => {
    renderProbe();
    expect(screen.getByTestId('user-points').textContent).toBe('2450');

    act(() => {
      screen.getByText('donate-200').click();
    });

    expect(screen.getByTestId('user-points').textContent).toBe('2250');
    expect(screen.getByTestId('collected').textContent).toBe('14400');
    // Donatur baru (Ibu Siti Khadijah belum ada di daftar seed)
    expect(screen.getByTestId('donors').textContent).toBe('20');
  });

  it('tidak menambah donorCount dua kali untuk donatur yang sama', () => {
    renderProbe();

    act(() => {
      screen.getByText('donate-200').click();
    });
    act(() => {
      screen.getByText('donate-200').click();
    });

    expect(screen.getByTestId('collected').textContent).toBe('14600');
    expect(screen.getByTestId('donors').textContent).toBe('20');
  });

  it('menolak nominal di bawah minimal tanpa mengubah poin', () => {
    renderProbe();

    act(() => {
      screen.getByText('donate-25').click();
    });

    expect(screen.getByTestId('user-points').textContent).toBe('2450');
    expect(screen.getByTestId('collected').textContent).toBe('14200');
  });

  it('menolak sedekah melebihi saldo poin', () => {
    renderProbe();

    act(() => {
      screen.getByText('donate-too-much').click();
    });

    expect(screen.getByTestId('user-points').textContent).toBe('2450');
    expect(screen.getByTestId('collected').textContent).toBe('14200');
  });
});
