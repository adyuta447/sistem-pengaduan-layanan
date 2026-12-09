<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Http\Request;

/**
 * Detektor pola serangan lapisan aplikasi (SQLi, XSS, Path Traversal) pada input pengguna.
 * Mencatat ancaman ke ActivityLog & SecurityAlert tanpa merusak konten teks sah yang sudah di-escape.
 */
class ThreatDetector
{
    private const IGNORED_KEYS = ['password', 'password_confirmation', 'current_password', '_token', 'code', 'otp'];

    /** @var array<string, list<string>> */
    private const PATTERNS = [
        'SQL Injection' => [
            '/\bunion\s+(all\s+)?select\b/i',
            '/(\'|\")\s*(or|and)\s+[\w\'"]+\s*=\s*[\w\'"]+/i',
            '/;\s*(drop|truncate|delete|alter)\s+(table|database)\b/i',
            '/\b(sleep|benchmark|waitfor\s+delay)\s*\(/i',
            '/(\'|\")\s*--\s*$/m',
        ],
        'Cross-Site Scripting (XSS)' => [
            '/<\s*script\b[^>]*>/i',
            '/javascript\s*:/i',
            '/\bon(error|load|click|mouseover|focus)\s*=/i',
            '/<\s*(iframe|object|embed|svg)\b[^>]*>/i',
            '/document\.(cookie|domain|write)/i',
        ],
        'Path Traversal' => [
            '/(\.\.\/|\.\.\\\\){2,}/',
            '/\/etc\/(passwd|shadow)/i',
            '/\\\\windows\\\\win\.ini/i',
        ],
    ];

    /** @return list<array{kategori: string, field: string, cuplikan: string}> */
    public function inspectRequest(Request $request): array
    {
        $findings = [];
        $inputs = array_merge($request->query(), $request->except(self::IGNORED_KEYS));

        $this->scanRecursive($inputs, '', $findings);

        if ($findings !== []) {
            $kategori = implode(', ', array_values(array_unique(array_column($findings, 'kategori'))));
            $fields = implode(', ', array_values(array_unique(array_column($findings, 'field'))));
            $keterangan = mb_strimwidth(
                "Indikasi {$kategori} pada {$request->method()} /".ltrim($request->path(), '/')." (field: {$fields})",
                0,
                255
            );

            ActivityLog::catat('ancaman_terdeteksi', $keterangan);
        }

        return $findings;
    }

    /** @param array<mixed> $data @param list<array{kategori: string, field: string, cuplikan: string}> $findings */
    private function scanRecursive(array $data, string $prefix, array &$findings): void
    {
        foreach ($data as $key => $value) {
            $field = $prefix === '' ? (string) $key : "{$prefix}.{$key}";
            if (in_array((string) $key, self::IGNORED_KEYS, true)) {
                continue;
            }

            if (is_array($value)) {
                $this->scanRecursive($value, $field, $findings);
                continue;
            }

            if (! is_string($value) || $value === '') {
                continue;
            }

            foreach (self::PATTERNS as $kategori => $regexes) {
                foreach ($regexes as $regex) {
                    if (preg_match($regex, $value)) {
                        $findings[] = [
                            'kategori' => $kategori,
                            'field' => $field,
                            'cuplikan' => mb_strimwidth($value, 0, 80),
                        ];
                        break;
                    }
                }
            }
        }
    }
}
