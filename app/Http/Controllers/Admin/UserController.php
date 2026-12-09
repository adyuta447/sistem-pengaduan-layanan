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
        $q = $request->validate(['q' => ['nullable', 'string', 'max:100']])['q'] ?? null;

        $users = User::when($q, fn ($query) => $query->where(fn ($w) => $w
            ->where('nama', 'like', "%{$q}%")->orWhere('email', 'like', "%{$q}%")->orWhere('nim_nip', 'like', "%{$q}%")))
            ->orderBy('role')->orderBy('nama')
            ->paginate(15)->withQueryString()
            ->through(fn (User $u) => [...$u->only('id', 'nama', 'nim_nip', 'email', 'role'), 'self' => $u->is($request->user())]);

        return Inertia::render('Admin/Users/Index', ['users' => $users, 'q' => $q ?? '']);
    }

    public function create()
    {
        return Inertia::render('Admin/Users/Form', ['user' => null, 'roles' => User::ROLES]);
    }

    public function store(Request $request)
    {
        $user = User::create($this->validated($request));
        ActivityLog::catat('pengguna_dibuat', "Pengguna {$user->email} ({$user->role}) dibuat");

        return redirect()->route('admin.users.index')->with('status', 'Pengguna ditambahkan.');
    }

    public function edit(User $user)
    {
        return Inertia::render('Admin/Users/Form', ['user' => $user->only('id', 'nama', 'nim_nip', 'email', 'role'), 'roles' => User::ROLES]);
    }

    public function update(Request $request, User $user)
    {
        $data = $this->validated($request, $user);
        if (empty($data['password'])) {
            unset($data['password']);
        }
        if ($user->is($request->user()) && $data['role'] !== 'admin') {
            return back()->withErrors(['role' => 'Anda tidak dapat menurunkan peran akun sendiri.']);
        }

        $user->update($data);
        ActivityLog::catat('pengguna_diubah', "Pengguna {$user->email} diubah (peran: {$user->role})");

        return redirect()->route('admin.users.index')->with('status', 'Data pengguna disimpan.');
    }

    public function destroy(Request $request, User $user)
    {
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

    private function validated(Request $request, ?User $user = null): array
    {
        return $request->validate([
            'nama' => ['required', 'string', 'max:100'],
            'nim_nip' => ['required', 'alpha_num', 'max:30', Rule::unique('users')->ignore($user)],
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user)],
            'role' => ['required', Rule::in(User::ROLES)],
            'password' => [$user ? 'nullable' : 'required', 'string', Password::min(8)->letters()->numbers()],
        ]);
    }
}
