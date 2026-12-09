<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Seeder;

/** Seluruh data di sini adalah data simulasi (N08). Aman dijalankan berulang. */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Akun dan Password', 'Internet dan Wi-Fi', 'E-Learning', 'Perangkat Lab dan Kelas'] as $nama) {
            Category::firstOrCreate(['nama' => $nama]);
        }

        $users = [
            ['Admin Layanan TI', '199001012020', 'admin@kampus.test', 'admin'],
            ['Budi Santoso', '199203152021', 'petugas1@kampus.test', 'petugas'],
            ['Sari Wulandari', '199407202022', 'petugas2@kampus.test', 'petugas'],
            ['Rina Maharani', '2507421901', 'mahasiswa@kampus.test', 'pemohon'],
            ['Dimas Pratama', '2507421902', 'mahasiswa2@kampus.test', 'pemohon'],
            ['Dr. Hendra Gunawan', '198505102010', 'dosen@kampus.test', 'pemohon'],
        ];
        foreach ($users as [$nama, $nim, $email, $role]) {
            User::firstOrCreate(['email' => $email], [
                'nama' => $nama, 'nim_nip' => $nim, 'role' => $role, 'password' => 'Password123',
            ]);
        }

        if (Ticket::exists()) {
            return;
        }

        $kategori = Category::pluck('id', 'nama');
        $mhs = User::where('email', 'mahasiswa@kampus.test')->first();
        $dosen = User::where('email', 'dosen@kampus.test')->first();
        $petugas = User::where('email', 'petugas1@kampus.test')->first();

        $contoh = [
            [$mhs, 'Akun dan Password', 'Tidak bisa login ke portal akademik', 'Sejak kemarin muncul pesan password salah padahal belum pernah diganti.', null, 'baru'],
            [$mhs, 'Internet dan Wi-Fi', 'Wi-Fi gedung AA lantai 3 putus terus', 'Koneksi terputus setiap 5 menit di ruang AA 301 sampai AA 305.', $petugas, 'diproses'],
            [$dosen, 'Perangkat Lab dan Kelas', 'Proyektor ruang GSG 2 tidak menyala', 'Lampu indikator proyektor berkedip merah saat dinyalakan.', $petugas, 'selesai'],
            [$dosen, 'E-Learning', 'Tidak bisa unggah materi di e-learning', 'File PDF 8 MB gagal diunggah dengan pesan batas ukuran.', null, 'baru'],
        ];
        foreach ($contoh as [$pemohon, $kat, $judul, $deskripsi, $ptg, $status]) {
            $t = Ticket::create(['pemohon_id' => $pemohon->id, 'category_id' => $kategori[$kat], 'judul' => $judul, 'deskripsi' => $deskripsi]);
            $t->forceFill(['petugas_id' => $ptg?->id, 'status' => $status])->save();
        }
    }
}
