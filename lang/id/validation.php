<?php

// Hanya aturan yang dipakai aplikasi; aturan lain jatuh ke bahasa Inggris bawaan Laravel.
return [
    'alpha_num' => ':Attribute hanya boleh berisi huruf dan angka.',
    'email' => ':Attribute harus berupa alamat email yang valid.',
    'exists' => ':Attribute yang dipilih tidak valid.',
    'in' => ':Attribute yang dipilih tidak valid.',
    'integer' => ':Attribute harus berupa angka.',
    'max' => ['string' => ':Attribute maksimal :max karakter.'],
    'min' => ['string' => ':Attribute minimal :min karakter.'],
    'not_in' => ':Attribute yang dipilih tidak valid.',
    'required' => ':Attribute wajib diisi.',
    'string' => ':Attribute harus berupa teks.',
    'unique' => ':Attribute sudah digunakan.',
    'password' => [
        'letters' => ':Attribute harus berisi minimal satu huruf.',
        'numbers' => ':Attribute harus berisi minimal satu angka.',
    ],
    'attributes' => [
        'category_id' => 'kategori',
        'deskripsi' => 'deskripsi',
        'isi' => 'balasan',
        'nim_nip' => 'NIM/NIP',
        'petugas_id' => 'petugas',
        'role' => 'peran',
        'q' => 'pencarian',
    ],
];
