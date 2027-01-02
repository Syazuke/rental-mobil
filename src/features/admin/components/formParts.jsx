// Dipakai bersama form pesanan di tempat dan detail booking, supaya susunannya sama.
export const INPUT = "w-full mt-1 px-3 py-2.5 rounded-lg bg-elevated border border-line text-ink text-sm placeholder:text-ink-subtle min-w-0 disabled:opacity-60";

export function Section({ title, children }) {
  return (
    <fieldset className="space-y-2 min-w-0">
      <legend className="text-sm font-bold text-ink mb-1">{title}</legend>
      <div className="grid sm:grid-cols-2 gap-3">{children}</div>
    </fieldset>
  );
}
