# Panduan video highlight PPNC

Tujuan: video highlight **2–3 menit** yang diputar di hari terakhir acara. Isinya cuplikan terbaik selama 3 hari PPNC, dari bahan yang diunggah tim Creative lewat aplikasi.

## Letak file

Di laptop lab, pasang **Google Drive for Desktop** dengan akun Google pemilik Sheet PPNC. Folder Drive-nya biasanya ada di:
- macOS: `~/Library/CloudStorage/GoogleDrive-<email>/My Drive/PPNC Video/`
- Windows: `G:\My Drive\PPNC Video\`

Isinya:
- `Mentah/` berisi cuplikan dari crew. Nama filenya `YYYYMMDD-HHMMSS Nama Uploader - nama asli.mp4`, dan uploader-nya juga tercatat di deskripsi file Drive. Jangan diganti namanya atau dipindah di Drive.
- `Referensi/` berisi lampiran revisi dari tim Creative (video contoh konsep, lagu, foto, elemen).

**Kosongkan Drive supaya tidak penuh** (keputusan pemilik, 10 Des 2026): Drive hanya tempat transit. Yang tetap tinggal di Drive hanya video Final (dan preview yang sedang tampil sampai digantikan).
1. `Mentah/`: unduh tiap cuplikan ke `D:\ppnc-edit\mentah\dayN\` (ganti nama `dayN_HHMMSS.ext`, catat nama asli di `mentah\daftar_file.csv`). **Hapus dari Drive hanya setelah salinan lokal dicek** (ukuran byte sama dan `ffprobe` bisa membacanya).
2. `Referensi/`: unduh ke `D:\ppnc-edit\referensi\creative\` (nama file sama), pelajari (tulis catatan konsep di `referensi\analisa\`), lalu hapus dari Drive setelah salinan lokal dicek.
3. `Hasil/`: versi yang sudah digantikan dihapus (lihat di bawah).
Tab Sheet `Cuplikan` adalah catatan tetap semua cuplikan (kolom: ID file Drive, Nama file, Ukuran (MB), Waktu upload, Diunggah oleh, Lokasi sekarang). Aplikasi mengisinya otomatis; angka "Cuplikan terkumpul" dihitung dari tab ini, jadi **barisnya jangan pernah dihapus**. Saat memindahkan cuplikan ke D:, pastikan barisnya ada (tambah kalau belum) lalu isi kolom F dengan path lokalnya.
Menghapus lewat Drive for Desktop memindahkan file ke Sampah Drive. File dari folder PPNC Video di Sampah dihapus permanen otomatis oleh server (paling lama 30 menit, saat Director/Prodco membuka tab Video). Isi Sampah lainnya hanya dikosongkan lewat tombol "Kosongkan Sampah" di tab Video (Director/Prodco).
- `Hasil/` berisi video jadi. Tab Video aplikasi hanya menampilkan **satu** video, tahap tertinggi yang ada, jadi nama file menentukan tahapnya:
  1. `Highlight PPNC Hari 1 (preview).mp4` (malam hari 1),
  2. `Highlight PPNC Hari 1+2 (preview).mp4` (malam hari 2; nama yang berisi "Hari 2", "Hari 1+2", "Hari 1 & 2", atau "Day 1-2" juga dihitung tahap ini),
  3. `Highlight PPNC Final.mp4` (hari 3). Hanya file yang namanya berisi `Final` yang punya tombol **Download**; preview hanya bisa ditonton.
  Kalau ada dua file di tahap yang sama, yang terbaru yang tampil.
  **Hapus versi lama supaya Drive tidak penuh** (permintaan pemilik, 10 Des): begitu file tahap baru atau hasil revisi tersimpan di `Hasil/` dan sudah dicek, pindahkan versi yang digantikannya ke Sampah Drive (hapus lewat Drive for Desktop = masuk Sampah, masih bisa dipulihkan 30 hari). Contoh: `Hari 1+2` jadi → hapus `Hari 1`; `Final` jadi → hapus `Hari 1+2`; revisi `Hari 1` jadi → hapus `Hari 1` lama. Aturan ini hanya untuk `Hasil/`; `Mentah/` tetap tidak boleh dihapus.

## Revisi dari tim Creative

Tim Creative (juga Prodco dan Director) mengirim revisi dari tab Video aplikasi, selalu untuk video yang sedang tampil hari itu. Revisi masuk ke tab **Revisi** di Google Sheet "PPNC Indonesia" (kolom: ID, Waktu, Dari crew, Video, Mulai, Sampai, Jenis, Catatan revisi, Status, Balasan editor, Link referensi, Lampiran). Lampiran (lagu, foto, elemen) ada di Drive `PPNC Video/Referensi/` dengan nama file persis seperti di kolom Lampiran.

Sebelum render ulang, editor membaca semua baris berstatus `Baru`, lalu:
1. ubah Status menjadi `Dikerjakan` saat mulai;
2. kerjakan di versi video yang disebut, pada rentang waktu Mulai–Sampai;
3. render ulang dengan **nama file yang sama tahapnya** (mis. revisi `Hari 1` tetap `Highlight PPNC Hari 1 (preview).mp4`), hapus versi lama ke Sampah, dan pakai versi revisi ini sebagai dasar video hari berikutnya (revisi Hari 1 ikut masuk ke `Hari 1+2`);
4. setelah tersimpan di `Hasil/`, ubah Status menjadi `Selesai` dan tulis ringkasan singkat di Balasan editor (mis. "Klip opening diganti, musik -6 dB"). Balasan ini tampil di aplikasi.
Kalau revisi tidak bisa dikerjakan, tetap tulis alasannya di Balasan editor dan biarkan Status `Dikerjakan` supaya tim Creative bisa membalas dengan revisi baru.

Jika Drive for Desktop disetel *streaming*, salin dulu cuplikan yang dipakai ke folder kerja lokal (misalnya `~/ppnc-edit/`), supaya proses render tidak menunggu unduhan satu per satu.

## Format hasil

- **Versi layar acara (utama):** 4:3, 1440×1080, H.264 High, 30 fps, AAC 48 kHz stereo, `-movflags +faststart`. Layar di venue berukuran 4:3.
- **Versi media sosial (opsional):** 16:9 1920×1080, dan/atau 9:16 1080×1920 untuk Story/Reels.
- Nama file: `Highlight PPNC Hari 1.mp4`, …, `Highlight PPNC Full.mp4`. Untuk revisi, tambahkan ` v2`, ` v3` di akhir nama. Jangan menimpa versi sebelumnya.
- Cuplikan vertikal dari HP: letakkan di tengah dengan latar belakang versi blur dari klip yang sama. Jangan dipotong sampai wajah terpotong.

## Cara kerja yang disarankan

1. **Inventaris.** Jalankan `ffprobe` untuk setiap cuplikan: durasi, resolusi, orientasi (perhatikan rotation metadata), dan fps. Kelompokkan per hari berdasarkan tanggal di nama file.
2. **Lihat isinya.** Buat contact sheet (1 frame per 2 detik) dan ukur keras suara per detik. Momen bagus biasanya punya sorakan atau teriakan (energi audio tinggi), wajah peserta, gerakan, atau suasana panggung.
3. **Pilih.** Ambil potongan 1,5–4 detik dari momen terbaik. Hindari bagian buram, goyang berat, gelap, atau orang lewat menutupi kamera. Usahakan banyak orang dan banyak tim yang berbeda ikut muncul.
4. **Susun alur:** pembuka (suasana datang, registrasi), tengah (sesi materi, interaksi, kebersamaan), puncak (sorakan, momen haru), penutup (foto bersama), lalu kartu akhir **PPNC INDONESIA · UNSTOPPABLE INDONESIA**.
5. **Musik:** bebas royalti dan bersemangat. Potongan klip mengikuti ketukan musik.
6. **Warna dan teks:** sedikit penyesuaian warna supaya klip dari HP yang berbeda-beda terlihat seragam. Teks memakai huruf kapital tipis berjarak lebar, putih, dengan aksen merah PPNC (#E0263F), seragam dengan aplikasi dan opening.
7. **Cek:** tonton hasilnya (contact sheet dan cek audio), pastikan tidak ada frame hitam atau suara yang terpotong. Setelah itu baru simpan ke `Hasil/`.

## Referensi gaya

Gaya yang dipilih pemilik (9 Des 2026) adalah **gabungan dua referensi**. Analisa lengkapnya ada di laptop edit: `D:\ppnc-edit\referensi\analisa\ANALISA.md` (PPNC X) dan `D:\ppnc-edit\referensi\analisa_wa\ANALISA.md` (recap NCU Herbalife).

- **Dari NCU:**
  - Alur cerita dibangun dari **suara orang**: testimoni peserta di pembuka, kutipan pembicara di tengah, cerita haru saat penghargaan, dan harapan di penutup.
  - Pakai 4–8 potongan suara. Musik diturunkan (ducking) saat ada yang bicara, lalu naik lagi.
  - Cari kalimatnya dengan mentranskrip semua cuplikan Mentah memakai Whisper.
  - Warna sinematik hangat, sesekali klip hitam-putih, dan teks sangat sedikit.
- **Dari PPNC X:**
  - Rasio **4:3**.
  - Energi tinggi: potongan cepat di ketukan, sekitar 1,5 detik per klip, lebih cepat di pembuka.
  - Flash atau light leak hanya di transisi besar dan puncak acara.
  - Aksen merah PPNC.
- **Pembuka:** 3–5 testimoni cepat, lalu judul **PPNC UNSTOPPABLE** dengan flash.
- **Tengah:** alur emosi (datang, sesi, interaksi, penghargaan, puncak). **Tanpa label hari** (tidak ada teks DAY 1/2/3).
- **Penutup:** foto massal melambai, lalu kartu **PPNC INDONESIA · UNSTOPPABLE INDONESIA**.
- **Klip dengan suara:** boleh 3–6 detik. Klip lain 0,7–2 detik.
- **Grafis merek pihak lain:** jangan meniru grafis merek dari referensi (misalnya motion graphic NCU atau logo Herbalife). Buat grafis PPNC sendiri.
