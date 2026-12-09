<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SecurityTest extends TestCase
{
    use RefreshDatabase;

    private User $pemohon;
    private User $pemohonLain;
    private User $petugas;
    private User $petugasLain;
    private User $admin;
    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->pemohon = User::factory()->create();
        $this->pemohonLain = User::factory()->create();
        $this->petugas = User::factory()->role('petugas')->create();
        $this->petugasLain = User::factory()->role('petugas')->create();
        $this->admin = User::factory()->role('admin')->create();
        $this->category = Category::create(['nama' => 'Internet dan Wi-Fi']);
    }

    private function ticketFor(User $pemohon, ?User $petugas = null): Ticket
    {
        $t = Ticket::create(['pemohon_id' => $pemohon->id, 'category_id' => $this->category->id, 'judul' => 'Wi-Fi mati', 'deskripsi' => 'Tidak bisa konek sejak pagi']);
        $t->forceFill(['petugas_id' => $petugas?->id])->save();

        return $t;
    }

    public function test_pages_render(): void
    {
        $this->get('/')->assertOk()->assertHeader('Content-Security-Policy')
            ->assertInertia(fn (Assert $p) => $p->component('Home')->has('categories', 1));
        $this->get('/login')->assertInertia(fn (Assert $p) => $p->component('Auth/Login'));
        $this->get('/alamat-yang-tidak-ada')->assertNotFound()->assertInertia(fn (Assert $p) => $p->component('Error')->where('status', 404));
        $ticket = $this->ticketFor($this->pemohon, $this->petugas);
        $this->actingAs($this->pemohon)->get('/tiket')->assertInertia(fn (Assert $p) => $p
            ->component('Tickets/Index')->where('tickets.data.0.nomor_tiket', $ticket->nomor_tiket)->where('canCreate', true));
        $this->actingAs($this->pemohon)->get('/tiket/baru')->assertInertia(fn (Assert $p) => $p->component('Tickets/Create'));
        $this->actingAs($this->petugas)->get(route('tickets.show', $ticket))->assertInertia(fn (Assert $p) => $p
            ->component('Tickets/Show')->where('can.updateStatus', true)->where('can.assign', false));
        $this->actingAs($this->admin)->get(route('tickets.show', $ticket))->assertInertia(fn (Assert $p) => $p
            ->where('can.assign', true)->where('can.comment', false)->has('petugasList', 2));
        foreach (['admin.users.index' => 'Admin/Users/Index', 'admin.users.create' => 'Admin/Users/Form',
            'admin.categories.index' => 'Admin/Categories/Index', 'admin.logs.index' => 'Admin/Logs/Index'] as $r => $c) {
            $this->actingAs($this->admin)->get(route($r))->assertInertia(fn (Assert $p) => $p->component($c));
        }
        // Data sensitif tidak pernah ikut terkirim ke browser.
        $this->actingAs($this->admin)->get(route('admin.users.index'))->assertDontSee('password')->assertDontSee('remember_token');
    }

    public function test_password_is_hashed_and_login_is_logged(): void
    {
        $user = User::factory()->create(['email' => 'a@kampus.test', 'password' => 'Rahasia123']);
        $this->assertNotSame('Rahasia123', $user->getRawOriginal('password'));
        $this->assertTrue(Hash::check('Rahasia123', $user->getRawOriginal('password')));

        $this->post('/login', ['email' => 'a@kampus.test', 'password' => 'salah'])->assertSessionHasErrors('email');
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'login_gagal', 'user_id' => $user->id]);

        $this->post('/login', ['email' => 'a@kampus.test', 'password' => 'Rahasia123'])->assertRedirect(route('tickets.index'));
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'login', 'user_id' => $user->id]);
    }

    public function test_login_attempts_are_limited(): void
    {
        User::factory()->create(['email' => 'b@kampus.test', 'password' => 'Rahasia123']);
        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', ['email' => 'b@kampus.test', 'password' => 'salah']);
        }
        // Password benar pun ditolak selama masa blokir.
        $this->post('/login', ['email' => 'b@kampus.test', 'password' => 'Rahasia123'])->assertSessionHasErrors('email');
        $this->assertGuest();
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'login_diblokir']);
    }

    public function test_pemohon_cannot_open_admin_or_other_tickets(): void
    {
        $this->get('/tiket')->assertRedirect('/login');
        $milikLain = $this->ticketFor($this->pemohonLain);
        $this->actingAs($this->pemohon)->get(route('admin.users.index'))->assertForbidden()
            ->assertInertia(fn (Assert $p) => $p->component('Error')->where('status', 403));
        $this->actingAs($this->pemohon)->get(route('admin.logs.index'))->assertForbidden();
        $this->actingAs($this->pemohon)->get(route('tickets.show', $milikLain))->assertForbidden();
        $this->actingAs($this->pemohon)->post(route('tickets.comment', $milikLain), ['isi' => 'x'])->assertForbidden();
        $this->actingAs($this->pemohon)->get('/tiket')->assertDontSee($milikLain->nomor_tiket);
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'akses_ditolak', 'user_id' => $this->pemohon->id, 'keterangan' => 'GET admin/pengguna']);
    }

    public function test_role_matrix_for_ticket_actions(): void
    {
        $t = $this->ticketFor($this->pemohon, $this->petugas);

        // Hanya pemohon yang boleh membuat tiket.
        $this->actingAs($this->petugas)->get('/tiket/baru')->assertForbidden();
        $this->actingAs($this->admin)->post('/tiket', [])->assertForbidden();
        // Status hanya oleh petugas yang ditugaskan.
        $this->actingAs($this->petugasLain)->patch(route('tickets.status', $t), ['status' => 'selesai'])->assertForbidden();
        $this->actingAs($this->admin)->patch(route('tickets.status', $t), ['status' => 'selesai'])->assertForbidden();
        $this->actingAs($this->pemohon)->patch(route('tickets.status', $t), ['status' => 'selesai'])->assertForbidden();
        // Penugasan hanya oleh admin.
        $this->actingAs($this->petugas)->patch(route('tickets.assign', $t), ['petugas_id' => $this->petugas->id])->assertForbidden();
        // Admin tidak membalas komentar; petugas lain tidak boleh melihat tiket yang sudah ditugaskan.
        $this->actingAs($this->admin)->post(route('tickets.comment', $t), ['isi' => 'x'])->assertForbidden();
        $this->actingAs($this->petugasLain)->get(route('tickets.show', $t))->assertForbidden();

        $this->actingAs($this->petugas)->patch(route('tickets.status', $t), ['status' => 'diproses'])->assertRedirect();
        $this->assertSame('diproses', $t->fresh()->status);
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'status_diubah']);
        $this->actingAs($this->petugas)->patch(route('tickets.status', $t), ['status' => 'ditutup'])->assertSessionHasErrors('status');
    }

    public function test_take_and_assign_flow(): void
    {
        $t = $this->ticketFor($this->pemohon);
        $this->actingAs($this->petugas)->get(route('tickets.show', $t))->assertInertia(fn (Assert $p) => $p->where('can.take', true));
        $this->actingAs($this->petugas)->post(route('tickets.take', $t))->assertRedirect();
        $this->assertSame($this->petugas->id, $t->fresh()->petugas_id);
        // Tiket yang sudah diambil tidak bisa diambil petugas lain.
        $this->actingAs($this->petugasLain)->post(route('tickets.take', $t))->assertForbidden();

        $this->actingAs($this->admin)->patch(route('tickets.assign', $t), ['petugas_id' => $this->pemohon->id])->assertSessionHasErrors('petugas_id');
        $this->actingAs($this->admin)->patch(route('tickets.assign', $t), ['petugas_id' => $this->petugasLain->id])->assertRedirect();
        $this->assertSame($this->petugasLain->id, $t->fresh()->petugas_id);
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'tiket_diambil']);
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'penugasan']);
    }

    public function test_ticket_number_unique_and_daily_limit(): void
    {
        $this->actingAs($this->pemohon);
        for ($i = 0; $i < Ticket::DAILY_LIMIT; $i++) {
            $this->post('/tiket', ['category_id' => $this->category->id, 'judul' => "Masalah ke $i", 'deskripsi' => 'Penjelasan masalah yang cukup panjang'])->assertRedirect();
        }
        $this->assertSame(Ticket::DAILY_LIMIT, Ticket::distinct()->count('nomor_tiket'));
        $this->assertSame('baru', Ticket::first()->status);

        $this->post('/tiket', ['category_id' => $this->category->id, 'judul' => 'Satu lagi', 'deskripsi' => 'Penjelasan masalah yang cukup panjang'])->assertSessionHasErrors('judul');
        $this->assertSame(Ticket::DAILY_LIMIT, Ticket::count());
    }

    public function test_xss_and_sql_payloads_are_handled_safely(): void
    {
        $this->actingAs($this->pemohon)->post('/tiket', [
            'category_id' => $this->category->id,
            'judul' => "<script>alert(1)</script>",
            'deskripsi' => "' OR 1=1; DROP TABLE users; --",
        ]);
        $t = Ticket::firstOrFail();
        // Payload tersimpan apa adanya sebagai teks, dan tidak pernah muncul sebagai tag HTML mentah di respons.
        $this->assertSame('<script>alert(1)</script>', $t->judul);
        $this->actingAs($this->pemohon)->get(route('tickets.show', $t))
            ->assertDontSee('<script>alert(1)</script>', false);
        $this->assertDatabaseCount('users', 5);
        $this->actingAs($this->pemohon)->get("/tiket?q=' OR '1'='1")->assertInertia(fn (Assert $p) => $p->has('tickets.data', 0));
        $this->actingAs($this->pemohon)->get('/tiket?status=hapus')->assertSessionHasErrors('status');
    }

    public function test_admin_manages_users_and_categories(): void
    {
        $this->actingAs($this->admin)->post(route('admin.users.store'), [
            'nama' => 'Dosen Baru', 'nim_nip' => '1980123', 'email' => 'dosen.baru@kampus.test', 'role' => 'pemohon', 'password' => 'lemah',
        ])->assertSessionHasErrors('password');
        $this->actingAs($this->admin)->post(route('admin.users.store'), [
            'nama' => 'Dosen Baru', 'nim_nip' => '1980123', 'email' => 'dosen.baru@kampus.test', 'role' => 'pemohon', 'password' => 'Kuat12345',
        ])->assertRedirect(route('admin.users.index'));
        $this->assertDatabaseHas('users', ['email' => 'dosen.baru@kampus.test']);

        $this->actingAs($this->admin)->delete(route('admin.users.destroy', $this->admin))->assertSessionHasErrors('user');
        $this->ticketFor($this->pemohon);
        $this->actingAs($this->admin)->delete(route('admin.users.destroy', $this->pemohon))->assertSessionHasErrors('user');
        $this->actingAs($this->admin)->delete(route('admin.categories.destroy', $this->category))->assertSessionHasErrors('category');

        $this->actingAs($this->admin)->post(route('admin.categories.store'), ['nama' => 'Email Kampus'])->assertRedirect();
        $this->assertDatabaseHas('categories', ['nama' => 'Email Kampus']);
        $this->assertTrue(ActivityLog::where('aksi', 'kategori_dibuat')->exists());
    }
}
