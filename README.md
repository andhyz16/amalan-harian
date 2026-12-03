# Istiqamah — Checklist Amalan Islam Harian

Aplikasi web untuk mencatat, menjaga konsistensi, dan mengukur kualitas amalan Islam sehari-hari secara terstruktur, terhubung dengan GitHub Pages dan sinkronisasi data privat via GitHub Gist.

## Fitur Utama

- **Checklist Amalan Harian Lengkap**:
  - **Sholat Wajib 5 Waktu** dengan pencatatan kualitas (*Berjamaah*, *Tepat Waktu*, *Munfarid/Telat*, *Belum*).
  - **Sholat Sunnah**: Qabliyah Subuh, Dhuha, Rawatib, Qiyamullail/Tahajud & Witir.
  - **Tilawah Al-Qur'an**: Target halaman harian dengan tombol hitung cepat, Surah Al-Mulk harian, dan Surah Al-Kahfi otomatis setiap hari Jumat.
  - **Dzikir & Doa**: Dzikir Pagi, Dzikir Petang, serta target Istighfar & Shalawat.
  - **Amal & Akhlak**: Sedekah harian, Birrul Walidain, serta Puasa Sunnah Senin & Kamis otomatis muncul di harinya.
  - **Catatan Muhasabah & Syukur** harian + tampilan tanggal Masehi & Hijriah.
- **Pengukuran Konsistensi Terukur**:
  - **Skor Harian Berbobot (0–100%)** dan **Streak Istiqamah** dengan target minimal skor yang bisa disesuaikan (50%–80%).
  - **Peta Heatmap 6 Bulan ala GitHub** (klik kotak tanggal mana saja untuk membuka checklist hari tersebut).
  - **Grafik Tren 7 Hari & 30 Hari**, **Performa per Kategori**, dan **Rekap Kualitas Sholat 5 Waktu**.
- **Amalan Custom**: Tambah, aktifkan/nonaktifkan, ubah target, atau hapus amalan sesuai rutinitas Anda.
- **Sinkronisasi GitHub Gist (Privat) & Backup Lokal**:
  - Sinkronisasi lintas perangkat (HP & Laptop) ke Private Gist di akun GitHub Anda sendiri (token hanya disimpan di browser lokal).
  - Export & Import file JSON + tombol *Muat Data Contoh (70 Hari)* untuk mencoba tampilan statistik.
- **Mode Terang & Mode Malam** + responsif untuk HP dan desktop.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```

## Publikasi Gratis ke GitHub Pages

Repository ini sudah dilengkapi GitHub Actions workflow di `.github/workflows/deploy.yml`:

1. Buat repository baru di GitHub (misalnya `checklist-amalan-harian`).
2. Hubungkan dan push kode ini ke branch `main`:
   ```bash
   git remote add origin https://github.com/<username>/<nama-repo>.git
   git push -u origin main
   ```
3. Di repository GitHub, buka **Settings → Pages → Build and deployment → Source**, lalu pilih **GitHub Actions**.
4. Setiap kali Anda `git push` ke `main`, website akan otomatis ter-build dan online di `https://<username>.github.io/<nama-repo>/`.
