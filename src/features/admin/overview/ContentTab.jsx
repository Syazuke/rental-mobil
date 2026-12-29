"use client";

const INPUT_CLASS =
  "w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40";

const TARIFF_FIELDS = [
  ["delivery_fee", "Tarif Antar-Jemput (Rp)", "Biaya antar-jemput unit per pengantaran. Isi 0 bila belum diatur."],
  ["driver_fee", "Tarif Supir per Hari (Rp)", "Biaya tambahan supir harian untuk unit lepas kunci. Isi 0 bila belum diatur."],
  ["deposit_amount", "Deposit (Rp)", "Jaminan yang dikembalikan, tidak masuk total sewa. Isi 0 bila tanpa deposit."],
];

export default function ContentTab({ bForm, setBForm, onSubmit, readOnly }) {
  const updateField = (field) => (e) => setBForm({ ...bForm, [field]: e.target.value });

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-ink">Manajemen Konten Bisnis</h1>
        <p className="text-sm text-ink-muted">Perubahan akan langsung memperbarui header, hero, kontak, dan footer website publik.</p>
      </div>
      <form onSubmit={onSubmit} className="bg-surface rounded-2xl p-6 border border-line space-y-4 w-full card-shadow">
        {readOnly && <p className="text-sm text-ink-muted">Hanya owner yang bisa mengubah data ini.</p>}
        <fieldset disabled={readOnly} className="space-y-4 min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Nama Bisnis</label><input value={bForm.business_name} onChange={updateField("business_name")} className={INPUT_CLASS} /></div>
          <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Nomor WhatsApp (62...)</label><input value={bForm.wa_number} onChange={updateField("wa_number")} className={INPUT_CLASS} /></div>
        </div>
        <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Nomor WhatsApp Owner (tidak tampil di website publik)</label><input value={bForm.owner_wa || ""} onChange={updateField("owner_wa")} placeholder="62812xxxxxxx" className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" /></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Telepon Tampilan</label><input value={bForm.phone} onChange={updateField("phone")} className={INPUT_CLASS} /></div>
          <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Email</label><input value={bForm.email} onChange={updateField("email")} className={INPUT_CLASS} /></div>
        </div>
        <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Alamat Lengkap</label><input value={bForm.address} onChange={updateField("address")} className={INPUT_CLASS} /></div>
        <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Area Layanan</label><input value={bForm.service_area || ""} onChange={updateField("service_area")} className={INPUT_CLASS} /></div>
        <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Headline Hero Beranda</label><input value={bForm.tagline} onChange={updateField("tagline")} className={INPUT_CLASS} /></div>
        <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Jam Operasional</label><input value={bForm.hours} onChange={updateField("hours")} className={INPUT_CLASS} /></div>
        <div><label className="text-xs font-semibold text-ink-secondary mb-1 block">Deskripsi Singkat Footer</label><textarea rows={2} value={bForm.description} onChange={updateField("description")} className={INPUT_CLASS} /></div>

        <div className="pt-2 border-t border-line-subtle space-y-4">
          <div>
            <h2 className="text-sm font-bold text-ink">Tarif Layanan &amp; Deposit</h2>
            <p className="text-xs text-ink-muted mt-1">
              Tarif ini dipakai untuk menghitung estimasi biaya di formulir booking dan pesanan di tempat. Nilai 0 atau kosong akan tampil sebagai &ldquo;Hubungi kami&rdquo;.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {TARIFF_FIELDS.map(([field, label, hint]) => (
              <div key={field}>
                <label className="text-xs font-semibold text-ink-secondary mb-1 block">{label}</label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={bForm[field] ?? 0}
                  onChange={updateField(field)}
                  className={INPUT_CLASS}
                />
                <p className="text-[11px] text-ink-muted mt-1 leading-relaxed">{hint}</p>
              </div>
            ))}
          </div>
        </div>

        {[["bank_name", "Nama Bank"], ["bank_account", "Nomor Rekening"], ["bank_holder", "Atas Nama Rekening"], ["payment_other", "Pembayaran Lain (tunai, e-wallet)"]].map(([field, label]) => (
          <div key={field}><label className="text-xs font-semibold text-ink-secondary mb-1 block">{label}</label><input value={bForm[field] || ""} onChange={updateField(field)} className={INPUT_CLASS} /></div>
        ))}
        <button type="submit" className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm cursor-pointer">Simpan Perubahan Konten</button>
        </fieldset>
      </form>
    </div>
  );
}
