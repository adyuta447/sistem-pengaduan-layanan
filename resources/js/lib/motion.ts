// Gerak beranda. Satu jam: Lenis, ScrollTrigger, dan idle semuanya lewat gsap.ticker.
// Reduced motion: scroll bawaan, tanpa reveal, status berganti tanpa animasi.
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { router } from '@inertiajs/react';
import Lenis from 'lenis';
import { useEffect, useRef, type RefObject } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches;
const ease = { out: 'expo.out', inOut: 'expo.inOut', soft: 'power3.out' };

/** Smooth scroll selama komponen terpasang. */
export function useLenis() {
    const ref = useRef<Lenis | null>(null);
    useEffect(() => {
        if (prefersReducedMotion()) return;
        const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -16 } });
        const raf = (t: number) => lenis.raf(t * 1000);
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        ref.current = lenis;
        return () => {
            gsap.ticker.remove(raf);
            lenis.destroy();
            ref.current = null;
        };
    }, []);
    return ref;
}

function splitReveal(el: HTMLElement, intro: boolean) {
    const state = { done: false };
    SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        linesClass: 'split-line',
        onSplit(self) {
            gsap.set(el, { visibility: 'visible' });
            if (state.done) return;
            return gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.2,
                stagger: 0.08,
                ease: ease.out,
                delay: parseFloat(el.dataset.delay || '0'),
                onComplete: () => { state.done = true; },
                scrollTrigger: intro ? undefined : { trigger: el, start: 'top 88%', once: true },
            });
        },
    });
}

function blockReveal(el: HTMLElement, intro: boolean) {
    gsap.set(el, { visibility: 'visible' });
    const clip = el.dataset.reveal === 'clip';
    gsap.fromTo(
        el,
        clip ? { clipPath: 'inset(100% 0% 0% 0% round 1.5rem)' } : { y: 40, autoAlpha: 0 },
        {
            ...(clip ? { clipPath: 'inset(0% 0% 0% 0% round 1.5rem)' } : { y: 0, autoAlpha: 1 }),
            duration: clip ? 1.4 : 1.1,
            ease: clip ? ease.inOut : ease.out,
            delay: parseFloat(el.dataset.delay || '0'),
            scrollTrigger: intro ? undefined : { trigger: el, start: 'top 90%', once: true },
        },
    );
}

const DIGITS = '0123456789';
const LETTERS = 'ABCDEFGHJKLNPRSTUXYZ';
/**
 * Nomor tiket "dicetak": karakter acak sampai terbaca. Teks akhir tetap di DOM.
 * Lebar dikunci selama animasi dan angka hanya diacak dengan angka (huruf dengan huruf),
 * agar glyph acak yang lebih lebar tidak membuat nomor pindah baris dan tata letak melompat.
 */
function decode(el: HTMLElement, delay: number) {
    const final = el.textContent ?? '';
    const acak = (c: string) => {
        const pool = /\d/.test(c) ? DIGITS : LETTERS;
        return pool[(Math.random() * pool.length) | 0];
    };
    const o = { p: 0 };
    gsap.to(o, {
        p: 1,
        duration: 1.1,
        delay,
        ease: 'power2.out',
        onStart() {
            gsap.set(el, { width: el.getBoundingClientRect().width, whiteSpace: 'nowrap', overflow: 'hidden' });
        },
        onUpdate() {
            const n = Math.floor(o.p * final.length);
            el.textContent = final.slice(0, n) + [...final.slice(n)].map(acak).join('');
        },
        onComplete() {
            el.textContent = final;
            gsap.set(el, { clearProps: 'width,whiteSpace,overflow' });
        },
    });
}

