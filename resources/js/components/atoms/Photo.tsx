import type { ImgHTMLAttributes } from 'react';
import { unsplash } from '@/lib/unsplash';
import { cn } from '@/lib/utils';

export interface PhotoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
    /** ID foto Unsplash, misalnya "1522202176988-66273c2fd55f". */
    id: string;
    alt: string;
    w?: number;
    h?: number;
    /** Foto di layar pertama: dimuat segera dengan prioritas tinggi. */
    priority?: boolean;
}

export default function Photo({ id, alt, w = 1200, h, priority = false, className, ...rest }: PhotoProps) {
    return (
        <img
            src={unsplash(id, w, h)}
            alt={alt}
            width={w}
            height={h}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            {...(priority ? { fetchPriority: 'high' as const } : {})}
            className={cn('object-cover', className)}
            {...rest}
        />
    );
}
