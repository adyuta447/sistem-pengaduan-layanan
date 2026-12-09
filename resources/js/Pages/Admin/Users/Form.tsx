import UserForm, { type UserFormData } from '@/components/organisms/UserForm';
import DashboardTemplate from '@/components/templates/DashboardTemplate';
import { Card, CardContent } from '@/components/ui/card';
import type { Role } from '@/types';

export interface UsersFormProps {
    user: UserFormData | null;
    roles: Role[];
}

export default function Form({ user, roles }: UsersFormProps) {
    return (
        <DashboardTemplate title={user ? 'Ubah pengguna' : 'Tambah pengguna'}>
            <Card className="max-w-2xl">
                <CardContent>
                    <UserForm user={user} roles={roles} />
                </CardContent>
            </Card>
        </DashboardTemplate>
    );
}
