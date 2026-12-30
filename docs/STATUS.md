# Status proyek PPNC (per 30 Des 2026)

Ringkasan progres dari percakapan awal di claude.ai, supaya bisa dilanjutkan di Claude Code tanpa mengulang.

## Sudah berjalan

- **Aplikasi crew** live di https://krhp2108.github.io/ppnc-app/. Server Apps Script terpasang di Google Sheet "PPNC Indonesia" dan sudah dipakai login oleh Director (D2587237, Kenny Robert).
  - Fiturnya: splash, login ID Herbalife + PIN, Beranda (kehadiran per level PT/MT/GET/WT/SPV), Check-in (satu kotak ID, info peserta, jam dan tanda telat), Rundown, Video, Crew (kartu ID per tim, sesuai chain of command), dan Pengaturan (tema, upload SQL/CSV dari phpMyAdmin, jam mulai acara, ekspor/reset).
  - Desain mengikuti aplikasi Antler Faith milik pemilik (kartu kaca, Sora, menu bawah melayang) dengan aksen merah PPNC. Header berupa pita merah, dan seluruh aplikasi dimulai di bawah status bar iPhone.
- **Deploy otomatis** dari GitHub Actions: Pages + clasp. Script ID dan Deployment ID sudah tersimpan di workflow.
- **Tab Video** (28 Des): tim Creative mengedit sendiri dan mengunggah video final dari HP ke Google Drive `PPNC Video/Hasil`; semua crew langsung bisa menonton dan mendownload. Referensi, cuplikan, revisi, dan ACC dihapus.

- **Tampilan baru ala Antler Faith** (30 Des, Versi 2026.12.30-1): splash dan login terang, logo burung di kartu kehadiran, sapaan, lonceng notifikasi, geser antar-tab, Pengaturan dengan submenu, dan Menu Prodco (mode & tanggal, notifikasi crew, mode libur, data peserta). Aturannya ada di `CLAUDE.md` bagian Tampilan. Logo web: `web/logo.svg` (header), `web/logo-splash.svg`, `web/burung.svg`, dibuat dari `docs/logo/`.

## Menunggu tindakan pemilik

- [ ] Jalankan `setupVideo` sekali di editor Apps Script untuk memberi izin Drive. Sampai ini dilakukan, panggilan ke server bisa gagal karena scope baru belum diizinkan.
- [x] Kirim video referensi highlight PPNC sebelumnya. Analisanya ada di laptop lab: `D:\ppnc-edit\referensi\analisa\ANALISA.md`.
- [x] **Push pengingat rundown (OneSignal):** sudah jalan, `testPush` masuk ke iPhone Director (8 Des 2026). Script Properties `ONESIGNAL_APP_ID`/`ONESIGNAL_KEY` terisi dan trigger dari `setupPush` aktif. Penting: di dashboard OneSignal (Settings → Push & In-App → Web → Advanced Push Settings) jalur service worker diatur ke `/ppnc-app/` (file `OneSignalSDKWorker.js`, scope `/ppnc-app/`). Tanpa itu OneSignal mencari worker di akar situs dan init gagal. Crew cukup sekali: pasang ke Layar Utama, login, lalu ⚙️ → Pengingat rundown. Mulai Versi 2026.12.08-5 aplikasi memuat versi baru sendiri, jadi jangan pasang ulang (izin notifikasi ikut ter-reset).

## Logo

- 28 Des: logo rajawali (huruf P pertama = rajawali dari logo baju, dengan lambang Pancasila) disetujui pemilik dan dipasang di ikon aplikasi, layar pembuka, dan halaman login. Sumber vektornya di `docs/logo/`: `logo-ppnc.svg` dan `ikon-ppnc.svg` untuk latar terang, versi `-garis-putih` untuk latar merah atau gelap.
- 30 Des: header memakai `web/logo.svg` (huruf hitam, tanpa tulisan Indonesia, tanpa garis putih), dari `docs/logo/logo-ppnc-header-putih.svg`.

## Rundown

- 11 Des: rundown PPNC hari 1–3 dan Mega NCWS Surabaya (13 Des) diisi ke tab Rundown dari kanvas A4 di claude.ai. Kanvas dan aplikasi disinkronkan Claude saat diminta: `docs/rundown-canvas.md`.
- 13 Des: check-in hanya hari 1 PPNC (Config `checkinHari` = 2026-12-14, telat setelah 09:00). Hari 2–3 dan NCWS tertutup; Director bisa membuka sesi check-in lagi untuk hari itu dari tab Check-in.

- 28 Des: tanggal diganti nama hari (NCWS, PPNC Day 1–3), mode NCWS / PPNC di HP Director, dan angka kehadiran PPNC 14 tidak tampil lagi di Beranda. Menjelang PPNC 15: Director mengisi tanggalnya di ⚙️ → Tanggal acara.

## Pengingat rundown

- Banner merah di atas aplikasi muncul sendiri 15 menit sebelum sesi selesai (tanpa push, tanpa pengaturan).
- Push: trigger `ppncJobRundown` tiap 5 menit mengirim ke semua crew (external_id `ppnc_<id herbalife>`), sekali per sesi per hari. Sesi tanpa jam selesai dianggap selesai saat sesi berikutnya mulai.

## Berikutnya

1. **Opening RAJAWALI AI**: lihat `docs/opening/README.md`. Storyboard sudah final. Langkahnya: buat suara AI di ElevenLabs (kirim satu kalimat dulu untuk dicoba), pilih musik, lalu bangun halaman opening interaktif (canvas + Web Audio + kontrol operator).

## Catatan kerja dengan pemilik

- Pemilik berkomunikasi dalam bahasa Indonesia santai dan sering mengirim screenshot dengan coretan. Bagian yang dicoret berarti **hapus**.
- Pemilik suka tampilan ringkas: tanpa teks penjelasan yang tidak perlu, tanpa keyboard yang muncul otomatis, dan kolom isian yang kecil.
- Setiap perubahan aplikasi langsung di-push ke `main` (deploy otomatis), lalu pemilik mengeceknya di iPhone.