/** Panggung status: satu variabel (progres scroll) menggerakkan banjir warna, kata status, dan kartu tiket. */
function startFlow(flow: HTMLElement, reduce: boolean) {
    const layers = flow.querySelectorAll<HTMLElement>('[data-flood]');
    const tracks = flow.querySelectorAll<HTMLElement>('[data-track]');
    const chapters = flow.querySelectorAll<HTMLElement>('[data-chapter]');
    const tilt = flow.querySelector<HTMLElement>('[data-tilt]');
    let state = -1;

    const setState = (s: number) => {
        if (s === state) return;
        state = s;
        flow.dataset.state = String(s);
        chapters.forEach((c, i) => (i === s ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current')));
        tracks.forEach((t) => gsap.to(t, { yPercent: (-100 / t.children.length) * s, duration: reduce ? 0 : 0.8, ease: ease.inOut, overwrite: true }));
    };
    const flood = (layer: HTMLElement | undefined, p: number) => {
        if (!layer) return;
        const f = reduce ? (p >= 0.5 ? 1 : 0) : p;
        layer.style.clipPath = `inset(${(1 - f) * 100}% 0 0 0)`;
    };

    // Satu pengemudi: posisi judul tiap bab terhadap layar. Status = bab terakhir yang judulnya sudah melewati
    // 55% tinggi layar; banjir warna bab itu naik selama judulnya bergerak dari 80% ke 50%. Dihitung ulang tiap
    // update, jadi gulir cepat yang melompati bab tetap berakhir di status yang benar.
    const heads = [...chapters].map((c) => c.querySelector<HTMLElement>('h3') ?? c);
    const drive = () => {
        const vh = innerHeight;
        let s = 0;
        heads.forEach((h, i) => {
            const top = h.getBoundingClientRect().top;
            if (top <= vh * 0.55) s = i;
            if (i > 0) flood(layers[i - 1], gsap.utils.clamp(0, 1, (vh * 0.8 - top) / (vh * 0.3)));
        });
        setState(s);
    };
    ScrollTrigger.create({ trigger: flow, start: 'top bottom', end: 'bottom top', onUpdate: drive, onRefresh: drive });
    drive();

    if (reduce || !tilt) return () => {};
    // Idle: kartu tiket bergoyang pelan dan condong ke pointer selama panggung terlihat.
    const aim = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const move = (e: PointerEvent) => { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; };
    if (!isTouch()) addEventListener('pointermove', move, { passive: true });
    const tick = (t: number) => {
        const k = 1 - Math.pow(0.94, gsap.ticker.deltaRatio());
        cur.x += (aim.x - cur.x) * k;
        cur.y += (aim.y - cur.y) * k;
        gsap.set(tilt, { rotate: Math.sin(t * 0.5) * 0.8 + cur.x * 4, x: cur.x * 14, y: Math.sin(t * 0.7) * 4 + cur.y * 10 });
    };
    ScrollTrigger.create({
        trigger: flow,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (s) => (s.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
    });
    return () => {
        removeEventListener('pointermove', move);
        gsap.ticker.remove(tick);
    };
}

/** Daftar layanan: pratinjau foto ikut kursor (desktop saja). */
function startIndex(list: HTMLElement, box: HTMLElement) {
    const imgs = box.querySelectorAll('img');
    gsap.set(box, { xPercent: -100, yPercent: -50 });
    // Dipaku di celah antara kolom judul dan deskripsi agar tidak menutupi teks; hanya y dan rotasi yang mengikuti.
    const x = gsap.quickTo(box, 'x', { duration: 0.6, ease: ease.soft });
    const y = gsap.quickTo(box, 'y', { duration: 0.6, ease: ease.soft });
    const rot = gsap.quickTo(box, 'rotate', { duration: 0.8, ease: ease.soft });
    let lastX = 0, px = -1, py = -1;
    const gapX = () => {
        const d = list.querySelector<HTMLElement>('[data-desc]');
        return d ? d.getBoundingClientRect().left - 24 : innerWidth / 2;
    };
    const move = (e: PointerEvent) => {
        px = e.clientX; py = e.clientY;
        x(gapX()); y(py); rot(gsap.utils.clamp(-8, 8, (px - lastX) * 0.4)); lastX = px;
    };
    const show = (e: Event) => {
        const n = (e.currentTarget as HTMLElement).dataset.preview;
        gsap.set(box, { x: gapX() }); // langsung di celah, tanpa meluncur dari posisi lama melewati deskripsi
        imgs.forEach((img) => (img.style.opacity = img.dataset.i === n ? '1' : '0'));
        gsap.to(box, { autoAlpha: 1, scale: 1, duration: 0.5, ease: ease.out });
    };
    const hide = () => gsap.to(box, { autoAlpha: 0, scale: 0.85, duration: 0.4, ease: ease.out });
    const rows = list.querySelectorAll<HTMLElement>('a[data-preview]');
    addEventListener('pointermove', move, { passive: true });
    rows.forEach((a) => a.addEventListener('pointerenter', show));
    list.addEventListener('pointerleave', hide);
    // pointerleave tidak terpicu bila halaman bergulir di bawah pointer yang diam.
    // pointerleave tidak terpicu bila halaman bergulir di bawah pointer yang diam: cek ulang tiap update gulir,
    // dan selalu sembunyikan begitu daftar keluar dari layar.
    const st = ScrollTrigger.create({
        trigger: list,
        start: 'top bottom',
        end: 'bottom top',
        onLeave: hide,
        onLeaveBack: hide,
        onUpdate: () => { if (px >= 0 && !list.contains(document.elementFromPoint(px, py))) hide(); },
    });
    // Sembunyikan sebelum View Transition memotret halaman lama, agar foto tidak ikut terbawa.
    const offNav = router.on('before', () => {
        gsap.killTweensOf(box);
        gsap.set(box, { autoAlpha: 0 });
    });
    return () => {
        offNav();
        removeEventListener('pointermove', move);
        rows.forEach((a) => a.removeEventListener('pointerenter', show));
        list.removeEventListener('pointerleave', hide);
        st.kill();
    };
}

export function useHomeMotion(scope: RefObject<HTMLElement | null>) {
    useGSAP(
        (_ctx, contextSafe) => {
            const root = scope.current!;
            const reduce = prefersReducedMotion();
            const offs: (() => void)[] = [];

            const flow = root.querySelector<HTMLElement>('[data-flow]');
            if (flow) offs.push(startFlow(flow, reduce));

            const list = root.querySelector<HTMLElement>('[data-index]');
            const box = root.querySelector<HTMLElement>('.preview');
            if (list && box && !reduce && !isTouch()) offs.push(startIndex(list, box));

            if (!reduce) {
                root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => blockReveal(el, el.hasAttribute('data-intro')));
                root.querySelectorAll<HTMLElement>('[data-decode]').forEach((el, i) =>
                    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => decode(el, i * 0.12) }),
                );
                // Pecah baris setelah font siap agar baris tidak bergeser.
                // contextSafe: SplitText dan tween yang dibuat nanti tetap dibersihkan saat halaman ditinggal.
                document.fonts.ready.then(
                    contextSafe!(() => {
                        root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => splitReveal(el, el.hasAttribute('data-intro')));
                        ScrollTrigger.refresh();
                    }),
                );
            }
            return () => offs.forEach((f) => f());
        },
        { scope },
    );
}
