# Panduan video highlight PPNC

Tujuan: satu video highlight **paling lama 3:00** (usahakan pas sekitar 3 menit, jangan lebih) yang diputar di hari terakhir acara, dari bahan yang diunggah tim Creative lewat aplikasi.

## Keputusan 14 Des 2026 (terbaru, menggantikan aturan di bawah yang bertentangan)

**Aturan tetap untuk setiap PPNC berikutnya (pemilik, 14 Des 2026):**
- Gaya edit sudah baku: hasil analisa dua video referensi tim Creative PPNC 2026 (rinciannya di bawah). **Tim Creative tidak perlu mengirim video referensi lagi.** Mereka cukup mengunggah **satu lagu** di kartu Upload referensi.
- Editor mengedit semua cuplikan, dari Preparation sampai hari terakhir, dengan lagu itu **sampai lagunya habis**. **Panjang video = panjang lagu** (lagu 2:30 → video 2:30; lagu 3:17 → video 3:17). Tidak ada batas 3 menit lagi.
- Deteksi beat dan frasa lagu (librosa), potong klip di ketukan, bagi bagian per frasa: Preparation lebih pendek kalau cuplikannya sedikit, sisanya dibagi rata untuk tiap hari, kartu akhir di bagian akhir lagu.
- Skrip editnya ada di `dev/highlight/` (`score.py` pilih momen tajam & tidak goyang, `plan.py` daftar potongan per ketukan, `render.py` potongan 4:3, `titles.py` judul & kartu akhir). Sesuaikan daftar klip di `plan.py` setiap acara.

Dari catatan referensi tim Creative (tab `Catatan Referensi`) dan pemilik:
- **Musik PPNC 2026: file `Lagu ppnc` di `Referensi/`, diputar utuh dari awal sampai habis (±3:17).** Lagu tidak diulang per hari, potongan klip mengikuti beat (129 BPM). Lagu dari video referensi tidak dipakai.
- **Judul bagian:** kotak merah, teks putih tebal miring, efek glitch RGB: `PREPARATION PPNC`, `PPNC DAY 1`, `PPNC DAY 2`, `PPNC DAY 3` (menggantikan THIS IS THE DAY dan H-1 PPNC · PREPARING).
- **Kartu akhir:** `PPNC INDONESIA` dengan tulisan merah kecil `BORN TO BE A LEADER`.
- **Pembagian waktu di lagu** (batas bagian jatuh di awal frasa lagu, tiap frasa 32 ketukan ≈ 14,86 dtk):
  Preparation 0:00–0:30 · Day 1 0:30–1:14 · Day 2 1:14–2:14 · Day 3 2:14–3:13 · kartu akhir sampai lagu habis.
  Preparation lebih pendek karena cuplikan persiapan sedikit (9 file); jangan dipanjangkan dengan adegan berulang.
- Gaya edit dari dua video referensi tim Creative: potongan cepat di beat, flash putih di pergantian besar dan saat lagu naik, zoom pelan, warna lebih hidup.
- Preview H-1 + Hari 1 dibuat 14 Des (1:20). Hari 1 di preview dipakai apa adanya di video berikutnya.

## Aturan pemilik (11 Des 2026, menggantikan aturan lama yang bertentangan)

1. **Empat bagian, porsi sama rata** (masing-masing sekitar 40–45 detik, ditambah judul dan kartu akhir, total ≤ 3:00):
   1. **H-1 PPNC (preparing)**: persiapan sehari sebelum acara (meeting crew, persiapan venue/goodie bag). Dibuka dengan judul **H-1 PPNC** dan teks kecil **PREPARING**. Hanya bagian ini yang diberi judul seperti itu.
   2. **Hari 1**, 3. **Hari 2**, 4. **Hari 3**: masing-masing dibuka dengan teks **THIS IS THE DAY** (tanpa "Hari 1/2/3").
   Jangan ada bagian yang terlalu panjang dibanding yang lain. Ambil intinya saja; sedikit cuplikan bukan alasan untuk membuat video panjang.
2. **Cuplikan potret dijadikan 4:3 dengan di-zoom (crop)**, bukan diputar dan bukan latar blur. Atur posisi crop atas-bawah per potongan supaya wajah tetap masuk.
3. **Tidak ada scene atau angle yang berulang.** Kalau ada beberapa cuplikan dengan angle/scene yang hampir sama, pakai satu saja yang paling bagus.
4. **Jangan mulai mengedit sebelum tim Creative mengunggah referensi** (video atau lagu) lewat kartu *Upload referensi* di tab Video. Selama referensi belum ada, aplikasi sendiri menampilkan "Tim Creative belum upload video referensi" di kartu Video highlight.
5. **Referensi berlaku untuk semua bagian** (H-1, hari 1, 2, 3). Analisa setiap referensi disimpan di `D:\ppnc-edit\referensi\analisa\creative-<nama file>.md` dan dipakai untuk semua video berikutnya. Tim Creative juga bisa menulis **catatan referensi** di kartu yang sama (tab Sheet `Catatan Referensi`), misalnya lagu mana untuk hari berapa; rangkumannya disimpan di `creative-catatan.md` dan diikuti saat mengedit. **Dari video referensi hanya diambil gaya editnya dan/atau lagunya**, sesuai yang disebut tim Creative di catatan revisi atau catatan referensi; adegan dari video referensi tidak pernah dimasukkan. Kalau tidak disebut, yang diambil gayanya saja.
6. Video yang tampil di aplikasi diputar langsung dari file aslinya, 1440×1080, tanpa pilihan kualitas.
7. **Check-in dibuka sesuai Rundown**: baru bisa saat sesi registrasi hari itu mulai (mis. Open Registrasi 07:30), atau sesi pertama hari itu kalau tidak ada sesi registrasi. Hari tanpa rundown: check-in tertutup.

