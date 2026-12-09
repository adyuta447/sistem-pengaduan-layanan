import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import CommentBubble, { type TicketComment } from '@/components/molecules/CommentBubble';
import FormField from '@/components/molecules/FormField';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

export interface CommentThreadProps {
    comments: TicketComment[];
    /** Endpoint POST komentar, misalnya /tiket/TI.../komentar. */
    action: string;
    canReply: boolean;
}

export default function CommentThread({ comments, action, canReply }: CommentThreadProps) {
    const balasan = useForm({ isi: '' });
    const kirim = (e: FormEvent) => {
        e.preventDefault();
        balasan.post(action, { preserveScroll: true, onSuccess: () => balasan.reset() });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-xl font-extrabold">
                    <h2>Komentar</h2>
                </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
                {comments.length ? comments.map((c) => <CommentBubble key={c.id} comment={c} />) : <p className="text-muted-foreground">Belum ada komentar.</p>}

                {canReply && (
                    <form onSubmit={kirim} className="mt-2 grid gap-3 border-t pt-6">
                        <FormField id="isi" label="Tulis balasan" error={balasan.errors.isi}>
                            <Textarea id="isi" rows={3} maxLength={2000} required value={balasan.data.isi} onChange={(e) => balasan.setData('isi', e.target.value)} className="rounded-3xl px-5 py-3" />
                        </FormField>
                        <Button type="submit" className="justify-self-start px-6" disabled={balasan.processing}>
                            Kirim balasan
                        </Button>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}
