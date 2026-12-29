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
        <h1 className="text-2xl font-extrabold text-ink">Manajemen Kategori</h1>
        <p className="text-sm text-ink-muted">Kelola kategori kendaraan yang tampil di filter katalog.</p>
      </div>
      <form onSubmit={onAddCategory} className="bg-surface rounded-2xl p-5 border border-line mb-6 flex flex-col sm:flex-row gap-3 card-shadow">
        <input value={catName} onChange={(e) => onCatNameChange(e.target.value)} required placeholder="Nama kategori baru (mis. Hatchback)" className="flex-1 px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink placeholder:text-ink-subtle text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
        <input value={catDesc} onChange={(e) => onCatDescChange(e.target.value)} placeholder="Deskripsi singkat" className="flex-1 px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink placeholder:text-ink-subtle text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg text-sm font-semibold cursor-pointer">Tambah</button>
      </form>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => {
          const count = units.filter((u) => u.category_id === c.category_id).length;
          return (
            <div key={c.category_id} className="bg-surface rounded-2xl p-5 border border-line card-shadow">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-ink">{c.category_name}</h3>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-soft text-brand-text">{count} unit</span>
              </div>
              <p className="text-xs text-ink-muted">{c.description || "-"}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
