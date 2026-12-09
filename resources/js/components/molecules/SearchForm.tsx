import { useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface SearchFormProps {
    id: string;
    label: string;
    placeholder: string;
    defaultValue?: string;
    onSearch: (q: string) => void;
    className?: string;
    children?: ReactNode;
}

export default function SearchForm({ id, label, placeholder, defaultValue = '', onSearch, className, children }: SearchFormProps) {
    const [q, setQ] = useState(defaultValue);
    const kirim = (e: FormEvent) => {
        e.preventDefault();
        onSearch(q.trim());
    };
    return (
        <form role="search" onSubmit={kirim} className={cn('flex flex-wrap gap-2', className)}>
            <label htmlFor={id} className="sr-only">
                {label}
            </label>
            <Input id={id} value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} placeholder={placeholder} className="h-10 min-w-48 flex-1 bg-card px-4" />
            <Button type="submit" variant="secondary" className="h-10 px-5">
                Cari
            </Button>
            {children}
        </form>
    );
}
