@php
    // Meta untuk HTML pertama (yang dibaca mesin pencari). Navigasi berikutnya diatur <Head> di React.
    $publik = [
        'Home' => ['Lapor dan pantau tiket masalah TI | Layanan TI Kampus', 'Laporkan kendala akun, Wi-Fi, e-learning, dan perangkat kelas di kampus PNJ. Setiap laporan mendapat nomor tiket dan bisa dipantau sampai selesai.'],
        'Auth/Login' => ['Masuk | Layanan TI Kampus', 'Masuk untuk membuat pengaduan layanan TI kampus dan memantau status tiket Anda.'],
    ];
    [$judul, $deskripsi] = $publik[$page['component']] ?? ['Layanan TI Kampus', $publik['Home'][1]];
    $diindeks = $page['component'] === 'Home';
    // Bila server SSR menyala, <title> datang dari @inertiaHead; jangan sampai dobel.
    $ssr = app(\Inertia\Ssr\SsrState::class)->setPage($page)->dispatch();
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    @unless ($ssr)
        <title inertia>{{ $judul }}</title>
    @endunless
    <meta name="description" content="{{ $deskripsi }}">
    <meta name="robots" content="{{ $diindeks ? 'index, follow' : 'noindex, nofollow' }}">
    <meta name="csp-nonce" content="{{ Vite::cspNonce() }}">
    <link rel="canonical" href="{{ url()->current() }}">
    <meta name="theme-color" content="#eceef1">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Layanan TI Kampus">
    <meta property="og:title" content="{{ $judul }}">
    <meta property="og:description" content="{{ $deskripsi }}">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta property="og:image" content="{{ asset('og.png') }}">
    <meta property="og:locale" content="id_ID">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="{{ asset('favicon.png') }}" type="image/png">
    <link rel="apple-touch-icon" href="{{ asset('apple-touch-icon.png') }}">
    @if ($diindeks)
        <script type="application/ld+json" nonce="{{ Vite::cspNonce() }}">{!! json_encode(['@context' => 'https://schema.org', '@type' => 'WebSite', 'name' => 'Layanan TI Kampus', 'url' => url('/'), 'description' => $deskripsi, 'inLanguage' => 'id'], JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) !!}</script>
    @endif
    <script nonce="{{ Vite::cspNonce() }}">document.documentElement.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion');</script>
    @fonts
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body class="min-h-screen">
    @inertia
</body>
</html>
