import Photo from '@/components/atoms/Photo';

export interface EmptyStateProps {
    title: string;
    body: string;
    photoId?: string;
    photoAlt?: string;
}

export default function EmptyState({ title, body, photoId = '1531482615713-2afd69097998', photoAlt = 'Tim TI di depan komputer' }: EmptyStateProps) {
    return (
        <div className="grid items-center gap-8 p-6 text-left md:grid-cols-[240px_1fr]">
            <Photo id={photoId} alt={photoAlt} w={600} h={450} className="aspect-[4/3] w-full rounded-3xl" />
            <div>
                <p className="text-xl font-bold">{title}</p>
                <p className="mt-2 text-muted-foreground">{body}</p>
            </div>
        </div>
    );
}
