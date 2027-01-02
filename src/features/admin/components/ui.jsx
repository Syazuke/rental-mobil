"use client";

import { isValidElement, useState } from "react";

export const FIELD = "w-full bg-elevated border border-line rounded-lg px-3 py-2 text-sm text-ink placeholder:text-ink-subtle min-w-0";
export const BUTTON = "bg-brand hover:bg-brand-hover text-brand-fg font-semibold rounded-lg px-4 py-2 text-sm cursor-pointer disabled:opacity-50";

export function PageHeader({ title, description, children }) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
        {description && <p className="text-sm text-ink-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

export function Card({ title, description, action, children, className = "" }) {
  return (
    <section className={`bg-surface border border-line rounded-2xl p-4 sm:p-5 card-shadow ${className}`}>
      {title && (
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div>
            <h2 className="font-bold text-ink">{title}</h2>
            {description && <p className="text-xs text-ink-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, tone = "text-ink", onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag onClick={onClick} className={`bg-surface border border-line rounded-2xl p-4 text-left card-shadow min-w-0 ${onClick ? "hover:bg-hover cursor-pointer" : ""}`}>
      <div className="text-xs text-ink-muted">{label}</div>
      <div className={`text-xl font-extrabold break-words tabular-nums ${tone}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-ink-muted">{hint}</div>}
    </Tag>
  );
}

export function Field({ label, children }) {
  return (
    <label className="grid gap-1 text-xs font-medium text-ink-muted content-start min-w-0">
      {label}
      {children}
    </label>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-surface p-1">
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onChange(o)} aria-pressed={value === o} className={`px-3 py-1.5 rounded-lg text-sm font-semibold cursor-pointer ${value === o ? "bg-brand text-brand-fg" : "text-ink-muted hover:bg-hover"}`}>{o}</button>
      ))}
    </div>
  );
}

const MONEY = /^-?Rp/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const PAGE = 10;
export const shortDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function cellText(value) {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(cellText).join(" ");
  if (isValidElement(value)) return cellText([value.props?.nama, value.props?.phone, value.props?.children]);
  return "";
}

export function Table({ title, description, head, rows }) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const needle = query.trim().toLowerCase();
  const found = needle ? rows.filter((r) => r.cells.some((c) => cellText(c).toLowerCase().includes(needle))) : rows;
  const shown = all ? found : found.slice(0, PAGE);
  const money = head.map((_, i) => rows.some((r) => typeof r.cells[i] === "string" && MONEY.test(r.cells[i])));
  const align = (i) => (money[i] ? "xl:text-right tabular-nums xl:whitespace-nowrap" : "");

  return (
    <Card
      title={title}
      description={description}
      action={rows.length > PAGE && <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari di tabel" aria-label={`Cari di ${title}`} className={`${FIELD} sm:w-56`} />}
    >
      {shown.length > 0 && (
        <div className="overflow-x-auto">
          <table className={`${head.length > 2 ? "stack-table " : ""}w-full text-sm`}>
            <thead className="text-xs text-ink-muted text-left">
              <tr>{head.map((h, i) => <th key={h} className={`py-2 pr-4 font-semibold ${align(i)}`}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map(({ key, cells, muted }) => (
                <tr key={key} className={`border-t border-line-subtle hover:bg-hover ${muted ? "opacity-40 line-through" : ""}`}>
                  {cells.map((c, i) => <td key={i} data-label={head[i]} className={`py-2.5 pr-4 ${align(i)}`}>{c || c === 0 ? <div className="min-w-0">{typeof c === "string" && DATE.test(c) ? shortDate(c) : c}</div> : null}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!found.length && <p className="text-sm text-ink-subtle">{needle ? "Tidak ada yang cocok." : "Belum ada data."}</p>}
      {found.length > PAGE && (
        <button type="button" onClick={() => setAll(!all)} className="mt-3 text-sm font-semibold text-brand-text cursor-pointer">
          {all ? "Ringkas" : `Tampilkan semua (${found.length})`}
        </button>
      )}
    </Card>
  );
}
