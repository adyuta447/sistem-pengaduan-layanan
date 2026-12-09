import { Badge } from '@/components/ui/badge';
import { labelStatus, warnaStatus } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { Status } from '@/types';

export interface StatusBadgeProps {
    status: Status;
    className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
    return <Badge className={cn('rounded-3xl border-0 font-bold', warnaStatus[status], className)}>{labelStatus[status]}</Badge>;
}
