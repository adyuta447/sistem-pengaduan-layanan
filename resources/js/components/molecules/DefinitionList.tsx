import { cn } from '@/lib/utils';

export interface DefinitionListProps {
    items: [label: string, value: string][];
    className?: string;
}

export default function DefinitionList({ items, className }: DefinitionListProps) {
    return (
        <dl className={cn('grid gap-4 text-sm', className)}>
            {items.map(([k, v]) => (
                <div key={k}>
                    <dt className="font-semibold text-muted-foreground">{k}</dt>
                    <dd className="mt-1 font-bold">{v}</dd>
                </div>
            ))}
        </dl>
    );
}
