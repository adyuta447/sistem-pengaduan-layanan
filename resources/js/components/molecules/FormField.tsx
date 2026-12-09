import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FormFieldProps {
    id: string;
    label: ReactNode;
    error?: string;
    hint?: string;
    /** Kontrol input (Input, Textarea, Select) dengan id yang sama. */
    children: ReactNode;
    className?: string;
}

/** Label + kontrol + pesan bantuan/galat. Pesan galat diumumkan pembaca layar lewat role="alert". */
export default function FormField({ id, label, error, hint, children, className }: FormFieldProps) {
    return (
        <div className={cn('grid gap-2', className)}>
            <Label htmlFor={id} className="font-semibold">
                {label}
            </Label>
            {children}
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            {error && (
                <p className="text-sm font-semibold text-destructive" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}
