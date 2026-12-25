"use client";

import { useState } from "react";
import WalkInForm from "./WalkInForm";

export default function WalkInButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-5 space-y-3">
      <button type="button" onClick={() => setOpen(!open)} className="bg-brand text-black font-bold rounded-lg px-4 py-2 text-sm">{open ? "Tutup Form" : "+ Pesanan di Tempat"}</button>
      {open && <WalkInForm onSaved={() => {}} />}
    </div>
  );
}
