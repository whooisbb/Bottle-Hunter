# Bottle-Hunter

Tugas Project KKNNT

## Community Pool (sedekah poin RW)

Fitur `Sedekah Poin` di halaman **Tukar Sembako** (`src/pages/Redeem.tsx`) memakai data layer berikut:

| Layer | File |
|---|---|
| Tipe data | `src/types/index.ts` — `CommunityPool`, `PoolDonor`, `PoolDonation`, `PoolRtBreakdown` |
| Seed data | `src/data/mockData.ts` — `INITIAL_COMMUNITY_POOL` |
| Aturan bisnis (pure) | `src/utils/poolLedger.ts` — `applyDonation`, `createPool`, `closePool`, `normalizePool` |
| Selector tampilan (pure) | `src/utils/poolSelectors.ts` — `getPoolProgress`, `getDonorRanking`, `getRtBreakdownWithShare`, `getPoolStatusLabel`, `getDaysLeft` |
| State & aksi | `src/context/AppContext.tsx` — `donatePoints`, `createCommunityPool`, `closeCommunityPool` |

Aturan penting:

- Minimal sedekah **100 poin**, jumlah harus bilangan bulat.
- Jumlah sedekah tidak boleh melebihi sisa target kampanye.
- `donorCount` selalu diturunkan dari `donors` sehingga donatur yang sama tidak dihitung dobel.
- `collectedPoints` dijepit di `targetPoints`; status otomatis menjadi `tercapai` saat target penuh.
- Data disimpan di `localStorage` key `bh_pool_v2`; data lama di `bh_pool` otomatis dimigrasikan lewat `normalizePool`.

Perintah verifikasi:

```bash
npm run test:unit   # 35 unit test (ledger, selector, context)
npm run dev         # http://localhost:5173
```
