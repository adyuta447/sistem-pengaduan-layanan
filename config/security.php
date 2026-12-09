<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Batas Percobaan Login & MFA
    |--------------------------------------------------------------------------
    */
    'login_max_attempts_ip_email' => (int) env('SECURITY_LOGIN_MAX_ATTEMPTS', 5),
    'login_lockout_seconds' => (int) env('SECURITY_LOGIN_LOCKOUT_SECONDS', 60),
    'login_account_max_attempts' => (int) env('SECURITY_LOGIN_ACCOUNT_MAX_ATTEMPTS', 10),
    'login_account_lockout_seconds' => (int) env('SECURITY_LOGIN_ACCOUNT_LOCKOUT_SECONDS', 900),

    'mfa_max_attempts' => (int) env('SECURITY_MFA_MAX_ATTEMPTS', 5),
    'mfa_lockout_seconds' => (int) env('SECURITY_MFA_LOCKOUT_SECONDS', 60),
    'mfa_challenge_ttl_seconds' => (int) env('SECURITY_MFA_CHALLENGE_TTL', 300),
    'mfa_issuer' => env('SECURITY_MFA_ISSUER', env('APP_NAME', 'Layanan TI Kampus')),

    /*
    |--------------------------------------------------------------------------
    | Batas Waktu Diam Sesi (Menit)
    |--------------------------------------------------------------------------
    */
    'idle_timeout_minutes' => (int) env('SECURITY_IDLE_TIMEOUT_MINUTES', 60),

    /*
    |--------------------------------------------------------------------------
    | Integrasi Notifikasi Aktivitas Mencurigakan (Webhook Opsional)
    |--------------------------------------------------------------------------
    */
    'alert_webhook_url' => env('SECURITY_ALERT_WEBHOOK_URL'),
    'alert_webhook_timeout' => (int) env('SECURITY_ALERT_WEBHOOK_TIMEOUT', 3),
    'alert_dedup_minutes' => (int) env('SECURITY_ALERT_DEDUP_MINUTES', 10),
];