## Letak file

Di laptop lab, pasang **Google Drive for Desktop** dengan akun Google pemilik Sheet PPNC. Folder Drive-nya biasanya ada di:
- macOS: `~/Library/CloudStorage/GoogleDrive-<email>/My Drive/PPNC Video/`
- Windows: `G:\My Drive\PPNC Video\`

Isinya:
- `Mentah/` berisi cuplikan dari crew. Nama filenya nama asli dari HP (mis. `IMG_1234.MOV`, bisa kembar); waktu upload dan uploader tercatat di deskripsi file Drive dan tab Sheet `Cuplikan`. Urutkan cuplikan berdasarkan waktu rekam di metadata (`creation_time`). Jangan diganti namanya atau dipindah di Drive.
- `Referensi/` berisi lampiran revisi dari tim Creative (video contoh konsep, lagu, foto, elemen).

**Semua bahan tinggal di Drive sampai video Final di-ACC** (keputusan pemilik, 10 Des 2026, setelah kuota Google dilegakan):
- Cuplikan (`Mentah/`) dan referensi (`Referensi/`) **tidak disalin ke D: dan tidak dihapus** selama acara. Editor membacanya langsung dari `G:\My Drive\PPNC Video\` (Drive for Desktop mengunduh saat dibuka). File kerja/proxy sementara boleh di `D:\ppnc-edit\work\`.
- `Hasil/`: versi yang sudah digantikan tetap dihapus (lihat di bawah).
- Setelah video Final jadi dan semua revisi berstatus Selesai, tim Creative menekan **ACC video final** di tab Video. Server lalu menghapus permanen semua cuplikan, semua referensi, dan versi Hasil selain Final. Yang tersisa hanya video Final.
Tab Sheet `Cuplikan` adalah catatan tetap semua cuplikan (kolom: ID file Drive, Nama file, Ukuran (MB), Waktu upload, Diunggah oleh, Lokasi sekarang). Aplikasi mengisinya otomatis; angka "Cuplikan terkumpul" dihitung dari tab ini, jadi **barisnya jangan pernah dihapus**.
Menghapus lewat Drive for Desktop memindahkan file ke Sampah Drive. File dari folder PPNC Video di Sampah dihapus permanen otomatis oleh server (paling lama 30 menit, saat Director/Prodco membuka tab Video). Isi Sampah lainnya hanya dikosongkan lewat tombol "Kosongkan Sampah" di tab Video (Director/Prodco).
- `Hasil/` berisi video jadi. Tab Video aplikasi hanya menampilkan **satu** video, tahap tertinggi yang ada (lalu yang terbaru). Preview bersifat kumulatif:
  1. `Highlight PPNC H-1 (preview).mp4` (setelah H-1/preparing),
  2. `Highlight PPNC H-1 + Hari 1 (preview).mp4` (malam hari 1),
  3. `Highlight PPNC H-1 + Hari 1-2 (preview).mp4` (malam hari 2; nama berisi "Hari 1-2"/"Hari 2" dihitung tahap lebih tinggi),
  4. `Highlight PPNC Final.mp4` (hari 3, keempat bagian). Hanya file yang namanya berisi `Final` yang punya tombol **Download**; preview hanya bisa ditonton.
  Kalau ada dua file di tahap yang sama, yang terbaru yang tampil.
  **Hapus versi lama supaya Drive tidak penuh** (permintaan pemilik, 10 Des): begitu file tahap baru atau hasil revisi tersimpan di `Hasil/` dan sudah dicek, pindahkan versi yang digantikannya ke Sampah Drive (hapus lewat Drive for Desktop = masuk Sampah, masih bisa dipulihkan 30 hari). Contoh: `H-1 + Hari 1` jadi → hapus `H-1`; `Final` jadi → hapus preview terakhir; revisi jadi → hapus versi sebelum revisi. Aturan ini hanya untuk `Hasil/`; `Mentah/` tetap tidak boleh dihapus.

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
- Cuplikan vertikal dari HP: di-zoom (crop) memenuhi 4:3, posisi crop diatur supaya wajah masuk. Tidak memakai latar blur dan tidak diputar.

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
- **Tengah:** alur emosi (datang, sesi, interaksi, penghargaan, puncak). Tidak ada teks DAY 1/2/3; pembuka tiap hari memakai **THIS IS THE DAY**, bagian H-1 memakai **H-1 PPNC · PREPARING** (aturan 11 Des).
- **Penutup:** foto massal melambai, lalu kartu **PPNC INDONESIA · UNSTOPPABLE INDONESIA**.
- **Klip dengan suara:** boleh 3–6 detik. Klip lain 0,7–2 detik.
- **Grafis merek pihak lain:** jangan meniru grafis merek dari referensi (misalnya motion graphic NCU atau logo Herbalife). Buat grafis PPNC sendiri.
