<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Implementasi RFC 6238 TOTP dan kode pemulihan untuk Multi-Factor Authentication (MFA).
 */
class TotpService
{
    private const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    private const PERIOD = 30;
    private const DIGITS = 6;

    public function generateSecret(int $length = 32): string
    {
        $secret = '';
        for ($i = 0; $i < $length; $i++) {
            $secret .= self::BASE32_ALPHABET[random_int(0, 31)];
        }

        return $secret;
    }

    public function getProvisioningUri(User $user, string $secret): string
    {
        $issuer = (string) config('security.mfa_issuer', 'Layanan TI Kampus');
        $label = rawurlencode($issuer.':'.$user->email);

        return sprintf(
            'otpauth://totp/%s?secret=%s&issuer=%s&algorithm=SHA1&digits=%d&period=%d',
            $label,
            $secret,
            rawurlencode($issuer),
            self::DIGITS,
            self::PERIOD
        );
    }

    /**
     * Memverifikasi kode TOTP 6 digit dengan toleransi +-1 jendela waktu (30 detik)
     * serta mencegah replay attack dengan menolak step yang sama atau lebih lama.
     */
    public function verifyCode(string $secret, string $code, ?int $lastUsedStep = null, ?int $timestamp = null): ?int
    {
        $normalized = preg_replace('/\s+/', '', $code) ?? '';
        if (! preg_match('/^\d{6}$/', $normalized)) {
            return null;
        }

        $currentStep = (int) floor(($timestamp ?? time()) / self::PERIOD);

        for ($offset = -1; $offset <= 1; $offset++) {
            $step = $currentStep + $offset;
            if ($lastUsedStep !== null && $step <= $lastUsedStep) {
                continue;
            }

            if (hash_equals($this->codeAtStep($secret, $step), $normalized)) {
                return $step;
            }
        }

        return null;
    }

    public function codeAtStep(string $secret, int $step): string
    {
        $binaryKey = $this->base32Decode($secret);
        $counter = pack('N*', 0, $step);
        $hash = hash_hmac('sha1', $counter, $binaryKey, true);
        $offset = ord(substr($hash, -1)) & 0x0F;
        $value = (
            ((ord($hash[$offset]) & 0x7F) << 24) |
            ((ord($hash[$offset + 1]) & 0xFF) << 16) |
            ((ord($hash[$offset + 2]) & 0xFF) << 8) |
            (ord($hash[$offset + 3]) & 0xFF)
        );

        return str_pad((string) ($value % (10 ** self::DIGITS)), self::DIGITS, '0', STR_PAD_LEFT);
    }

    /** @return list<string> */
    public function generateRecoveryCodes(int $count = 8): array
    {
        $codes = [];
        for ($i = 0; $i < $count; $i++) {
            $part1 = Str::upper(Str::random(4));
            $part2 = Str::upper(Str::random(4));
            $codes[] = "{$part1}-{$part2}";
        }

        return $codes;
    }

    /** @param list<string> $plainCodes @return list<string> */
    public function hashRecoveryCodes(array $plainCodes): array
    {
        return array_map(fn (string $code) => Hash::make($this->normalizeRecovery($code)), $plainCodes);
    }

    /**
     * Memeriksa kode pemulihan satu kali pakai; mengembalikan sisa hash bila cocok, atau null bila gagal.
     *
     * @param list<string> $hashedCodes
     * @return list<string>|null
     */
    public function consumeRecoveryCode(array $hashedCodes, string $input): ?array
    {
        $normalized = $this->normalizeRecovery($input);
        if (strlen($normalized) < 8) {
            return null;
        }

        foreach ($hashedCodes as $index => $hashed) {
            if (Hash::check($normalized, $hashed)) {
                unset($hashedCodes[$index]);

                return array_values($hashedCodes);
            }
        }

        return null;
    }

    private function normalizeRecovery(string $code): string
    {
        return strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $code) ?? '');
    }

    private function base32Decode(string $secret): string
    {
        $secret = strtoupper(preg_replace('/[^A-Z2-7]/', '', $secret) ?? '');
        $bits = '';
        $output = '';

        for ($i = 0, $len = strlen($secret); $i < $len; $i++) {
            $pos = strpos(self::BASE32_ALPHABET, $secret[$i]);
            if ($pos === false) {
                continue;
            }
            $bits .= str_pad(decbin($pos), 5, '0', STR_PAD_LEFT);
        }

        foreach (str_split($bits, 8) as $byte) {
            if (strlen($byte) === 8) {
                $output .= chr((int) bindec($byte));
            }
        }

        return $output;
    }
}
