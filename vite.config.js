import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
            // Font diunduh saat build lalu disajikan dari server sendiri, jadi CSP tetap 'self'.
            fonts: [
                bunny('Plus Jakarta Sans', {
                    weights: [400, 500, 600, 700, 800],
                }),
            ],
        }),
        react(),
        tailwindcss(),
    ],
    // Bundle SSR berdiri sendiri (tanpa node_modules), jadi container ssr cukup berisi Node dan satu folder.
    ssr: { noExternal: true },
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
