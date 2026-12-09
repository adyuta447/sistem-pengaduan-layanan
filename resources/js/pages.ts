import type { ComponentType } from 'react';

// Dipakai bersama oleh app.tsx (browser) dan ssr.tsx (server).
const pages = import.meta.glob<ComponentType>('./Pages/**/*.tsx', { import: 'default' });

export const resolve = (name: string) => {
    const page = pages[`./Pages/${name}.tsx`];
    if (!page) throw new Error(`Halaman ${name} tidak ditemukan`);
    return page();
};

export const title = (t: string) => (t ? `${t} | Layanan TI Kampus` : 'Layanan TI Kampus');
