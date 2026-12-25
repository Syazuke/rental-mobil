"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import {
  ADMIN_DEMO_SESSION_KEY,
  BRAND_LOGO,
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
} from "@/lib/constants";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_ADMIN_EMAIL);
  const [password, setPassword] = useState(DEMO_ADMIN_PASSWORD);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        router.push("/admin");
      } else if (email === DEMO_ADMIN_EMAIL && password === DEMO_ADMIN_PASSWORD) {
        sessionStorage.setItem(ADMIN_DEMO_SESSION_KEY, "true");
        router.push("/admin");
      } else {
        setError(`Kredensial demo: ${DEMO_ADMIN_EMAIL} / ${DEMO_ADMIN_PASSWORD}`);
      }
    } catch (err) {
      setError(err.message || "Login gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen hero-pattern flex items-center justify-center p-4">
      <div className="bg-surface border border-brand/20 rounded-[28px] max-w-md w-full p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <img
            src={BRAND_LOGO}
            alt="Logo cv.arshakarentcar"
            className="w-12 h-12 rounded-full object-cover ring-1 ring-brand/50"
          />
          <div>
            <h1 className="font-extrabold text-xl text-zinc-100">Admin Portal</h1>
            <p className="text-xs text-brand">Rental Management &amp; Booking System</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-zinc-300 mb-1 block">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-zinc-300 mb-1 block">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3.5 py-2.5 rounded-xl bg-elevated border border-white/10 text-sm" />
          </div>
          {error && <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl p-2.5">{error}</div>}
          <button disabled={loading} type="submit" className="w-full py-3 rounded-xl bg-brand hover:bg-brand-hover text-black font-semibold text-sm">
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>

        <div className="mt-4 p-3 rounded-xl bg-brand-soft text-xs text-brand">
          <strong>Mode Demo (tanpa env Supabase):</strong> {DEMO_ADMIN_EMAIL} / {DEMO_ADMIN_PASSWORD}
        </div>
        <Link href="/" className="block text-center mt-4 text-xs font-semibold text-zinc-400 hover:text-brand">
          &larr; Kembali ke Website Publik
        </Link>
      </div>
    </div>
  );
}
