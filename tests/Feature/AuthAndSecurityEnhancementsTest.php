<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\SecurityAlert;
use App\Models\Ticket;
use App\Models\User;
use App\Services\TotpService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AuthAndSecurityEnhancementsTest extends TestCase
{
    use RefreshDatabase;

    private User $pemohon;
    private User $petugas;
    private User $admin;
    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->pemohon = User::factory()->create(['password' => 'Rahasia123']);
        $this->petugas = User::factory()->role('petugas')->create(['password' => 'Rahasia123']);
        $this->admin = User::factory()->role('admin')->create(['password' => 'Rahasia123']);
        $this->category = Category::create(['nama' => 'Akun dan Password']);
    }

    public function test_mfa_setup_challenge_anti_replay_and_recovery_code_flow(): void
    {
        $totp = app(TotpService::class);

        // 1. User memulai setup MFA di halaman Keamanan Akun.
        $this->actingAs($this->pemohon)
            ->post(route('account.security.mfa.start'))
            ->assertRedirect();

        $secret = session('mfa_setup_secret');
        $this->assertIsString($secret);
        $this->assertSame(32, strlen($secret));

        $step = (int) floor(time() / 30);
        $code = $totp->codeAtStep($secret, $step);

        // 2. Konfirmasi setup memerlukan password saat ini dan kode TOTP valid.
        $this->actingAs($this->pemohon)
            ->post(route('account.security.mfa.confirm'), [
                'current_password' => 'Rahasia123',
                'code' => $code,
            ])
            ->assertRedirect()
            ->assertSessionHas('fresh_recovery_codes');

        $freshCodes = session('fresh_recovery_codes');
        $this->assertCount(8, $freshCodes);

        $this->pemohon->refresh();
        $this->assertTrue($this->pemohon->hasMfaEnabled());
        // Secret tersimpan terenkripsi di kolom mentah database, bukan plaintext.
        $this->assertNotSame($secret, $this->pemohon->getRawOriginal('mfa_secret'));
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'mfa_diaktifkan', 'user_id' => $this->pemohon->id]);

        // 3. Logout lalu login kembali harus berhenti di tantangan MFA terlebih dahulu.
        $this->post('/logout')->assertRedirect('/');

        $this->post('/login', [
            'email' => $this->pemohon->email,
            'password' => 'Rahasia123',
        ])->assertRedirect(route('mfa.challenge'));

        $this->assertGuest();

        // 4. Kode salah ditolak dan tercatat.
        $this->post(route('mfa.verify'), ['code' => '000000'])->assertSessionHasErrors('code');
        $this->assertGuest();
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'mfa_gagal', 'user_id' => $this->pemohon->id]);

        // 5. Kode yang sudah dipakai pada step setup (anti-replay) ditolak; step berikutnya diterima.
        $nextCode = $totp->codeAtStep($secret, $step + 1);
        $this->post(route('mfa.verify'), ['code' => $nextCode])->assertRedirect(route('tickets.index'));
        $this->assertAuthenticatedAs($this->pemohon);
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'login_mfa', 'user_id' => $this->pemohon->id]);

        // 6. Replay kode TOTP yang sama pada login kedua ditolak.
        $this->post('/logout');
        $this->post('/login', ['email' => $this->pemohon->email, 'password' => 'Rahasia123']);
        $this->post(route('mfa.verify'), ['code' => $nextCode])->assertSessionHasErrors('code');
        $this->assertGuest();

        // 7. Login dengan kode pemulihan berhasil sekali, lalu kode yang sama tidak dapat dipakai ulang.
        $recovery = $freshCodes[0];
        $this->post(route('mfa.verify'), ['code' => $recovery])->assertRedirect(route('tickets.index'));
        $this->assertAuthenticatedAs($this->pemohon);
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'mfa_recovery_digunakan', 'user_id' => $this->pemohon->id]);
        $this->assertCount(7, $this->pemohon->fresh()->mfa_recovery_codes);

        $this->post('/logout');
        $this->post('/login', ['email' => $this->pemohon->email, 'password' => 'Rahasia123']);
        $this->post(route('mfa.verify'), ['code' => $recovery])->assertSessionHasErrors('code');
        $this->assertGuest();
    }

    public function test_admin_can_reset_user_mfa_and_non_admin_is_forbidden(): void
    {
        $totp = app(TotpService::class);
        $secret = $totp->generateSecret();
        $this->pemohon->forceFill([
            'mfa_secret' => $secret,
            'mfa_enabled_at' => now(),
            'mfa_recovery_codes' => $totp->hashRecoveryCodes($totp->generateRecoveryCodes()),
        ])->save();

        $this->actingAs($this->petugas)
            ->post(route('admin.users.reset-mfa', $this->pemohon))
            ->assertForbidden();

        $this->actingAs($this->admin)
            ->post(route('admin.users.reset-mfa', $this->pemohon))
            ->assertRedirect();

        $this->assertFalse($this->pemohon->fresh()->hasMfaEnabled());
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'mfa_direset_admin']);
    }

    public function test_password_change_inactive_account_and_idle_timeout(): void
    {
        // Ubah password mandiri.
        $this->actingAs($this->pemohon)
            ->patch(route('account.security.password'), [
                'current_password' => 'Rahasia123',
                'password' => 'BaruAman456',
                'password_confirmation' => 'BaruAman456',
            ])
            ->assertRedirect();

        $this->assertTrue(Hash::check('BaruAman456', $this->pemohon->fresh()->password));
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'password_diubah', 'user_id' => $this->pemohon->id]);

        // Idle timeout mengakhiri sesi yang diam melebihi batas.
        $this->actingAs($this->pemohon)->get('/tiket')->assertOk();
        Carbon::setTestNow(now()->addMinutes(config('security.idle_timeout_minutes') + 5));
        $this->get('/tiket')->assertRedirect('/login');
        $this->assertGuest();
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'sesi_kedaluwarsa', 'user_id' => $this->pemohon->id]);
        Carbon::setTestNow();

        // Akun nonaktif ditolak saat login dan sesi aktif langsung dikeluarkan.
        $this->pemohon->forceFill(['is_active' => false])->save();
        $this->post('/login', ['email' => $this->pemohon->email, 'password' => 'BaruAman456'])
            ->assertSessionHasErrors('email');
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'login_akun_nonaktif', 'user_id' => $this->pemohon->id]);

        $this->actingAs($this->pemohon)->get('/tiket')->assertRedirect('/login');
        $this->assertGuest();
        $this->assertDatabaseHas('activity_logs', ['aksi' => 'akun_nonaktif_akses', 'user_id' => $this->pemohon->id]);
    }

    public function test_authenticated_responses_have_strict_security_and_nocache_headers(): void
    {
        $response = $this->actingAs($this->pemohon)->get('/tiket');

        $response->assertOk()
            ->assertHeader('Content-Security-Policy')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Cross-Origin-Opener-Policy', 'same-origin')
            ->assertHeader('Cross-Origin-Resource-Policy', 'same-origin');

        $this->assertStringContainsString('no-store', (string) $response->headers->get('Cache-Control'));
    }

    public function test_threat_detection_suspicious_alerts_and_admin_security_dashboard(): void
    {
        // Payload berbahaya memicu deteksi ancaman dan peringatan keamanan.
        $this->actingAs($this->pemohon)->post('/tiket', [
            'category_id' => $this->category->id,
            'judul' => '<script>alert(1)</script>',
            'deskripsi' => "' OR 1=1; DROP TABLE users; --",
        ])->assertRedirect();

        $this->assertDatabaseHas('activity_logs', ['aksi' => 'ancaman_terdeteksi']);
        $this->assertDatabaseHas('security_alerts', [
            'kode' => 'payload_mencurigakan',
            'status' => 'baru',
        ]);

        // Brute-force login juga memicu peringatan keamanan (logout dulu dari sesi pemohon).
        $this->post('/logout');
        for ($i = 0; $i <= 5; $i++) {
            $this->post('/login', ['email' => $this->petugas->email, 'password' => 'Salah999']);
        }
        $this->assertDatabaseHas('security_alerts', ['kode' => 'brute_force_login']);

        // Akses berulang ke rute terlarang (403) memicu alert probing RBAC.
        for ($i = 0; $i < 3; $i++) {
            $this->actingAs($this->pemohon)->get(route('admin.security.index'))->assertForbidden();
        }
        $this->assertDatabaseHas('security_alerts', ['kode' => 'akses_ditolak_berulang']);

        // Pemohon dan petugas tidak dapat mengakses dashboard monitoring keamanan.
        $this->actingAs($this->petugas)->get(route('admin.security.index'))->assertForbidden();
        $this->actingAs($this->pemohon)->get('/tiket')
            ->assertInertia(fn (Assert $p) => $p->where('securityAlerts', null));

        // Admin dapat melihat notifikasi banner, metrik, dan meninjau peringatan.
        $alert = SecurityAlert::firstOrFail();
        $this->actingAs($this->admin)->get(route('admin.security.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p
                ->component('Admin/Security/Index')
                ->where('logIntegrity.valid', true)
                ->where('securityAlerts.unreadCount', SecurityAlert::where('status', 'baru')->count())
                ->has('defenses'));

        $this->actingAs($this->admin)
            ->patch(route('admin.security.alerts.update', $alert), ['status' => 'selesai'])
            ->assertRedirect();

        $this->assertSame('selesai', $alert->fresh()->status);
        $this->assertSame($this->admin->id, $alert->fresh()->reviewed_by);
    }

    public function test_tamper_evident_activity_log_chain_detects_modification(): void
    {
        $log1 = ActivityLog::catat('login', 'Login pertama', $this->pemohon->id);
        $log2 = ActivityLog::catat('logout', 'Logout pertama', $this->pemohon->id);

        $before = ActivityLog::verifyIntegrityChain();
        $this->assertTrue($before['valid']);
        $this->assertSame(2, $before['checked']);

        // Simulasikan perubahan langsung ke database di luar aplikasi.
        DB::table('activity_logs')->where('id', $log1->id)->update(['keterangan' => 'Keterangan dipalsukan']);

        $after = ActivityLog::verifyIntegrityChain();
        $this->assertFalse($after['valid']);
        $this->assertSame($log1->id, $after['broken_id']);
        $this->assertNotNull($log2->entry_hash);

        $this->actingAs($this->admin)
            ->post(route('admin.security.verify-logs'))
            ->assertSessionHasErrors('integrity');
    }

    public function test_search_escapes_sql_like_wildcards(): void
    {
        Ticket::create([
            'pemohon_id' => $this->pemohon->id,
            'category_id' => $this->category->id,
            'judul' => 'Printer Lab 1 rusak',
            'deskripsi' => 'Tidak mau mencetak dokumen sejak pagi.',
        ]);

        $this->actingAs($this->pemohon)
            ->get('/tiket?q=%')
            ->assertInertia(fn (Assert $p) => $p->has('tickets.data', 0));
    }
}
