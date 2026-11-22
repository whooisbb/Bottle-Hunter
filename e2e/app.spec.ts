import { expect, test } from '@playwright/test';

test('menampilkan beranda setelah membuka root url', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.locator('ion-content')).toContainText('Tabungan Poin Daur Ulang');
});

test('halaman riwayat menampilkan transaksi dan pusat notifikasi', async ({ page }) => {
  await page.goto('/riwayat');
  await expect(page.locator('ion-content')).toContainText('Riwayat Transaksi');
  await expect(page.locator('.bh-hist-row').first()).toBeVisible();
  await expect(page.locator('.bh-notif-trigger')).toBeVisible();
});

test('dashboard petugas menampilkan statistik dan antrean jemputan', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bh_current_role', 'petugas'));
  await page.goto('/dashboard');
  await expect(page.locator('ion-content')).toContainText('Shift Petugas Karang Taruna');
  await expect(page.locator('.dash-stat').first()).toBeVisible();
  await expect(page.locator('.dash-queue-item').first()).toBeVisible();
});

test('dashboard admin menampilkan ringkasan pengurus RW', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bh_current_role', 'admin'));
  await page.goto('/dashboard');
  await expect(page.locator('ion-content')).toContainText('Ringkasan Pengurus RW 05');
  await expect(page.locator('.dash-admin')).toBeVisible();
});
