import { Badge } from '@/components/ui/badge';
import { warnaPeran } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { Role } from '@/types';

export interface RoleBadgeProps {
    role: Role;
    className?: string;
}

export default function RoleBadge({ role, className }: RoleBadgeProps) {
    return <Badge className={cn('rounded-3xl border-0 font-bold capitalize', warnaPeran[role], className)}>{role}</Badge>;
}
