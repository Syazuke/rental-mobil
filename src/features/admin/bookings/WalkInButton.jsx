"use client";

import { useEffect, useState } from "react";
import WalkInForm from "./WalkInForm";
import { clearRepeat, peekRepeat, REPEAT_EVENT } from "./pesanLagi";

export default function WalkInButton() {
  const [open, setOpen] = useState(false);
  const [prefill, setPrefill] = useState(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const load = () => {
      const values = peekRepeat();
      if (!values) return;
      clearRepeat();
      setPrefill(values);
      setRound((n) => n + 1);
      setOpen(true);
    };
    load();
    window.addEventListener(REPEAT_EVENT, load);
    return () => window.removeEventListener(REPEAT_EVENT, load);
  }, []);

  return (
    <div className="mb-5 space-y-3">
      <button type="button" onClick={() => { setOpen(!open); setPrefill(null); }} className="bg-brand hover:bg-brand-hover text-brand-fg font-bold rounded-lg px-4 py-2 text-sm cursor-pointer">{open ? "Tutup Form" : "+ Pesanan di Tempat"}</button>
      {open && <WalkInForm key={round} prefill={prefill} />}
    </div>
  );
}
