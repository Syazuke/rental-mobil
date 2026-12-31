import Link from "next/link";
import { ArrowRight, MessageCircle, Plus } from "lucide-react";
import { FAQS } from "@/lib/data/mockData";

export default function FaqSection({ faqs = FAQS }) {
  if (!faqs.length) return null;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="rounded-[32px] border border-line bg-surface card-shadow p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-4">
          <h2
            id="faq-heading"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink"
          >
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-sm text-ink-muted leading-relaxed mt-3">
            Belum menemukan jawaban yang Anda cari? Tim admin kami siap membantu
            memilih unit dan menjadwalkan sewa Anda.
          </p>
          <Link
            href="/hubungi-kami"
            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-text hover:text-brand-hover transition"
          >
            Hubungi kami
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="lg:col-span-8 space-y-3">
          {faqs.map((item, index) => (
            <details
              key={item.q}
              open={index === 0}
              className="faq-item group rounded-2xl border border-line bg-elevated transition-colors open:border-brand/50 open:bg-surface"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-sm font-bold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 sm:text-base [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-brand-text transition duration-300 group-open:rotate-45 group-open:border-brand group-open:bg-brand group-open:text-brand-fg motion-reduce:transition-none"
                >
                  <Plus className="h-4 w-4" />
                </span>
              </summary>
              <div className="faq-answer">
                <div className="min-h-0 overflow-hidden">
                  <p className="px-5 pb-5 pr-10 text-sm leading-relaxed text-ink-muted sm:pr-14">
                    {item.a}
                  </p>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
