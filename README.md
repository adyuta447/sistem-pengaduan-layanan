# Sistem Pengaduan Layanan TI Kampus

Aplikasi web untuk melaporkan masalah TI di kampus, misalnya akun yang terkunci, internet kampus yang putus, atau proyektor kelas yang tidak menyala. Setiap laporan mendapat nomor tiket sendiri, lalu petugas menanganinya sampai selesai. Pelapor bisa memantau statusnya dan membalas petugas langsung dari tiket itu.

Proyek ini dibuat untuk UAS Keamanan Komputer oleh Kelompok 1 TMJ 3A, Politeknik Negeri Jakarta. Semua data di dalamnya adalah data simulasi.

Teknologi yang dipakai:

* Laravel 13 dan PHP 8.4
* React dengan TypeScript, disambungkan ke Laravel lewat Inertia, jadi tidak ada API terpisah
* Tailwind CSS 4 dan komponen shadcn/ui
* MySQL 8.4
* Nginx sebagai reverse proxy HTTPS
* Docker untuk menjalankan semuanya sekaligus

Ada dua cara menjalankan aplikasi ini. Kalau kamu hanya ingin mencoba atau mendemokan, pakai **Cara 1 (Docker)**. Kalau kamu ingin mengubah kode dan melihat hasilnya langsung, pakai **Cara 2 (mode pengembangan)**.


## Cara 1: Menjalankan dengan Docker

Cara ini menjalankan aplikasi lengkap dengan HTTPS, persis seperti saat didemokan. Kamu tidak perlu memasang PHP, Composer, atau Node di laptop.

### Yang perlu disiapkan

* Docker Desktop (Windows atau macOS) atau Docker Engine dengan Compose versi 2 (Linux)
* Git
* Port 80 dan 443 di laptop sedang tidak dipakai aplikasi lain

### Langkah pemasangan

**1. Unduh kode dari GitHub**

```bash
git clone https://github.com/USERNAME/sistem-pengaduan-layanan.git
cd sistem-pengaduan-layanan
```

Ganti `USERNAME` dengan nama akun GitHub pemilik repositori ini.

**2. Buat file konfigurasi**

```bash
cp .env.docker.example .env.docker
```

Kalau kamu memakai Command Prompt di Windows, ganti perintahnya dengan `copy .env.docker.example .env.docker`.

**3. Isi kunci aplikasi dan password database**

Buka `.env.docker` dengan editor teks. Ada lima baris yang masih kosong dan wajib diisi:

| Baris | Isinya |
|---|---|
| `APP_KEY` | Kunci enkripsi aplikasi |
| `DB_PASSWORD` | Password database untuk aplikasi |
| `DB_ROOT_PASSWORD` | Password root MySQL |
| `MYSQL_PASSWORD` | Samakan dengan `DB_PASSWORD` |
| `MYSQL_ROOT_PASSWORD` | Samakan dengan `DB_ROOT_PASSWORD` |

Untuk membuat `APP_KEY`, jalankan perintah ini lalu tempel hasilnya, termasuk awalan `base64:`.

```bash
echo "base64:$(openssl rand -base64 32)"
```

Untuk password database, kamu bisa mengarang sendiri atau membuat yang acak dengan perintah berikut. Jalankan dua kali, satu untuk password aplikasi dan satu untuk password root.

```bash
openssl rand -hex 16
```

Di Windows, perintah `openssl` tersedia lewat Git Bash yang ikut terpasang bersama Git.

**4. Nyalakan aplikasinya**

```bash
docker compose up -d --build
```

Pertama kali dijalankan, proses ini memakan waktu beberapa menit karena Docker mengunduh image dan membangun aplikasi. Berikutnya akan jauh lebih cepat.

Kamu tidak perlu menjalankan migrasi database secara manual. Setiap kali container aplikasi menyala, tabel dibuat dan data contoh diisi otomatis. Proses ini aman diulang dan tidak membuat data ganda.

**5. Buka di browser**

Buka <https://localhost>.

Browser akan menampilkan peringatan bahwa koneksinya tidak aman. Ini wajar, karena sertifikat HTTPS dibuat sendiri oleh container untuk keperluan lokal dan tidak diterbitkan lembaga resmi. Di Chrome pilih **Advanced** lalu **Proceed to localhost**. Di Firefox pilih **Lanjutan** lalu **Terima risiko dan lanjutkan**.

