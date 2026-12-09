import type { Role, Status } from '@/types';

// Warna solid per status tiket dan per peran; satu sumber untuk badge, kartu ringkasan, dan tombol status.
export const warnaStatus: Record<Status, string> = {
    baru: 'bg-sun text-ink',
    diproses: 'bg-brand text-white',
    selesai: 'bg-mint text-ink',
};

export const warnaPeran: Record<Role, string> = {
    admin: 'bg-ink text-white',
    petugas: 'bg-brand text-white',
    pemohon: 'bg-sun text-ink',
};

export const labelStatus: Record<Status, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai' };
