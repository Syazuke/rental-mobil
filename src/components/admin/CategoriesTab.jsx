export default function CategoriesTab({
  categories,
  units,
  catName,
  catDesc,
  onCatNameChange,
  onCatDescChange,
  onAddCategory,
}) {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-zinc-100">Manajemen Kategori</h1>
        <p className="text-sm text-zinc-400">Kelola kategori kendaraan yang tampil di filter katalog.</p>
      </div>
      <form onSubmit={onAddCategory} className="bg-surface rounded-2xl p-5 border border-white/10 mb-6 flex flex-col sm:flex-row gap-3">
        <input value={catName} onChange={(e) => onCatNameChange(e.target.value)} required placeholder="Nama kategori baru (mis. Hatchback)" className="flex-1 px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" />
        <input value={catDesc} onChange={(e) => onCatDescChange(e.target.value)} placeholder="Deskripsi singkat" className="flex-1 px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" />
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand text-black text-sm font-semibold">Tambah</button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => {
          const count = units.filter((u) => u.category_id === c.category_id).length;
          return (
            <div key={c.category_id} className="bg-surface rounded-2xl p-5 border border-white/10">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-zinc-100">{c.category_name}</h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-soft text-brand">{count} unit</span>
              </div>
              <p className="text-xs text-zinc-400">{c.description || "-"}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
