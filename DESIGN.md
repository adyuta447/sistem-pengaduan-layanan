# DESIGN.md: Layanan TI Kampus

## Brief

- Subjek: sistem pengaduan dan layanan TI kampus Politeknik Negeri Jakarta (proyek UAS Keamanan Komputer, Kelompok 1 TMJ 3A).
- Audiens: mahasiswa dan dosen yang punya kendala TI; petugas dan admin; dosen penguji yang menilai keamanan.
- Tugas situs: membuat orang mengirim satu laporan dan percaya laporannya terpantau sampai selesai.
- Bahasa: Indonesia. Data: simulasi.
- Batasan dari pemilik: warna solid (tanpa gradient), tanpa shadow, radius `rounded-3xl` (1.5rem) untuk semua bentuk, satu keluarga huruf Plus Jakarta Sans, foto hanya dari Unsplash, tanpa tanda pisah panjang dan tanpa titik tengah sebagai pemisah.
- Skala teater: layanan kampus, bukan portofolio. Tanpa loader, tanpa WebGL. Kualitas lewat tipografi, tata letak, dan satu momen gerak.
- Stack: Laravel 13 + Inertia 3 + React 19 (TypeScript) dengan SSR, Tailwind 4, Vite 8, GSAP (ScrollTrigger, SplitText lewat useGSAP) dan Lenis. Alasan: pemilik ingin ekosistem React tanpa memecah backend; Inertia menjaga routing, validasi, dan otorisasi tetap di Laravel. Transisi halaman memakai opsi viewTransition Inertia.
- Intro hero murni CSS (kata naik dari masker) agar LCP tidak menunggu bundle JS.
- Halaman aplikasi (masuk, tiket, admin, error) sengaja diam saat idle: hover, fokus, dan transisi halaman yang membawa gerak. Hanya panggung status di beranda yang bergerak saat idle.

## Concept

Tiga kandidat:

| | Ide | Anchor | Signature | O/F/Fe/P |
|---|---|---|---|---|
| A. Formal | Warna halaman adalah status tiket: kuning Baru, biru Diproses, hijau Selesai | tiga status di proposal (Baru, Diproses, Selesai) | bidang warna solid membanjir naik saat satu tiket berpindah status | 4 / 5 / 4 / 2 |
| B. Material | Nomor tiket sebagai tipografi: `TI261209K7Q2A` dibedah jadi kode layanan, tanggal, dan kode acak | format nomor tiket yang benar-benar dipakai sistem | nomor "dicetak" dari karakter acak sampai terbaca | 4 / 5 / 5 / 2 |
| C. Tempat | Rambu penunjuk arah gedung kampus | nama gedung PNJ | panah rambu bergeser | 3 / 3 / 3 / 2 (fakta gedung belum pasti) |

Pilihan: A, dengan B sebagai bagian poster dan bahasa 404. Alasan: statusnya diambil langsung dari alur di proposal, dan aturan warna solid dari pemilik menjadi inti konsep, bukan batasan.

```
Idea:        Ikuti satu tiket dari Baru sampai Selesai; warna halaman adalah statusnya.
Metaphor:    slip tiket antrean di loket layanan, distempel saat berpindah status.
Signature:   bagian Alur: panggung sticky, bidang warna solid membanjir naik (clip-path) dari kuning ke biru ke hijau
             mengikuti scroll, kata status raksasa bergulir, dan kartu tiket terisi (petugas, balasan, stempel Selesai).
Emotion:     tenang dan pasti: laporan saya tercatat dan ada yang pegang.
Motion verb: banjir dan stempel. Warna naik dari bawah seperti tinta mengisi slip; elemen datang seperti stempel yang ditekan.
Screenshot:  bidang biru penuh dengan kata DIPROSES raksasa dan kartu tiket putih bertuliskan Budi Santoso.
```

## System

Palet (semua solid):

