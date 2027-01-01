"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRental } from "@/context/RentalContext";
import { api } from "@/lib/utils/api";
import { BRAND_LOGO } from "@/lib/utils/constants";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function AdminLoginPage() {
  const router = useRouter();
  const { business } = useRental();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
  e.preventDefault();
  setError("");
  setLoading(true);
  try {
    await api("/api/auth/login", "POST", { username, password });
    router.push("/admin");
  } catch (err) {
    setError(err.message);
    setLoading(false);
  }
}

  return (
    <div className="min-h-screen hero-pattern flex items-center justify-center p-4 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="bg-surface border border-line rounded-[28px] max-w-md w-full p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Image
            src={BRAND_LOGO}
            alt={`Logo ${business.business_name}`.trim()}
            width={48}
            height={48}
            className="w-12 h-12 rounded-full object-cover ring-1 ring-brand/60"
          />
          <div>
            <h1 className="font-extrabold text-xl text-ink">Admin Portal</h1>
            <p className="text-xs text-brand-text">Kelola booking, armada, dan keuangan</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </div>
          <div>
            <label className="text-xs font-semibold text-ink-secondary mb-1 block">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-line text-ink text-sm focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </div>
          {error && <div className="text-xs text-danger-text bg-danger-soft border border-danger-border rounded-xl p-2.5">{error}</div>}
          <button disabled={loading} type="submit" className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm cursor-pointer">
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>

        <Link href="/" className="block text-center mt-4 text-sm font-semibold text-ink-muted hover:text-brand-text">
          &larr; Kembali ke Website Publik
        </Link>
      </div>
    </div>
  );
}
