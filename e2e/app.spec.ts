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
