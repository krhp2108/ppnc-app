# PPNC Indonesia · catatan untuk Claude Code

Proyek ini adalah aplikasi crew untuk acara **PPNC Indonesia** (Pelatihan Pemimpin Nutrition Club). Pemiliknya Kenny Robert (Director, ID Herbalife D2587237). Bahasa kerja: **Bahasa Indonesia**.

## Isi repo

- `web/` adalah aplikasi crew satu halaman (`index.html`), di-host di GitHub Pages: https://krhp2108.github.io/ppnc-app/. Tab-tabnya: Beranda, Check-in, Rundown, Video, Crew, dan Pengaturan (ikon ⚙️).
- `apps-script/` adalah server Google Apps Script yang menempel di Google Sheet "PPNC Indonesia". Tab Sheet-nya Peserta, Crew, Rundown, Config. Urutan kolom dibaca berdasarkan posisi, jadi jangan ubah nama tab atau urutan kolom.
  Satu ID Herbalife bisa dipakai suami-istri: peserta dikenali dari **ID + nama** (`ppncPesFind_`), bukan ID saja. Crew juga: satu ID boleh dua crew di tim berbeda (`ppncCrewFind_`); saat login dengan ID itu, crew memilih namanya lalu memakai PIN sendiri.
- `dev/` berisi server lokal yang menjalankan `Code.js` dengan Sheet dan Drive tiruan (`npm run dev` → http://localhost:8787).
- `docs/opening/` berisi opening interaktif RAJAWALI AI: storyboard final, naskah suara, dan keputusan.
- `docs/rundown-canvas.md` menjelaskan sinkron rundown antara kanvas desain A4 di claude.ai dan tab Rundown (`dev/rundown-canvas.py`). Kalau pemilik minta "sinkronkan rundown", ikuti langkahnya.
- `docs/STATUS.md` berisi progres terakhir dan langkah berikutnya. **Baca ini dulu di awal sesi baru.**

## Deploy

Push ke `main` = deploy otomatis lewat GitHub Actions:
- perubahan di `web/` → GitHub Pages;
- perubahan di `apps-script/` → `clasp push` + update deployment Web App (URL tetap sama).

Secret `CLASPRC_JSON` ada di GitHub dan bukan urusan kita: jangan diminta, dibaca, atau ditulis di mana pun. Kalau deploy Apps Script gagal karena login, minta pemilik menjalankan `npx @google/clasp@2.4.2 login` lalu memperbarui secret itu sendiri.

Setelah menambah scope baru di `appsscript.json`, pemilik harus membuka editor Apps Script dan menjalankan satu fungsi (misalnya `setupVideo`) sekali supaya izinnya disetujui.

## Hak akses di aplikasi

- Prodco & Director: semua fitur (kelola crew, reset PIN, upload peserta, jam mulai, rundown, ekspor/reset).
- Registration (general): check-in SPV, WT. Registrasi TAB: check-in PT, MT, GET. Help Desk: check-in Tamu. Prodco & Director: semua level. Riwayat check-in ikut level tim itu (Prodco, Director, Help Desk melihat semua).
- Membatalkan check-in: hanya Director dan Help Desk.
- Help Desk (+ Prodco/Director): tambah dan edit data peserta di menu Check-in.
- Creative (+ Prodco/Director): upload dan hapus video final di tab Video.
- Check-in terkunci untuk tim selain Registration, Registrasi TAB, Help Desk, Prodco, Director.
- Check-in hanya di tanggal `checkinHari` di tab Config (PPNC 2026: `2026-12-14`, hari 1; NCWS tidak memakai check-in). Di hari itu check-in dibuka saat acara registrasi atau open gate mulai menurut Rundown (tanpa itu: acara pertama selain briefing/prepare crew), dan tanda telat dihitung dari jam selesainya (`startOf()`, hari 1: telat setelah 09:00). Sesudah tanggal itu check-in tertutup, dan tim registrasi hanya melihat riwayat. Director/Prodco bisa membuka sesi check-in lagi, untuk hari itu saja (tombol di tab Check-in, Config `checkinManual`), dan memperpanjang registrasi 15 menit per ketukan supaya batas telat mundur (Config `telatJam`, aksi `regExt`; berlaku hari itu saja, bisa dikembalikan). Tanpa `checkinHari`: setiap hari yang punya rundown. Kode: `ppncCkOpen_`, `ckManual`, dan `ckOpen()`.
- Mode NCWS / PPNC (⚙️ → Menu Prodco → Mode & tanggal acara, Prodco dan Director; Config `mode`, aksi `modeSet`): menentukan rundown yang tampil dan pengingat yang jalan di HP semua crew. Mode NCWS: check-in tertutup.
- Hari acara bernama tetap: NCWS, PPNC Day 1, Day 2, Day 3 (`ppncHari_`, `hariAll()`). Kolom Tanggal di tab Rundown tetap berisi tanggal asli karena pengingat, check-in, dan tanda telat bergantung padanya. Untuk acara baru, Prodco/Director mengisi tanggal NCWS dan PPNC Day 1 di menu yang sama (Config `tglNCWS`, `tglPPNC`, aksi `hariSet`): semua baris rundown dan `checkinHari` ikut pindah, isi rundown dipakai lagi.
- Angka kehadiran di Beranda hanya tampil di hari PPNC Day 1–3 dalam mode PPNC (`dashOn()`). Sesudah PPNC, kehadiran per level PPNC lalu tetap tampil, dan kartu atasnya berisi "PPNC sudah selesai" + tanggal PPNC berikutnya dari Pengaturan (`doneOn()`). Rekap itu juga bertahan setelah check-in direset atau data peserta diganti: server menyimpannya dulu di Config `rekap` (`ppncRekapSave_`, minimal 20 hadir). Judul "Peserta per level (PPNC XIV)" dihitung otomatis dari tanggal check-in (`noPPNC()`: Des 2026 = 14, naik satu tiap 4 bulan). Di mode NCWS rekap per level itu juga tetap tampil (`rekapOn()`), dengan kartu atas berisi acara berikutnya. Tanpa data kehadiran, semua level tampil 0 hadir (keputusan pemilik, 30 Des 2026: data hadir PPNC XIV sudah kereset dan tidak dipulihkan). Data peserta dan riwayat tidak dihapus.
- Rundown ditambah, diubah, atau dihapus Prodco/Director → push ke HP semua crew (kecuali pengubahnya).
- Semua crew: melihat data, menonton dan download video final terbaru, mengganti PIN sendiri (⚙️ → Akun, aksi `pinGanti`), dan membaca lonceng notifikasi.
- **Menu Prodco** (⚙️, hanya Prodco dan Director): mode & tanggal acara, notifikasi crew, mode libur, data peserta.
  - Notifikasi crew: pesan otomatis (pengingat rundown, perubahan rundown, video baru) bisa diedit atau dimatikan; notifikasi buatan sendiri dikirim sekarang, sekali di waktu tertentu, atau H-1 acara. Config `notif` (JSON), aksi `notifSave`, `notifOn`, `notifDel`. Yang terjadwal dikirim trigger `ppncJobRundown` (tiap 5 menit).
  - Semua kiriman lewat `ppncKirim_`: push ke HP + dicatat di lonceng (Config `kabar`, 30 terakhir). Tanda sudah dibaca disimpan di HP masing-masing.
  - Mode libur (Config `libur`, aksi `liburSet`): pengingat rundown dan notifikasi terjadwal berhenti, pesannya tampil di Beranda.

## Tampilan

Mengikuti Antler Faith, disetujui pemilik 30 Des 2026: hanya mode terang (tanpa mode malam), dasar netral hangat `#f9f3f2`, merah redam `#a92a35` hanya untuk aksen. Warna `theme-color`, html, body, dan header harus sama supaya status bar iPhone menyatu. Ukuran: textbox 36px, tombol form 40px; kotak ID, keypad, dan tombol check-in sengaja besar. Nama tim ditampilkan "Team X" / "PIC X" (`roleTxt`), nama di Sheet tidak berubah.

Level peserta: PT, MT, GET (Global Expansion Team; "GT" di data dibaca GET), WT, SPV, Tamu (juga untuk level kosong/tak dikenal). Gambar pin di `web/pins/*.webp`.
Check-in di HP memakai keypad sendiri (D1, D2, DM, angka, ABC untuk keyboard biasa).

Mode demo dengan data dummy: buka `index.html?demo` (`web/demo.js`, server tiruan di browser, tidak menyentuh Sheet asli).

Pengecekan hak akses ada di server (`Code.js`), bukan hanya di tampilan.

## Video final

Tim Creative mengedit video sendiri, tanpa AI (keputusan pemilik, 28 Des 2026). Video yang diunggah dari HP lewat tab Video masuk ke Google Drive `PPNC Video/Hasil` dan langsung tampil di semua HP crew, tanpa sistem ACC, revisi, referensi, atau cuplikan. Hanya video terbaru yang tampil; video lama tetap tersimpan di Drive dan tampil lagi kalau yang terbaru dihapus. Menghapus video di aplikasi memindahkannya ke Sampah Drive, lalu server menghapusnya permanen (`ppncPurgeTrash_`).

Google menolak file Drive diputar langsung di situs lain (403), dan pemutar sisipannya (iframe `/preview`) menggeser video ke bawah. Karena itu aplikasi menampilkan gambar video dengan tombol putar di tengah yang membuka pemutar Google Drive. Tab Sheet lama `Revisi`, `Catatan Referensi`, dan `Cuplikan` tidak dipakai lagi oleh aplikasi; isinya dibiarkan.
