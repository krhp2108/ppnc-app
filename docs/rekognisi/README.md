# Rekognisi PPNC (HTML)

`Rekognisi PPNC.html`: one offline file for the Recognition Awards / Graduation Night slides. It recreates the Canva "PPNC Recognition" design (blue starry cover, gold glitter, neon text). Names can be edited directly.

## Impor dari spreadsheet "REKOGNISI PPNC" (hasil Google Form)
Klik **📋 Impor dari Spreadsheet**. Buka tab PIN LEVEL / GELANG PERTUMBUHAN / TOP NC STAR, klik pojok kiri atas tabel, lalu Ctrl+C dan tempel. File CSV hasil download juga bisa.
- **PIN LEVEL**: New World Team jadi daftar nama. WT 1% ke atas (GET, Millionaire, President) jadi slide judul + satu slide foto per orang. Foto diambil dari link form dan hanya tampil bila online dan Chrome login akun yang punya akses; kalau gagal, slide otomatis menampilkan badge + nama. Upload manual = tampil offline.
- **GELANG PERTUMBUHAN**: kolom "N New Supervisor Firstline" jadi Sponsor New (N) SPV 1stline; kolom duplikasi jadi New Duplikasi (N) NC 1stline.
- **TOP NC STAR**: per kategori 5K/7,5K/10K, nama owner & pasangan + TVP (diurutkan terbesar), muncul satu-satu.
- Isian ganda (ID sama) diambil yang terbaru, dan nama dirapikan huruf besar-kecilnya. Kategori lama yang tidak ada di sheet disembunyikan. Periode, badge, dan foto yang sudah di-upload tetap.

Background bergerak terus (loop): partikel emas mengalir, kilau menyapu, cincin partikel berputar, bintang jatuh.

## Cara pakai
1. Buka file di Chrome (klik dua kali). Tidak perlu internet.
2. Kiri: daftar blok. Tengah: form edit. Kanan: pratinjau + slide kecil.
   - **Kategori**: judul, periode, badge (SPV/WT/GET/MT/PT/Top NC Star/Rumah/gambar sendiri), daftar nama satu per baris.
     Otomatis jadi slide judul + slide daftar (default 10 nama per slide, nomor urut otomatis).
     Poin: `Nama - 10.200 TVP`. Opsi "satu-satu" = tiap Spasi memunculkan satu nama.
   - **Foto + nama** (emas), **Tokoh + foto** (biru, foto lingkaran), **Teks neon**, **Cover**.
3. **Buka layar proyektor** → seret jendela ke proyektor → klik dua kali/F untuk layar penuh. Operator menekan Spasi/→/PgDn (clicker juga bisa), B = hitam.
4. Semua perubahan tersimpan otomatis di browser itu (localStorage). Pindah laptop: **Ekspor** → file .json → **Impor** di laptop lain.

Isi bawaan di repo memakai nama dummy (repo publik). Versi berisi nama asli dikirim langsung ke pemilik, tidak di-commit.
Rasio 16:9 atau 4:3 bisa dipilih di kanan atas. Jumlah nama per slide diatur per kategori (default 10).
Setiap file punya `rev` data: kalau file baru dibuka di browser yang masih menyimpan data lama, data lama diganti isi file (cadangan di localStorage `ppnc-rekognisi-v1-lama`).
