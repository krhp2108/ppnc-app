# Status proyek PPNC (per 8 Des 2026)

Ringkasan progres dari percakapan awal di claude.ai, supaya bisa dilanjutkan di Claude Code tanpa mengulang.

## Sudah berjalan

- **Aplikasi crew** live di https://krhp2108.github.io/ppnc-app/. Server Apps Script terpasang di Google Sheet "PPNC Indonesia" dan sudah dipakai login oleh Director (D2587237, Kenny Robert).
  - Fiturnya: splash, login ID Herbalife + PIN, Beranda (kehadiran per level PT/MT/GET/WT/SPV), Check-in (satu kotak ID, info peserta, jam dan tanda telat), Rundown, Video, Crew (kartu ID per tim, sesuai chain of command), dan Pengaturan (tema, upload SQL/CSV dari phpMyAdmin, jam mulai acara, ekspor/reset).
  - Desain mengikuti aplikasi Antler Faith milik pemilik (kartu kaca, Sora, menu bawah melayang) dengan aksen merah PPNC. Header berupa pita merah, dan seluruh aplikasi dimulai di bawah status bar iPhone.
- **Deploy otomatis** dari GitHub Actions: Pages + clasp. Script ID dan Deployment ID sudah tersimpan di workflow.
- **Tab Video** (8 Des): tim Creative mengunggah cuplikan langsung ke Google Drive `PPNC Video/Mentah`, dan semua crew mendownload hasilnya dari `PPNC Video/Hasil`.

## Menunggu tindakan pemilik

- [ ] Jalankan `setupVideo` sekali di editor Apps Script untuk memberi izin Drive. Sampai ini dilakukan, panggilan ke server bisa gagal karena scope baru belum diizinkan.
- [ ] Kirim video referensi highlight PPNC sebelumnya, lalu lengkapi bagian "Referensi gaya" di `docs/highlight-video.md`.

## Berikutnya

1. **Opening RAJAWALI AI**: lihat `docs/opening/README.md`. File siap pakai: `docs/opening/Rajawali AI.html` (hari 1–3 dalam satu file, plus layar loop PPNC yang muncul otomatis setelah video hari 1 dan 2). Taruh videonya (`ppnc-video.mp4`, `ppnc-video-hari2.mp4`, `ppnc-video-hari3.mp4`) di folder yang sama. Layar loop sudah disetujui pemilik (intro 3D PPNC + komet + suara jeng-jeng, lalu loop). Video UHD terpisah untuk transisi pembicara: `PPNC Intro 3D UHD.mp4` lalu `PPNC Loop UHD.mp4` (tidak masuk git, ada di pemilik).
2. **Video highlight**: dikerjakan Claude Code di laptop lab dengan bahan dari `PPNC Video/Mentah`, mengikuti `docs/highlight-video.md`.

## Catatan kerja dengan pemilik

- Pemilik berkomunikasi dalam bahasa Indonesia santai dan sering mengirim screenshot dengan coretan. Bagian yang dicoret berarti **hapus**.
- Pemilik suka tampilan ringkas: tanpa teks penjelasan yang tidak perlu, tanpa keyboard yang muncul otomatis, dan kolom isian yang kecil.
- Setiap perubahan aplikasi langsung di-push ke `main` (deploy otomatis), lalu pemilik mengeceknya di iPhone.
