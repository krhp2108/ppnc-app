# Rundown: kanvas A4 ↔ aplikasi

Rundown PPNC (14–16 Des 2026) dan Mega NCWS Surabaya (13 Des 2026) ada di dua tempat:

- **Kanvas desain A4** di claude.ai: https://claude.ai/artifact/TcKb1bWwieafVrBEoYJ4LV
  (slug `d77c1764-65ff-4986-8e12-5dfceb4a936e`). Halaman 1 `project/Main.dc.html` untuk PPNC hari 1–3,
  halaman 2 `project/NCWS.dc.html` untuk NCWS. Dipakai untuk print.
- **Tab Rundown** di Sheet "PPNC Indonesia", yang tampil di tab Rundown aplikasi crew.

Keduanya tidak bisa saling memanggil, karena kanvas hanya bisa dibaca dan ditulis dari sesi Claude.
Karena itu sinkron dijalankan Claude setiap kali pemilik meminta "sinkronkan rundown", dengan
`dev/rundown-canvas.py`. Perubahan di salah satu sisi masuk ke sisi lain hanya saat sinkron.

## Cara kerjanya

- Setiap baris tabel kanvas membawa id baris Sheet di `<tr data-rd="...">`. Tanggal tabel dibaca dari
  judul hari di atasnya ("Senin, 14 Desember 2026"), atau tanggal di kepala halaman NCWS.
- Jam `07.30–09.00` ↔ kolom Mulai `07:30` dan Selesai `09:00`. Baris dua lapis (judul + "Roleplay
  Panelis") ↔ Acara + Catatan. Kolom Durasi di kanvas dihitung dari jam.
- `project/rundown-sync.json` di artifact adalah **baseline**: isi kedua sisi saat sinkron terakhir.
  Dengan baseline, tiap perbedaan bisa ditentukan arahnya: yang berubah dari baseline yang menang.
  Kalau kedua sisi mengubah baris yang sama, versi aplikasi dipakai dan dilaporkan sebagai konflik.
- Baseline juga menyimpan `gaya` per baris: `sesi` (blok merah, tebal), `ishoma` (abu-abu), atau biasa.
  Baris baru dari aplikasi dianggap `sesi` kalau namanya diawali "Sesi", `ishoma` kalau berisi "Ishoma".

## Langkah sinkron (untuk Claude)

Kerjakan di folder scratchpad. `S=dev/rundown-canvas.py`.

1. Baca artifact dengan `read_file` + `paths`: `project/Main.dc.html`, `project/NCWS.dc.html`,
   `project/rundown-sync.json`. Catat versinya.
2. Baca Sheet: `get_values` spreadsheet `1-Q0ZR7LLmpWlx43t3Ymiz7BL8AaodFLxr5164Elqt7w`, range
   `Rundown!A1:G300`, simpan ke `vals.json`.
3. `python3 -I $S parse Main.dc.html NCWS.dc.html > canvas.json`, lalu
   `python3 -I $S sheet vals.json > sheet.json`, lalu
   `python3 -I $S merge rundown-sync.json canvas.json sheet.json > merged.json`.
   Baca `log` dan `conflicts` di `merged.json`, dan cek baris bertanggal yang tidak punya tabel di kanvas.
4. Tulis Sheet: `python3 -I $S values merged.json`, lalu `update_values` ke `Rundown!A2:G<n+1>`.
   Kalau baris di Sheet sebelumnya lebih banyak, kosongkan sisanya (`batch_clear_values`).
5. Tulis kanvas: `python3 -I $S render Main.dc.html merged.json` (dan NCWS), buat baseline baru dari
   `rows` + `gaya` di `merged.json`, lalu `publish_files` ketiganya dengan `base_version` dari langkah 1.
   Kalau ditolak karena kanvas baru diedit, ulangi dari langkah 1.
6. Laporkan ke pemilik apa saja yang pindah ke arah mana, dan konflik kalau ada.

## Batasan

- Sesudah Director mengganti tanggal acara di aplikasi (⚙️ → Tanggal acara), ganti dulu judul tanggal di kedua halaman
  kanvas dan `tanggal` di baseline ke tanggal baru sebelum sinkron. Kalau tidak, tanggal lama dan baru tercampur.
- Data yang ditulis langsung ke Sheet tidak menaikkan `rev`, jadi HP crew yang sedang membuka aplikasi
  baru melihatnya setelah aplikasi dibuka ulang, atau setelah ada perubahan lain lewat aplikasi.
- Push "rundown berubah" ke HP crew hanya terkirim untuk perubahan yang dibuat lewat aplikasi.
- Hiasan tulisan di dalam sel kanvas (warna, ukuran per kata) hilang kalau baris itu diubah dari aplikasi,
  karena barisnya dibuat ulang dari data.
