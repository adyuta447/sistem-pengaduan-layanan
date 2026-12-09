export type Role = 'pemohon' | 'petugas' | 'admin';
export type Status = 'baru' | 'diproses' | 'selesai';

export interface AuthUser {
    id: number;
    nama: string;
    role: Role;
    mfa_enabled: boolean;
}

export interface SecurityAlertSummary {
    id: number;
    kode: string;
    tingkat: 'rendah' | 'sedang' | 'tinggi' | 'kritis';
    judul: string;
    deskripsi: string;
    ip_address: string | null;
    created_at: string | null;
}

export interface SharedProps {
    auth: { user: AuthUser | null };
    securityAlerts: {
        unreadCount: number;
        latest: SecurityAlertSummary | null;
    } | null;
    flash: { status?: string | null };
    errors: Record<string, string>;
    [key: string]: unknown;
}

export interface Paginated<T> {
    data: T[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    total: number;
}

export interface TicketRow {
    nomor_tiket: string;
    judul: string;
    status: Status;
    kategori: string;
    pemohon_nama: string;
    petugas_nama: string | null;
    dibuat: string;
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: SharedProps;
    }
}
