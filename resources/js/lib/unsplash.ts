/** URL foto Unsplash dengan ukuran tertentu. images.unsplash.com diizinkan di CSP img-src. */
export const unsplash = (id: string, w = 1200, h?: number) =>
    `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=80`;
