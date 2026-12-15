# Opening PPNC · RAJAWALI AI

Status: **semua suara RAJAWALI selesai, `Rajawali AI.html` versi uji coba siap** (8 Des 2026). Langkah berikutnya: uji coba di laptop + mic, simpan backup mp3 ke folder `audio/`, pilih musik.

- `Rajawali AI.html`: **halaman opening untuk uji coba** (satu file, buka langsung di Chrome). Semua suara sudah tertanam (base64) di dalam file, jadi langsung jalan offline; mp3 aslinya juga ada di `audio/ppnc-NN.mp3`. Panel persiapan: ganti suara per shot, backup `ppnc-NN.mp3`, nyalakan mic, slider efek robot/gema/volume/ambang. Efek suara (braam, tet-tot, ding, pindai, klik gembok) dibuat dengan Web Audio, tanpa file. Musik opsional: `ppnc-musik.mp3`.
  - Take yang dipakai: 03 `LNUSVjviuzwHEBaL59oG`, 04 `YpBF9MUtS1XkR28trsfd` (J), 05 `fTF6GOPa9yTZOCepfq4y`, 06 `8wq0GVmXg0YlQxn67ct3`, 07 `sgxKEKkf1BQbcRLBGjMN`, 09 `Jmpca2YQ4Tu9KElbHIRK`, 09b `f7oVylYPTKwQ9soluwPi`, 11 `nAEJCZsdRkFeTGrqzBNk`, 12 `XSjE16zmB5DfxeZwnKai` (dipilih pemilik), 13 `5eUnUNNK2VxVVTrWxgre`, 14 `qgiHEZEfKfnt72L1FmeA`, 15 `gKJdNFRHf85HBhHxFErd`, 16 `JtEU9voSBOH4fUG4HaBu`, 18 `J1thiuLv9XKYnhsNWYWi`, 19 `EmiJKZenVLW98W09lJR6`, 20 `yFeCP29lurybVeeIEtQm`, 21 `56TZHw70UfJ2kgEPVVBt` (flow ElevenLabs `6CmA0pU6fPzFzMdSvlBd`).
- `storyboard.html`: storyboard lengkap, 21 shot dengan rasio 4:3 dan lingkaran pita cahaya yang bergerak. Bisa dibuka langsung di browser.
- `referensi/sheet_1..4.jpg`: contact sheet video opening PPNC tahun lalu (1:44). Alurnya: logo, inti energi, "TRS AI" memperkenalkan diri, materi terkunci, hitung mundur, gagal, coba lagi, verifikasi berhasil, "Selamat datang di PPNC Unstoppable Indonesia".
- `referensi/lingkaran-*.jpg`: referensi lingkaran verifikasi suara dari konser. Bentuknya beberapa pita cahaya tipis bertumpuk dan meliuk, putih di tengah dengan tepi berwarna. Ada juga pelat merah "FAILED" dan teks kapital tipis berjarak lebar di atas lingkaran.

## Keputusan yang sudah final

- Nama AI: **RAJAWALI AI**. Suaranya berat dan tenang, ala sistem keamanan (ElevenLabs, sudah tersambung di akun pemilik).
- **Suara dipilih (8 Des, versi J):** voice **Bambang** (`j7n5yC6BN3oA2ZIWImty`), model `eleven_v4`, dengan tag di awal kalimat `[robotic AI voice, measured steady pace, subtle warmth and quiet pride]`. Tulis "AI" sebagai `A.I.` supaya dibaca lafal Inggris. **Jangan menaruh tag di tengah kalimat atau memakai tanda kutip di dalam tag**, karena tag bisa ikut terbaca atau menimbulkan jeda. Efek robot tambahan (metalik, gema) dipasang di halaman opening, bukan di ElevenLabs.
  - **Pelafalan PPNC yang benar ada di `referensi/ppnc-pelafalan-referensi.mp3`** (dari video referensi pemilik). Ejaan teks yang sudah dicoba: `Pe-pe-en-si` (e-nya salah, terbaca pepet), `Pé-pé-en-si`/`Peh-peh-en-si` (masih salah), `Pei-pei-en-si` (lafal benar tapi terlalu cepat), `Pei, pei, en, si` (jeda per huruf terlalu lama).
  - **Final (disetujui pemilik): PPNC ditulis `Pei-pei-en-si` dengan tanda hubung, di dalam kalimat** (contoh: "Selamat datang di Pei-pei-en-si, Unstoppable Indonesia."). Durasi ±1,2 detik, sama dengan video referensi. **NC** ditulis `en-si`.
  - Kalimat perintah memakai tag yang sama (energi tidak dinaikkan).
  - **Kalimat sangat pendek** (Lebih keras!, Anda siap?, PPNC!) dibuat **tanpa tag**, karena pada kalimat pendek tag cenderung ikut terbaca.
  - Akun ElevenLabs masih paket gratis: maksimal sekitar 3 kalimat per menit.
