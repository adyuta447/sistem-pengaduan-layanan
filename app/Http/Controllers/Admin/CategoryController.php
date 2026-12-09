<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CategoryController extends Controller
{
    public function index()
    {
        $this->authorize('viewAny', Category::class);

        return Inertia::render('Admin/Categories/Index', [
            'categories' => Category::withCount('tickets')->orderBy('nama')->get(['id', 'nama']),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Category::class);
        $data = $request->validate(['nama' => ['required', 'string', 'max:100', 'unique:categories,nama']]);
        Category::create($data);
        ActivityLog::catat('kategori_dibuat', "Kategori {$data['nama']} dibuat");

        return back()->with('status', 'Kategori ditambahkan.');
    }

    public function update(Request $request, Category $category)
    {
        $this->authorize('update', $category);
        $data = $request->validate(['nama' => ['required', 'string', 'max:100', Rule::unique('categories')->ignore($category)]]);
        $lama = $category->nama;
        $category->update($data);
        ActivityLog::catat('kategori_diubah', "Kategori {$lama} menjadi {$data['nama']}");

        return back()->with('status', 'Kategori disimpan.');
    }

    public function destroy(Category $category)
    {
        $this->authorize('delete', $category);
        if ($category->tickets()->exists()) {
            return back()->withErrors(['category' => 'Kategori masih dipakai tiket, jadi tidak bisa dihapus.']);
        }
        $category->delete();
        ActivityLog::catat('kategori_dihapus', "Kategori {$category->nama} dihapus");

        return back()->with('status', 'Kategori dihapus.');
    }
}
