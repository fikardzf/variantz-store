# Variantz Store Customizer

Static single-page website untuk custom t-shirt design Variantz Store. Project ini tetap ringan, tanpa package tambahan, dan bisa dijalankan dengan `npm run dev`.

## Update Final Patch

Improvisasi utama:

- Refactor ringan: konfigurasi warna, harga, WhatsApp, ukuran, dan daftar design dipindahkan ke `src/config.js`.
- Styling utama dipindahkan ke `src/styles.css`.
- Logic customizer dipindahkan ke `src/app.js`.
- Desktop dibuat lebih compact dengan sticky preview dan control panel di kanan.
- Mobile dibuat lebih ringkas dengan accordion controls dan sticky action bar bawah.
- User bisa upload logo sendiri tanpa package tambahan.
- Logo upload langsung tampil di preview, bisa diatur posisi/ukuran, bisa di-lock untuk depan/belakang, dan ikut masuk ke final PNG.
- Ringkasan checkout lebih jelas, termasuk posisi X/Y dan ukuran logo untuk depan/belakang.
- WhatsApp message otomatis membawa detail warna, size, quantity, design, posisi logo, ukuran logo, diskon, dan total.
- `dist/` tidak disertakan sebagai source. Jalankan `npm run build` untuk generate ulang.

## Struktur Folder

```text
variantz-store-main/
├── index.html
├── package.json
├── package-lock.json
├── netlify.toml
├── README.md
├── scripts/
│   ├── build.cjs
│   ├── check.cjs
│   └── dev-server.cjs
├── src/
│   ├── app.js
│   ├── config.js
│   └── styles.css
└── public/
    ├── mockups/
    │   ├── front/
    │   └── back/
    └── designs/
```

## Menjalankan Local Development

```bash
npm install
npm run dev
```

Buka browser ke:

```text
http://localhost:5173/
```

## Build Production

```bash
npm run build
```

Hasil build akan masuk ke folder:

```text
dist/
```

## Preview Hasil Build

```bash
npm run preview
```

Buka browser ke:

```text
http://localhost:4173/
```

## Deploy ke Netlify

File `netlify.toml` sudah disiapkan:

```toml
[build]
  command = "npm run build"
  publish = "dist"
```

Netlify akan menjalankan build dari source dan publish folder `dist/`.

## Cara Mengubah Konfigurasi

Semua konfigurasi utama sekarang ada di:

```text
src/config.js
```

Yang bisa diubah:

- `whatsappNumber`
- `priceTable`
- `sizes`
- `colors`
- `designs`
- `maxUploadSizeMB`
- `discount`

## Cara Mengganti Asset

- Mockup kaos depan: `public/mockups/front/`
- Mockup kaos belakang: `public/mockups/back/`
- Logo/design gallery: `public/designs/`

Pastikan logo/design menggunakan format `.png` transparan agar hasil overlay di kaos tetap rapi.

## Script yang Tersedia

```bash
npm run dev      # menjalankan static dev server
npm run build    # copy file production ke dist/
npm run preview  # preview folder dist/
npm run check    # validasi struktur dasar + build
```