- Layar acara **4:3**.
- **Satu layar = satu kalimat.** Teks selalu di sepertiga atas layar dan lingkaran di tengah bawah. Keduanya tidak boleh bertumpuk.
- Lingkaran memakai warna merah PPNC (#E0263F) dan putih, bukan ungu.
- Ajakan ke peserta selalu memakai kata "lebih keras", bukan "semangat".
- Teriakan pertama **selalu gagal** (sesuai naskah). Teriakan kedua lolos kalau lebih keras dari yang pertama. Kalau masih kurang, AI berkata "Lebih keras!" dan memberi satu kesempatan lagi, lalu sistem otomatis meloloskan.
- "Verified" **tidak diucapkan**: cukup tulisan dan efek suara lolos/benar.
- "Welcome leaders!" **diucapkan** suara AI.
- Pindai wajah **tanpa kamera**: satu garis cahaya merah menyapu pelan seluruh layar dari atas ke bawah lalu naik lagi, dua kali, dengan tulisan FACIAL VERIFICATION dan persentase.
- Tanpa file logo: memakai tulisan PPNC INDONESIA.
- Musik: trailer sinematik bebas royalti yang menggelegar (braam + drum).
- Tagline: **Unstoppable Indonesia**. Panggil-jawab: AI "PPNC!", peserta "UNSTOPPABLE!".

## Naskah suara (yang dibacakan ElevenLabs, satu file per baris)

| Shot | Kalimat |
|---|---|
| 03 | Sistem aktif. |
| 04 | Halo, saya adalah RAJAWALI AI. |
| 05 | Sebelum memulai PPNC, saya perlu memastikan identitas anda semua. |
| 06 | Verifikasi suara diperlukan. |
| 07 | Teriakkan: PPNC! |
| 09 | Teriakkan lagi: PPNC! |
| 09b | Lebih keras! *(cadangan, hanya kalau teriakan kedua kurang keras)* |
| 11 | Selanjutnya, dengan lebih keras lagi. |
| 12 | Jawab UNSTOPPABLE saat saya berkata PPNC. |
| 13 | Anda siap? |
| 14 | PPNC! |
| 15 | Suara terkonfirmasi. |
| 16 | Sekarang saya akan memindai wajah anda. |
| 18 | Wajah pemimpin NC terverifikasi. *(NC lafal Inggris: tulis `N.C.` di naskah suara)* |
| 19 | Membuka seluruh sistem. |
| 20 | Selamat, sistem PPNC UNSTOPPABLE INDONESIA berhasil dibuka. |
| 21 | Welcome leaders! |

Shot tanpa suara AI: 01 standby, 02 PPNC menyala, 08 GAGAL (hanya bunyi salah jawab "tet-tot", tidak diucapkan), 10 Verified (efek suara), 17 pindai wajah (bunyi pindai).

## Keputusan uji coba (8 Des)

- **Presenter view:** `Rajawali AI.html` dibuka di laptop = layar operator (sekarang/berikutnya, tombol Lanjut/Lolos/Gagal/Ulang/Mundur/Standby, daftar shot bisa diklik, durasi). Tombol "Buka layar proyektor" membuka jendela kedua (`opening.html#stage`) yang digeser ke proyektor; klik dua kali di sana = layar penuh + suara aktif. Komunikasi lewat `postMessage`, jalan offline dari file://. "Mode satu layar" tetap ada.
- **Scene 02 PPNC INDONESIA dihapus (9 Des):** opening mulai dari lingkaran putih (01), Spasi → 03 "Sistem diaktifkan.". Lingkaran digambar tajam resolusi penuh (sampai 2× untuk layar HD) + glow ringan, 60 fps.
- **Pembuka baru:** 03 "Sistem diaktifkan." → 03b "Checking peserta." + loading 0–100% (5 dtk) → 03c centang hijau + bunyi sukses, "Seluruh peserta sudah masuk di dalam ruangan." → 04 Halo… Take: 03 `H0UplvVfMUSgU1riPD92` (take 1 membaca tag), 03b `CB4MVqlU7eiwAZnclCoX` (tanpa tag), 03c `AqWSn0m8VezVEi9yZt2L`.
- **Penutup dipisah:** 20 → Spasi → 21a pekikan elang (tanpa teks) → Spasi → 21 WELCOME LEADERS! → langsung memudar hitam 2 detik → 22 video (otomatis sejak 14 Des, tanpa Spasi).
- **Teks memudar** ±0,65 dtk setelah suara selesai (kecuali WELCOME LEADERS!).
- Video: satu folder berisi `Rajawali AI.html` + `ppnc-video.mp4`.

- **Tanpa mic.** Operator yang memutuskan lolos/gagal: tiap shot menunggu Spasi; di shot teriakan (07, 09, 14) lingkaran berdenyut sampai operator menekan L (lolos) atau G (07 → GAGAL, 09/14 → "Lebih keras!"). Mode lanjut otomatis bisa dicentang di panel.
- Shot 17 (pindai wajah) tanpa lingkaran: hanya grid, garis pemindai, dan persentase.
- Perpindahan shot dibuat halus: teks crossfade dengan blur, warna dan gerak lingkaran berpindah perlahan, suara AI mulai ±0,45 detik setelah teks muncul.
- Setelah WELCOME LEADERS!, layar langsung memudar hitam 2 detik (tanpa Spasi, keputusan pemilik 14 Des) → video opening pemilik diputar layar penuh (offline). Video diambil dari `Video Hari N/<nama file>` di sebelah `Rajawali AI.html` (misalnya `Video Hari 1/ppnc-video.mp4`), atau dari folder yang sama dengan HTML-nya, atau dipilih di panel (disimpan di IndexedDB Chrome). Video tidak di-commit ke repo.
- Pelat GAGAL tanpa lingkaran. Toast L/G/R hanya muncul kalau info operator (H) menyala.
- Shot 21: pekikan elang diambil dari video referensi pemilik (`audio/ppnc-elang.mp3`), bukan efek braam.

## Rencana teknis

Opening dijalankan sebagai halaman web layar penuh di Chrome, pada laptop yang tersambung ke proyektor dan mic:
- Lingkaran pita cahaya digambar dengan canvas, mengikuti level audio dari suara AI saat AI bicara, dan dari mic (Web Audio API) saat mendengarkan peserta.
- Saat shot 06 dibacakan, mic mengukur kebisingan ruangan sebagai titik nol.
- Shot 14 (panggil-jawab) memakai Web Speech API (`id-ID`/`en-US`) untuk menangkap kata "unstoppable" sebagai bonus. Yang menentukan lolos tetap kerasnya suara.
- **Harus bisa offline:** semua aset (suara, musik, efek, font) disimpan lokal di satu folder; jangan memuat apa pun dari CDN. Web Speech API butuh internet, jadi kalau offline bonus "unstoppable" otomatis dimatikan tanpa error.
- Efek suara pendek (tet-tot gagal, ding lolos, bunyi pindai) dibuat langsung dengan Web Audio (oscillator), tanpa file dan tanpa kredit ElevenLabs. Tet-tot: dua nada square/sawtooth turun, misalnya sekitar 330 Hz lalu 220 Hz, masing-masing ±0,35 detik.
- Kontrol operator: Spasi = lanjut, L = paksa lolos, G = paksa gagal, R = ulang shot, M = matikan mic (opening berjalan otomatis seperti video).

## Revisi uji coba HP (9 Des)

- Shot 11 ("Selanjutnya, dengan lebih keras lagi") dihapus dari urutan. Shot 12 sekarang: "Selanjutnya, jawab UNSTOPPABLE saat saya berkata PPNC." (take YCBUUvVBXmMqFvL7W1Xv).
- Shot 16 sekarang: "Sekarang saya akan melakukan pemindaian wajah." (take bwUxCvsbSTFx9ZPWbblh).
- Shot 19: loading 0–100% "Membuka sistem…" sambil suara, lalu klik gembok + UNLOCKED + lingkaran pecah.
- Lingkaran hijau (03c, 15, 18) ikut bergelombang mengikuti suara.
- Tombol sentuh untuk HP di mode satu layar.
- Facial verification (17): mulai 70% garis pindai, grid, dan teks berubah hijau + ding.
- Mulai shot 19 sampai akhir (18 tetap hijau): lingkaran, cincin loading, partikel, dan teks bawah beraksen biru.
- Centang hijau + bunyi sukses di 10 VERIFIED, 15 Suara terkonfirmasi, 18 Wajah terverifikasi (sama seperti 03c).
- Alur otomatis: setiap scene lanjut sendiri setelah teks memudar. Berhenti hanya di validasi suara (07, 09, 14, tunggu L/G). Sejak 14 Des WELCOME LEADERS! tidak lagi ditahan: langsung memudar hitam 2 detik lalu video diputar (Spasi di situ melewati ke video).
- Tombol operator (presenter view & HP): Restart, Gagal, Lolos, Lanjut video. Spasi = mulai / ke video / jeda video. Opsi "Lanjut otomatis" di panel dihapus.
- Jeda lebih panjang: 20 → elang 1,5 dtk, elang → WELCOME LEADERS! 1,6 dtk. Glow lingkaran ditipiskan supaya tidak terlihat blur.
- Babak UNSTOPPABLE dihapus (12 aturan panggil-jawab, 13 Anda siap?, 14 PPNC!/UNSTOPPABLE, 15 Suara terkonfirmasi). Setelah 09 → 10 VERIFIED langsung ke 16 pemindaian wajah. Validasi suara tinggal 07 dan 09.
- "Anda siap?" (13) dipakai lagi, dipindah sebelum 07 "Teriakkan: PPNC!".
- Layar proyektor selalu memuat versi terbaru: jendela dibuka dengan ?v=<build>, dan kalau jendela lama masih terbuka dengan versi lain, presenter menyuruhnya memuat ulang.

## Hari 2 dan hari 3

Semua hari ada di satu file `Rajawali AI.html`. Pilih harinya dengan tombol **Hari 1 / Hari 2 / Hari 3** di atas layar operator (pilihan diingat Chrome; layar proyektor ikut berganti otomatis).

- Hari 1: opening hari 1 (tidak berubah).
- Hari 2: opening. Standby → Spasi → Sistem diaktifkan → loading “Memuat data hari pertama” → centang “Data lengkap. Seluruh pemimpin kembali hadir.” → Selamat pagi, leaders → Hari ini kita naik ke level berikutnya → Sebelum memulai acara, saya harus validasi energi anda → Anda siap? → “MC, bantu saya untuk menyuarakan yel-yel PPNC” lalu layar mendengarkan (MC ambil alih). Opsional (15 Des): tombol **Y** / **Teks yel-yel** menampilkan teks yel-yel (lingkaran disembunyikan, MENDENGARKAN tetap tampil); G/L langsung bisa, L menyembunyikan teks, saat G teks disembunyikan selama RAJAWALI bicara lalu tampil lagi. Gagal = “Energi tidak maksimal. Coba lagi.” lalu mendengarkan lagi; Lolos = centang “Energi terverifikasi.” → loading biru → UNLOCKED → pekikan elang → WELCOME BACK, LEADERS! → Lanjut = video. Videonya `ppnc-video-hari2.mp4` di folder yang sama (atau pilih di panel P).
- Hari 3: penutup. Standby lingkaran putih → Lanjut (sekali saja) → lingkaran jadi biru → “Halo, leaders.” → “Mari lihat momen kita, selama tiga hari ini.” → layar gelap, video highlight `ppnc-video-hari3.mp4` diputar → selesai video, lingkaran biru muncul lagi → Tiga hari… → Saya sudah merekam semuanya… → Tapi pemimpin sejati tidak berhenti di sini → Di PPNC selanjutnya, giliran anda yang naik ke panggung rekognisi → loading “Mengunci sistem…”, lingkaran kembali merah, LOCKED → pekikan elang → Sistem dikunci → “Mari berikan tepuk tangan untuk semua teman pemimpin kita, yang sudah memberikan diri untuk mau melayani, menjadi panitia di PPNC Unstoppable.” (jeda 4 dtk untuk tepuk tangan) → Terima kasih, leaders. Sampai jumpa di puncak, President’s Team → teks memudar, kembali ke lingkaran putih standby.

## Layar loop PPNC

Layar tunggu PPNC Unstoppable. Hanya huruf PPNC yang 3D; cincin, komet, sorot cahaya, gunung wireframe, dan siluet Surabaya tetap 2D seperti desain yang disetujui.

1. **Intro, sekali saja (0–11 dtk):** layar terbuka dari hitam, kamera mulai sangat dekat dan miring di atas huruf PPNC 3D (perak/chrome, WebGL), lalu mundur dalam satu gerakan mulus dan melambat sampai diam di posisi akhir (8 dtk). Cincin merah-hijau mengecil dan menyatu di tempatnya. Setelah teks terpasang, UNSTOPPABLE, INDONESIA, gunung wireframe, dan siluet Surabaya muncul.
2. **Setelah intro:** layar sama persis dengan adegan awal video `PPNC Loop UHD.mp4`. Yang bergerak terus hanya sorot cahaya, cincin dan komet yang berputar, kilau, gelombang, dan partikel. Intro tidak diulang.

Desainnya ada di `loop-mockup.html` (sumber adegan 3D: `loop-src/scene.js`, dibundel dengan Three.js supaya jalan offline), dan sudah tertanam di `Rajawali AI.html`.

**Di `Rajawali AI.html` (11 Des):** layar loop memutar video 60 fps kalau filenya ada di folder yang sama: `PPNC Intro 3D UHD 60fps.mp4` sekali, lalu `PPNC Loop UHD 60fps.mp4` diulang terus. Layar proyektor 1440p ke atas memakai UHD, di bawahnya versi `1080p 60fps` (kalau salah satunya tidak ada, dipakai yang ada). Video dibisukan; suaranya tetap `audio/ppnc-loop.ogg` dengan volume dari panel P. Status filenya tampil di panel video ("Layar loop PPNC: ✓ video 60 fps …"). Kalau tidak ada file video atau videonya gagal diputar, otomatis kembali ke animasi langsung `loop-mockup.html`. Partikel di animasi langsung sekarang bergerak berdasarkan waktu, sama seperti di video 60 fps. Selama layar loop menutupi layar penuh, lingkaran putih di belakangnya tidak digambar supaya GPU lebih ringan.

Video terpisah (tidak masuk git karena ukurannya; dikirim lewat chat): `PPNC Intro 3D UHD 60fps.mp4` (11 dtk, dengan suara) lalu `PPNC Loop UHD 60fps.mp4` (30 dtk, tanpa suara, diputar berulang). Keduanya 2880×2160, 60 fps (11 Des; versi 30 fps terasa patah-patah di layar). Ada juga versi ringan 1440×1080 60 fps (`PPNC Intro 3D 1080p 60fps.mp4`, `PPNC Loop 1080p 60fps.mp4`) untuk pemutar yang berat memutar 4K. Frame terakhir intro sama dengan frame pertama loop. Partikel debu di video 60 fps memakai seed tetap dan bergerak berdasarkan waktu dengan periode 30 dtk, jadi sambungan loop mulus dan render bisa dibagi ke beberapa proses tanpa berkedip.

- Hari 1 dan hari 2: muncul otomatis setelah video opening selesai, lalu tetap tampil sampai ditutup.
- Hari 3: tidak muncul otomatis.
- Suara: hanya di intro, sekali saja setiap layar loop dibuka: dua braam sinematik "jeng-JENG" di awal close-up, lalu taiko yang makin lama makin pelan sampai pukulan terakhir saat logo terpasang (8 dtk), lalu memudar habis di 13,5 dtk. Setelah itu hening. File: `audio/ppnc-loop.ogg` (ElevenLabs Sound Effects). Volumenya diatur di panel P: **Volume suara layar loop PPNC**.
- Tombol **Loop PPNC** (atau tombol **O**) membuka dan menutup layar loop kapan saja, di semua hari. Selama layar loop tampil, Spasi tidak memutar ulang video. Pindah shot (Restart, Mundur, klik daftar shot) juga menutupnya.
