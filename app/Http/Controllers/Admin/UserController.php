<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('viewAny', User::class);
        $q = $request->validate(['q' => ['nullable', 'string', 'max:100']])['q'] ?? null;
        $escaped = $q ? addcslashes($q, '%_\\') : null;

        $users = User::when($escaped, fn ($query) => $query->where(fn ($w) => $w
            ->where('nama', 'like', "%{$escaped}%")->orWhere('email', 'like', "%{$escaped}%")->orWhere('nim_nip', 'like', "%{$escaped}%")))
            ->orderBy('role')->orderBy('nama')
            ->paginate(15)->withQueryString()
            ->through(fn (User $u) => [
                ...$u->only('id', 'nama', 'nim_nip', 'email', 'role', 'is_active'),
                'mfa_enabled' => $u->hasMfaEnabled(),
                'self' => $u->is($request->user()),
            ]);

        return Inertia::render('Admin/Users/Index', ['users' => $users, 'q' => $q ?? '']);
    }

    public function create()
    {
        $this->authorize('create', User::class);

        return Inertia::render('Admin/Users/Form', ['user' => null, 'roles' => User::ROLES]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', User::class);
        $data = $this->validated($request);
        $data['is_active'] = $data['is_active'] ?? true;

        $user = User::create($data);
        ActivityLog::catat('pengguna_dibuat', "Pengguna {$user->email} ({$user->role}) dibuat");

        return redirect()->route('admin.users.index')->with('status', 'Pengguna ditambahkan.');
    }

    public function edit(User $user)
    {
        $this->authorize('update', $user);

        return Inertia::render('Admin/Users/Form', [
            'user' => [
                ...$user->only('id', 'nama', 'nim_nip', 'email', 'role', 'is_active'),
                'mfa_enabled' => $user->hasMfaEnabled(),
            ],
            'roles' => User::ROLES,
        ]);
    }

    public function update(Request $request, User $user)
    {
        $this->authorize('update', $user);
        $data = $this->validated($request, $user);
        $data['is_active'] = $data['is_active'] ?? $user->is_active;

        if (empty($data['password'])) {
            unset($data['password']);
        }
        if ($user->is($request->user()) && $data['role'] !== 'admin') {
            return back()->withErrors(['role' => 'Anda tidak dapat menurunkan peran akun sendiri.']);
        }
        if ($user->is($request->user()) && ! $data['is_active']) {
            return back()->withErrors(['is_active' => 'Anda tidak dapat menonaktifkan akun sendiri.']);
        }

        $user->update($data);
        ActivityLog::catat('pengguna_diubah', "Pengguna {$user->email} diubah (peran: {$user->role}, aktif: ".($user->is_active ? 'ya' : 'tidak').')');

        return redirect()->route('admin.users.index')->with('status', 'Data pengguna disimpan.');
    }

    public function destroy(Request $request, User $user)
    {
        $this->authorize('delete', $user);
        if ($user->is($request->user())) {
            return back()->withErrors(['user' => 'Anda tidak dapat menghapus akun sendiri.']);
        }
        if ($user->tickets()->exists() || $user->handledTickets()->exists() || $user->comments()->exists()) {
            return back()->withErrors(['user' => 'Pengguna masih memiliki tiket atau komentar, jadi tidak bisa dihapus.']);
        }

        $user->delete();
        ActivityLog::catat('pengguna_dihapus', "Pengguna {$user->email} dihapus");

        return back()->with('status', 'Pengguna dihapus.');
    }

    public function resetMfa(Request $request, User $user)
    {
        $this->authorize('resetMfa', $user);

        if (! $user->hasMfaEnabled()) {
            return back()->withErrors(['user' => 'Pengguna belum mengaktifkan MFA.']);
        }

        $user->forceFill([
            'mfa_secret' => null,
            'mfa_enabled_at' => null,
            'mfa_recovery_codes' => null,
            'mfa_last_used_step' => null,
        ])->save();

        ActivityLog::catat('mfa_direset_admin', "Admin mereset MFA untuk {$user->email}");

        return back()->with('status', "MFA untuk {$user->nama} berhasil direset.");
    }

    private function validated(Request $request, ?User $user = null): array
    {
        return $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'nim_nip' => ['required', 'alpha_num', 'max:30', Rule::unique('users')->ignore($user)],
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user)],
            'role' => ['required', Rule::in(User::ROLES)],
            'is_active' => ['nullable', 'boolean'],
            'password' => [$user ? 'nullable' : 'required', 'string', Password::min(8)->letters()->numbers()],
        ]);
    }
}
