import { createInertiaApp, router } from '@inertiajs/react';
import { resolve, title } from './pages';

const nonce = document.querySelector<HTMLMetaElement>('meta[name="csp-nonce"]')?.content;

createInertiaApp({
    title,
    resolve,
    nonce,
    progress: { color: '#2540ff', delay: 150 },
    // Setiap perpindahan halaman memakai View Transitions: halaman baru membanjir naik (lihat app.css).
    // <Link> selalu mengirim viewTransition: false, jadi nilainya digabung, bukan sekadar default.
    defaults: { visitOptions: (_href, options) => ({ ...options, viewTransition: Boolean(options.viewTransition) || !matchMedia('(prefers-reduced-motion: reduce)').matches }) },
});

// Intro hero hanya untuk kunjungan pertama; setelah berpindah halaman di dalam situs, transisi banjir yang membawa gerak.
router.on('navigate', (e) => {
    if (e.detail.page.component !== 'Home') document.documentElement.classList.add('visited');
});