Setelah itu, masuk memakai salah satu akun di bagian [Akun untuk mencoba](#akun-untuk-mencoba).

### Perintah yang sering dipakai

```bash
# melihat log aplikasi secara langsung
docker compose logs -f app

# melihat log keamanan: login, penugasan, perubahan status, akses ditolak
docker compose exec app tail -f storage/logs/security.log

# mematikan aplikasi, data tetap tersimpan
docker compose down

# mematikan aplikasi sekaligus menghapus semua data (database, sertifikat, log)
docker compose down -v
```

Setelah mengubah kode, jalankan lagi `docker compose up -d --build` agar perubahannya ikut masuk.


## Cara 2: Mode pengembangan

Di mode ini aplikasi berjalan dengan server bawaan PHP, dan tampilan React langsung diperbarui setiap kali file disimpan. Hanya MySQL yang berjalan di Docker. Mode ini memakai HTTP biasa, jadi untuk demo HTTPS dan reverse proxy tetap gunakan Cara 1.

### Yang perlu disiapkan

* PHP 8.3 atau lebih baru, dengan ekstensi `pdo_mysql` (dan `pdo_sqlite` kalau ingin menjalankan tes)
* Composer
* Node.js 22 atau lebih baru
* Docker, untuk menjalankan MySQL

### Langkah pemasangan

**1. Pasang dependensi** (cukup sekali)

```bash
composer install
npm install
```

**2. Buat file konfigurasi** (cukup sekali)

```bash
cp .env.example .env
php artisan key:generate
```

Lalu buka `.env` dan isi `DB_PASSWORD` serta `DB_ROOT_PASSWORD` dengan password pilihanmu.

**3. Nyalakan MySQL**

```bash
docker compose -f docker-compose.dev.yml up -d
```

MySQL akan berjalan di port 3307 dan hanya bisa diakses dari laptopmu sendiri.

**4. Buat tabel dan isi data contoh** (cukup sekali, atau setiap ada migrasi baru)

```bash
php artisan migrate --seed
```

**5. Jalankan aplikasinya**

Buka dua terminal. Di terminal pertama:

```bash
php artisan serve
```

Di terminal kedua:

```bash
npm run dev
```

Buka <http://localhost:8000>. Selama `npm run dev` menyala, setiap perubahan pada file React langsung terlihat di browser tanpa perlu memuat ulang.

### Catatan tambahan

* Kalau kamu tidak menjalankan `npm run dev`, jalankan `npm run build` sekali supaya file tampilan tersedia.
* Untuk mencoba render di sisi server (SSR), jalankan `npm run build` lalu `php artisan inertia:start-ssr` di terminal lain. Tanpa SSR aplikasi tetap berjalan normal, hanya saja halaman dirender di browser.
* `npm run typecheck` memeriksa kesalahan tipe TypeScript.
* Matikan MySQL dengan `docker compose -f docker-compose.dev.yml down`.

Proyek ini memakai dua file konfigurasi yang terpisah: `.env` untuk mode pengembangan dan `.env.docker` untuk Docker. Keduanya tidak ikut diunggah ke GitHub karena berisi password.


## Akun untuk mencoba

Semua akun memakai password `Password123`.

| Peran | Email | Yang bisa dilakukan |
|---|---|---|
| Admin | admin@kampus.test | Melihat semua tiket, menugaskan petugas, mengelola pengguna dan kategori, membaca log aktivitas |
| Petugas | petugas1@kampus.test | Mengambil tiket yang belum ada penanganannya, mengubah status, membalas pelapor |
| Petugas | petugas2@kampus.test | Sama seperti petugas di atas |
| Pemohon (mahasiswa) | mahasiswa@kampus.test | Membuat pengaduan, memantau tiket sendiri, membalas petugas |
| Pemohon (mahasiswa) | mahasiswa2@kampus.test | Sama seperti pemohon di atas |
| Pemohon (dosen) | dosen@kampus.test | Sama seperti pemohon di atas |

Akun ini hanya untuk percobaan. Jangan memakai password yang sama di server sungguhan.


## Kalau ada kendala

**Port 80 atau 443 sudah dipakai aplikasi lain**

Jalankan dengan port lain, misalnya:

```bash
HTTP_PORT=8080 HTTPS_PORT=8443 docker compose up -d
```

Lalu buka <https://localhost:8443>.

**Container database terus gagal menyala**

Biasanya karena ada baris `MYSQL_` di `.env.docker` yang masih kosong. Isi semuanya, lalu jalankan ulang `docker compose up -d`.

**Aplikasi tidak bisa terhubung ke database setelah password diganti**

MySQL hanya membaca password saat database dibuat pertama kali. Kalau kamu mengganti password setelahnya, hapus data lama lalu nyalakan ulang. Perlu diingat, perintah ini menghapus semua isi database:

```bash
docker compose down -v
docker compose up -d --build
```

**Muncul tulisan "Vite manifest not found" di mode pengembangan**

File tampilan belum dibangun. Jalankan `npm run dev`, atau `npm run build` sekali.

**Terlalu banyak percobaan login**

Aplikasi membatasi lima kali percobaan login per menit untuk mencegah orang menebak password. Tunggu satu menit lalu coba lagi.


## Struktur kode

Bagian backend memakai struktur Laravel pada umumnya. Controller mengirim data ke halaman React lewat Inertia, jadi routing, validasi, dan hak akses tetap diurus Laravel.

Tampilan ada di `resources/js` dan disusun dengan pola atomic design:

| Folder | Isi |
|---|---|
| `Pages` | Satu file untuk setiap halaman, hanya merangkai komponen |
| `components/templates` | Kerangka halaman: dashboard dengan sidebar, beranda, dan halaman login |
| `components/organisms` | Bagian besar seperti tabel tiket, sidebar, utas komentar, dan section beranda |
| `components/molecules` | Gabungan kecil seperti kolom form berlabel, kotak pencarian, dan kartu ringkasan |
| `components/atoms` | Unsur terkecil seperti logo, badge status, dan foto |
| `components/ui` | Komponen dasar dari shadcn/ui |

Setiap komponen buatan sendiri punya `interface NamaProps` dan diekspor dengan `export default function`. Komponen di `components/ui` mengikuti gaya bawaan shadcn supaya bisa diperbarui lewat perintah `npx shadcn add`.


## Keamanan

Daftar kebutuhan dari proposal dan letak penerapannya di kode:

| Kode | Kebutuhan | Letak di kode |
|---|---|---|
| F01 | Login dan logout | `AuthController` |
| F02, F03 | Pengaduan dengan nomor tiket unik | `TicketController@store` dan `Ticket::booted()`. Formatnya `TI`, tanggal `yymmdd`, lalu lima karakter acak |
| F04 | Melihat status sesuai hak akses | `Ticket::scopeVisibleTo()` dan `TicketPolicy@view` |
| F05 | Menugaskan atau mengambil tiket | `TicketController@assign` dan `@take`. Satu tiket tidak bisa diambil dua petugas sekaligus |
| F06 | Mengubah status | `TicketController@updateStatus` |
| F07 | Komentar di tiket | `TicketController@comment` |
| F08 | Kelola pengguna dan kategori | `Admin/UserController` dan `Admin/CategoryController` |
| F09 | Log aktivitas | `Admin/ActivityLogController`, tabel `activity_logs` |
| N01 | Password disimpan sebagai hash, login dibatasi | bcrypt bawaan Laravel, lima percobaan per menit untuk setiap email dan IP |
| N02 | Hak akses dicek di server | middleware `EnsureRole` dan `TicketPolicy` |
| N03 | Validasi input dan pencegahan XSS | Semua input divalidasi Laravel, React otomatis mengamankan teks sebelum ditampilkan, dan header CSP memakai nonce (`SecurityHeaders`) |
| N04 | HTTPS | konfigurasi Nginx di `docker/nginx/templates` |
| N05 | Port dibatasi | hanya port 80 dan 443 yang dibuka, lihat `docker-compose.yml` |
| N06 | Pencatatan aktivitas | `ActivityLog::catat()` ke database dan `storage/logs/security.log`, termasuk akses yang ditolak |
| N07 | Anti spam | paling banyak lima pengaduan per pemohon per hari |
| N08 | Data simulasi | semua akun dan tiket berasal dari seeder |

Beberapa pengaturan Docker yang berkaitan dengan keamanan:

* Database, server aplikasi, dan server render berada di jaringan internal Docker. Ketiganya tidak bisa diakses dari luar dan tidak punya akses internet.
* Hanya Nginx yang membuka port ke luar, yaitu 80 dan 443. Port 80 hanya mengalihkan pengunjung ke HTTPS.
* HTTPS memakai TLS 1.2 dan 1.3, dengan HSTS aktif.
* Container aplikasi berjalan sebagai pengguna biasa (`www-data`), bukan root.

### Firewall di server Ubuntu

Firewall dipasang di komputer yang menjalankan Docker, bukan di dalam container:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw logging on
sudo ufw enable
sudo ufw status verbose
```

Perlu diingat, port yang dibuka Docker tidak melewati aturan UFW karena Docker mengatur iptables sendiri. Itu sebabnya perlindungan utamanya adalah tidak membuka port database sama sekali.


## Pengujian

Tes otomatis mencakup hak akses, XSS, SQL injection, batas login, anti spam, dan pencatatan log. Tes memakai database SQLite di memori, jadi tidak mengganggu data MySQL. Jalankan di mode pengembangan:

```bash
php artisan test
```

Beberapa pemeriksaan manual yang bisa dipakai sebagai bukti di laporan. Jalankan hanya di lingkungan milik sendiri.

```bash
# HTTP harus dialihkan ke HTTPS (kode 301)
curl -I http://localhost

# melihat informasi sertifikat
openssl s_client -connect localhost:443 </dev/null | openssl x509 -noout -subject -dates

# memastikan hanya port 80 dan 443 yang terbuka
nmap -sV -p- localhost

# memastikan password tersimpan sebagai hash bcrypt, bukan teks biasa
docker compose exec db mysql -ulayanan -p layanan_ti -e "select email, password from users"
```


## Kredit

Foto ilustrasi diambil dari [Unsplash](https://unsplash.com). Logo Politeknik Negeri Jakarta adalah milik Politeknik Negeri Jakarta.
