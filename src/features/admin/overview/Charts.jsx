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

const compact = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });

// Diagram batang tegak. series: [{ key, label, tone }], items: [{ label, ...nilai }].
export function ColumnChart({ title, items, series, max, format = String, short = compact.format, scroll = false }) {
  const top = max || Math.max(1, ...items.flatMap((i) => series.map((x) => i[x.key])));
  return (
    <Card title={title}>
      {series.length > 1 && (
        <div className="flex gap-4 mb-3 text-xs text-ink-muted">
          {series.map((x) => <span key={x.key} className="flex items-center gap-1.5"><i className={`w-3 h-3 rounded-sm ${x.tone}`} />{x.label}</span>)}
        </div>
      )}
      <ul className={`flex gap-2 ${scroll ? "h-64 overflow-x-auto pb-2" : "h-56"}`}>
        {items.map((item) => (
          <li key={item.label} className={`flex-1 flex flex-col ${scroll ? "min-w-[4.5rem]" : "min-w-0"}`}>
            <div className="flex-1 min-h-0 flex justify-center gap-1 border-b border-line">
              {series.map((x) => {
                const value = Math.max(0, item[x.key]);
                const text = `${item.label}: ${x.label} ${format(item[x.key])}`;
                return (
                  <div key={x.key} title={text} aria-label={text} className="h-full w-full max-w-10 flex flex-col justify-end items-center">
                    <span className="text-[10px] whitespace-nowrap">{value || scroll ? short(value) : ""}</span>
                    <div className={`w-full rounded-t ${x.tone}`} style={{ height: `${(value / top) * 85}%` }} />
                  </div>
                );
              })}
            </div>
            <span className={`mt-1.5 text-center text-ink-muted ${scroll ? "h-10 text-[10px] leading-tight line-clamp-3" : "text-[11px] truncate"}`}>{item.label}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
