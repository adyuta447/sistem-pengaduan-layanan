import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import { renderToString } from 'react-dom/server';
import { resolve, title } from './pages';

// Lokal cukup loopback; di Docker diisi 0.0.0.0 lewat SSR_HOST agar container app bisa menjangkaunya.
const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env;

createServer(
    (page) => createInertiaApp({ page, render: renderToString, resolve, title, setup: ({ App, props }) => <App {...props} /> }),
    { host: env?.SSR_HOST ?? '127.0.0.1' },
);
