<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class TicketController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $filters = $request->validate([
            'status' => ['nullable', Rule::in(Ticket::STATUSES)],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $tickets = Ticket::visibleTo($user)
            ->with(['category', 'pemohon', 'petugas'])
            ->when($filters['status'] ?? null, fn ($q, $s) => $q->where('status', $s))
            ->when($filters['q'] ?? null, function ($q, $s) {
                $escaped = addcslashes($s, '%_\\');

                return $q->where(fn ($w) => $w
                    ->where('nomor_tiket', 'like', "%{$escaped}%")
                    ->orWhere('judul', 'like', "%{$escaped}%"));
            })
            ->latest()
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Ticket $t) => $this->present($t));

        $counts = Ticket::visibleTo($user)->selectRaw('status, count(*) as total')
            ->groupBy('status')->pluck('total', 'status');

        return Inertia::render('Tickets/Index', [
            'tickets' => $tickets,
            'counts' => ['baru' => 0, 'diproses' => 0, 'selesai' => 0, ...$counts->map(fn ($n) => (int) $n)->all()],
            'filters' => ['status' => $filters['status'] ?? null, 'q' => $filters['q'] ?? ''],
            'canCreate' => $user->can('create', Ticket::class),
        ]);
    }

    public function create(Request $request)
    {
        $this->authorize('create', Ticket::class);

        return Inertia::render('Tickets/Create', [
            'categories' => Category::orderBy('nama')->get(['id', 'nama']),
            'sisaHariIni' => max(0, Ticket::DAILY_LIMIT - $request->user()->tickets()->whereDate('created_at', today())->count()),
            'batasHarian' => Ticket::DAILY_LIMIT,
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Ticket::class);
        $user = $request->user();

        $data = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'judul' => ['required', 'string', 'min:5', 'max:150'],
            'deskripsi' => ['required', 'string', 'min:10', 'max:5000'],
        ]);

        if ($user->tickets()->whereDate('created_at', today())->count() >= Ticket::DAILY_LIMIT) {
            ActivityLog::catat('pengaduan_ditolak', 'Melewati batas '.Ticket::DAILY_LIMIT.' pengaduan per hari');
            throw ValidationException::withMessages([
                'judul' => 'Batas '.Ticket::DAILY_LIMIT.' pengaduan per hari sudah tercapai. Silakan coba lagi besok.',
            ]);
        }

        $ticket = Ticket::create($data + ['pemohon_id' => $user->id]);
        ActivityLog::catat('tiket_dibuat', "Tiket {$ticket->nomor_tiket} dibuat");

        return redirect()->route('tickets.show', $ticket)->with('status', 'Pengaduan terkirim dengan nomor '.$ticket->nomor_tiket.'.');
    }

    public function show(Request $request, Ticket $ticket)
    {
        $this->authorize('view', $ticket);
        $ticket->load(['category', 'pemohon', 'petugas', 'comments.user']);
        $user = $request->user();

        return Inertia::render('Tickets/Show', [
            'ticket' => [
                ...$this->present($ticket),
                'deskripsi' => $ticket->deskripsi,
                'pemohon' => $ticket->pemohon->nama.' ('.$ticket->pemohon->nim_nip.')',
                'petugas_id' => $ticket->petugas_id,
                'diperbarui' => $ticket->updated_at->translatedFormat('d F Y, H:i'),
                'comments' => $ticket->comments->map(fn ($c) => [
                    'id' => $c->id,
                    'isi' => $c->isi,
                    'nama' => $c->user->nama,
                    'role' => $c->user->role,
                    'mine' => $c->user_id === $user->id,
                    'waktu' => $c->created_at->translatedFormat('d M Y, H:i'),
                ]),
            ],
            'can' => [
                'comment' => $user->can('comment', $ticket),
                'take' => $user->can('take', $ticket),
                'updateStatus' => $user->can('updateStatus', $ticket),
                'assign' => $user->can('assign', $ticket),
            ],
            'statuses' => Ticket::STATUSES,
            'petugasList' => $user->hasRole('admin')
                ? User::where('role', 'petugas')->orderBy('nama')->get(['id', 'nama']) : [],
        ]);
    }

    public function take(Request $request, Ticket $ticket)
    {
        $this->authorize('take', $ticket);

        // Update bersyarat agar dua petugas tidak bisa mengambil tiket yang sama bersamaan.
        $taken = Ticket::whereKey($ticket->id)->whereNull('petugas_id')
            ->update(['petugas_id' => $request->user()->id, 'updated_at' => now()]);

        if (! $taken) {
            return back()->withErrors(['ticket' => 'Tiket sudah diambil petugas lain.']);
        }

        ActivityLog::catat('tiket_diambil', "Tiket {$ticket->nomor_tiket} diambil oleh petugas");

        return back()->with('status', 'Tiket berhasil diambil.');
    }

    public function assign(Request $request, Ticket $ticket)
    {
        $this->authorize('assign', $ticket);

        $data = $request->validate([
            'petugas_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', 'petugas')],
        ]);

        $ticket->forceFill(['petugas_id' => $data['petugas_id']])->save();
        $nama = $ticket->petugas()->value('nama');
        ActivityLog::catat('penugasan', "Tiket {$ticket->nomor_tiket} ditugaskan ke {$nama}");

        return back()->with('status', "Tiket ditugaskan ke {$nama}.");
    }

    public function updateStatus(Request $request, Ticket $ticket)
    {
        $this->authorize('updateStatus', $ticket);

        $data = $request->validate([
            'status' => ['required', Rule::in(Ticket::STATUSES), Rule::notIn([$ticket->status])],
        ]);

        $lama = $ticket->status;
        $ticket->forceFill(['status' => $data['status']])->save();
        ActivityLog::catat('status_diubah', "Tiket {$ticket->nomor_tiket}: {$lama} menjadi {$data['status']}");

        return back()->with('status', 'Status tiket diperbarui.');
    }

    /** Bentuk data tiket yang dikirim ke React: hanya kolom yang perlu ditampilkan. */
    private function present(Ticket $t): array
    {
        return [
            'nomor_tiket' => $t->nomor_tiket,
            'judul' => $t->judul,
            'status' => $t->status,
            'kategori' => $t->category->nama,
            'pemohon_nama' => $t->pemohon->nama,
            'petugas_nama' => $t->petugas?->nama,
            'dibuat' => $t->created_at->translatedFormat('d M Y, H:i'),
        ];
    }

    public function comment(Request $request, Ticket $ticket)
    {
        $this->authorize('comment', $ticket);

        $data = $request->validate(['isi' => ['required', 'string', 'max:2000']]);
        $ticket->comments()->create($data + ['user_id' => $request->user()->id]);
        ActivityLog::catat('komentar_dibuat', "Komentar ditambahkan pada tiket {$ticket->nomor_tiket}");

        return back()->with('status', 'Balasan terkirim.');
    }
}