| Peran | Hex | Catatan |
|---|---|---|
| ground | `#eceef1` | kertas slip dingin, bukan krem |
| ink | `#0e0f12` | teks utama |
| muted | `#555b66` | teks kedua, 5.9:1 di ground |
| line | `#d5d9df` | garis rambut |
| baru (sun) | `#ffc933` | status Baru, teks ink |
| diproses (brand) | `#2540ff` | status Diproses dan aksen, teks putih (7:1) |
| selesai (mint) | `#36c97d` | status Selesai, teks ink |
| ditolak (coral) | `#ff5a36` | error dan akses ditolak, teks ink |
| curtain | brand | transisi halaman |

Tipe: Plus Jakarta Sans 400 sampai 800. Display 800, tracking -0.045em, leading 0.9. Teks 16 sampai 18 px, leading 1.55. Label 12 sampai 14 px. Angka tabular untuk nomor tiket.

Grid: 12 kolom, gutter fluid, tiga garis gantung (kolom 1, 5, 8). Ritme section bervariasi: hero rapat, poster lapang, alur setinggi tiga layar, layanan normal, footer penuh.

Bentuk: satu aturan, `rounded-3xl` (1.5rem) untuk kartu, tombol, input, foto, bidang warna. Tanpa shadow.

Gerak: ease expo.out untuk masuk, expo.inOut untuk banjir warna dan transisi. Hover tombol: bidang warna membanjir naik dari bawah (clip-path). Link nav: garis bawah tergambar. Baris layanan: baris membanjir ink + pratinjau foto mengikuti kursor. Panah: bergeser 4 px.

Komposisi beranda:

```
[TI] Layanan TI                     Alur  Layanan  Keamanan  [Masuk]

Lapor masalah TI kampus,            ┌─────── foto ───────┐
pantau sampai selesai.              │                    │
paragraf      [Buat pengaduan]      └────────────────────┘

Setiap laporan punya nomor sendiri
TI   261209   K7Q2A                 (poster, nomor selebar layar)
kode tanggal  kode acak

Satu tiket, tiga status
1 Laporan masuk      │ ┌ panggung sticky: bidang warna ┐
2 Petugas turun      │ │  BARU / DIPROSES / SELESAI     │
3 Masalah beres      │ │     [ kartu tiket putih ]      │
                     │ └────────────────────────────────┘

Yang bisa kamu laporkan  (daftar indeks, pratinjau foto ikut kursor)
Akun dan Password ............................ Laporkan
Internet dan Wi-Fi ........................... Laporkan

[foto server 7 kolom]    Keamanan yang bisa dibuktikan (4 baris)

┌ bidang biru penuh: Ada yang tidak jalan? Laporkan sekarang. [Buat pengaduan] ┐
kecil: proyek, data simulasi, foto Unsplash
```

404 dan halaman error: slip tiket yang tidak ditemukan. Nomor tiketnya adalah alamat yang dibuka, statusnya "Tidak ditemukan" atau "Ditolak".

Idle: kartu tiket di panggung bergoyang sangat pelan dan condong sedikit ke arah pointer selama panggung terlihat. Berhenti di luar layar dan di reduced motion.

Genericness test: model generik akan membuat hero + foto + empat kartu kategori + lima langkah + daftar fitur (versi sebelumnya). Yang diubah: kartu kategori menjadi daftar indeks, langkah menjadi panggung status yang digerakkan scroll, nomor tiket menjadi poster tipografi, latar krem diganti kertas dingin, 404 menjadi slip tiket.

## Keputusan QA

- Ponsel: teks bab panggung status ditampilkan sebagai keterangan di dalam panggung sticky (salinan `aria-hidden`), sementara `<ol>` asli tetap di DOM dengan opacity 0 untuk pembaca layar dan panjang gulir. Audit akan melaporkan kalimat berulang di HTML; itu salinan dekoratif yang disengaja.
- `skipLinkFirst: false` di laporan shoot.mjs adalah salah deteksi: regex mencari kata Inggris "skip", sedangkan tautan pertama adalah "Langsung ke konten" ke `#main`.
- Intro hero hanya diputar pada kunjungan pertama; setelah navigasi di dalam situs, kelas `visited` mematikannya dan transisi banjir (View Transitions) yang membawa gerak.
