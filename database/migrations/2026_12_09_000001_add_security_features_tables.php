<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_active')->default(true)->after('role');
            $table->text('mfa_secret')->nullable()->after('is_active');
            $table->timestamp('mfa_enabled_at')->nullable()->after('mfa_secret');
            $table->text('mfa_recovery_codes')->nullable()->after('mfa_enabled_at');
            $table->unsignedBigInteger('mfa_last_used_step')->nullable()->after('mfa_recovery_codes');
            $table->timestamp('password_changed_at')->nullable()->after('mfa_last_used_step');
            $table->timestamp('last_login_at')->nullable()->after('password_changed_at');
            $table->string('last_login_ip', 45)->nullable()->after('last_login_at');
        });

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->string('previous_hash', 64)->nullable()->after('ip_address');
            $table->string('entry_hash', 64)->nullable()->after('previous_hash');
        });

        Schema::create('security_alerts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('kode', 50)->index();
            $table->enum('tingkat', ['rendah', 'sedang', 'tinggi', 'kritis'])->default('sedang')->index();
            $table->string('judul', 150);
            $table->string('deskripsi', 500);
            $table->string('ip_address', 45)->nullable();
            $table->string('path', 255)->nullable();
            $table->enum('status', ['baru', 'ditinjau', 'selesai'])->default('baru')->index();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('security_alerts');

        Schema::table('activity_logs', function (Blueprint $table) {
            $table->dropColumn(['previous_hash', 'entry_hash']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'is_active',
                'mfa_secret',
                'mfa_enabled_at',
                'mfa_recovery_codes',
                'mfa_last_used_step',
                'password_changed_at',
                'last_login_at',
                'last_login_ip',
            ]);
        });
    }
};
