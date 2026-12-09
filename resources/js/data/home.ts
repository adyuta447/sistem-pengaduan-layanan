// Konten beranda dalam satu tempat (data simulasi proyek UAS).
// Foto dan keterangan per kategori, urut sesuai id kategori bawaan seeder.
export const layanan: [foto: string, keterangan: string][] = [
    ['1519389950473-47ba0277781c', 'Lupa password, akun terkunci, atau tidak bisa masuk portal akademik.'],
    ['1544197150-b99a580bb7a8', 'Koneksi lambat, sering putus, atau Wi-Fi tidak terdeteksi di ruangan.'],
    ['1606761568499-6d2451b23c66', 'Kelas daring tidak bisa dibuka, materi gagal diunggah, atau kuis error.'],
    ['1580582932707-520aed937b7b', 'Proyektor, komputer lab, atau perangkat kelas yang tidak menyala.'],
];

export interface Babak {
    status: string;
    judul: string;
    isi: string;
}

export const babak: Babak[] = [
    { status: 'Baru', judul: 'Laporan masuk', isi: 'Kamu memilih kategori, menulis judul dan deskripsi. Sistem langsung memberi nomor tiket dengan status Baru.' },
    { status: 'Diproses', judul: 'Petugas turun tangan', isi: 'Admin menugaskan petugas, atau petugas mengambil sendiri tiket yang belum ada pemiliknya. Kalian bisa saling membalas di tiket itu.' },
    { status: 'Selesai', judul: 'Masalah beres', isi: 'Petugas menandai tiket Selesai. Riwayat dan percakapannya tetap tersimpan kalau masalah yang sama muncul lagi.' },
];

export const keamanan: [judul: string, keterangan: string][] = [
    ['Password di-hash bcrypt', 'dan percobaan login dibatasi lima kali per menit.'],
    ['Hak akses dicek di server', 'jadi mengganti nomor tiket di alamat tidak membuka tiket orang lain.'],
    ['Semua lalu lintas lewat HTTPS', 'dengan Nginx sebagai reverse proxy.'],
    ['Aktivitas penting tercatat', 'mulai dari login gagal, penugasan, sampai akses yang ditolak.'],
];
