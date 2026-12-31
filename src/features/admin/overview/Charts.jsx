import { Card } from "../components/ui";

export function BarList({ title, items, format = String, max, empty }) {
  const top = max || Math.max(1, ...items.map((i) => i.value));
  return (
    <Card title={title}>
      {!items.length && <p className="text-sm text-ink-muted">{empty}</p>}
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.label}>
            <div className="flex justify-between gap-3 text-sm">
              <span>{item.label}</span>
              <b>{format(item.value)}</b>
            </div>
            <div className="h-2 mt-1 rounded-full bg-line">
              <div className="h-2 rounded-full bg-brand" style={{ width: `${(item.value / top) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function MonthlyBars({ items, format }) {
  const top = Math.max(1, ...items.flatMap((i) => [i.revenue, i.expense]));
  const series = [["Pendapatan", "revenue", "bg-emerald-500"], ["Beban", "expense", "bg-red-500"]];
  return (
    <Card title="Pendapatan dan beban 6 bulan">
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.month} className="grid grid-cols-[4.5rem_1fr] gap-3 items-center text-xs">
            <span className="text-ink-muted">{new Date(`${item.month}-01T00:00:00`).toLocaleDateString("id-ID", { month: "short", year: "2-digit" })}</span>
            <div className="space-y-1">
              {series.map(([label, key, tone]) => (
                <div key={key} className="flex items-center gap-2">
                  <div className="flex-1">
                    <div className={`h-3 rounded ${tone}`} style={{ width: `${(Math.max(0, item[key]) / top) * 100}%` }} />
                  </div>
                  <span className="w-44 text-right">{label} {format(item[key])}</span>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
