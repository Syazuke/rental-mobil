"use client";

import { useEffect, useId, useRef, useState } from "react";
import { filterUnits } from "@/lib/domain/unitSearch";
import { formatTarif } from "@/lib/utils/format";
import { INPUT } from "./formParts";

// Pilih unit dengan mengetik; daftar mengerucut sesuai ketikan.
export default function UnitPicker({ units, value, onChange }) {
  const [query, setQuery] = useState(null);
  const [active, setActive] = useState(0);
  const input = useRef(null);
  const listId = useId();
  const selected = units.find((u) => u.unit_id === value);
  const open = query !== null;
  const found = open ? filterUnits(units, query) : [];

  useEffect(() => {
    input.current?.setCustomValidity(selected ? "" : "Pilih unit dari daftar.");
  }, [selected]);

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  const pick = (unit) => {
    onChange(unit.unit_id);
    setQuery(null);
  };

  function onKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setQuery("");
      setActive((i) => Math.max(0, Math.min(found.length - 1, i + (e.key === "ArrowDown" ? 1 : -1))));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (found[active]) pick(found[active]);
    } else if (e.key === "Escape") {
      setQuery(null);
    }
  }

  return (
    <div className="relative">
      <input
        ref={input}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && found[active] ? `${listId}-${active}` : undefined}
        aria-label="Unit"
        autoComplete="off"
        placeholder="Ketik nama mobil..."
        value={open ? query : selected?.unit_name || ""}
        onFocus={() => { setQuery(""); setActive(0); }}
        onClick={() => !open && setQuery("")}
        onBlur={() => setQuery(null)}
        onChange={(e) => { setQuery(e.target.value); setActive(0); }}
        onKeyDown={onKeyDown}
        className={INPUT}
      />
      {open && (
        <ul id={listId} role="listbox" className="absolute z-20 left-0 right-0 mt-1 max-h-60 overflow-y-auto rounded-lg border border-line bg-surface shadow-2xl">
          {found.map((u, i) => (
            <li
              key={u.unit_id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={u.unit_id === value}
              // Mouse down, supaya terpilih sebelum input kehilangan fokus.
              onMouseDown={(e) => { e.preventDefault(); pick(u); }}
              onMouseEnter={() => setActive(i)}
              className={`flex justify-between gap-3 px-3 py-2 text-sm cursor-pointer ${i === active ? "bg-hover" : ""}`}
            >
              <span className="font-semibold text-ink">{u.unit_name}</span>
              <span className="text-ink-muted whitespace-nowrap">{formatTarif(u.price)}/hari</span>
            </li>
          ))}
          {!found.length && <li className="px-3 py-2 text-sm text-ink-muted">Tidak ada unit yang cocok.</li>}
        </ul>
      )}
    </div>
  );
}
