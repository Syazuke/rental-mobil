import { ExternalLink, Star } from "lucide-react";
import { GOOGLE_MAPS_PLACE, GOOGLE_MAPS_REVIEWS } from "@/lib/data/googleMaps";

const BREAKDOWN_ROWS = [5, 4, 3, 2, 1];

function RatingStars({ rating, className = "" }) {
  return (
    <div
      className={`flex items-center gap-0.5 ${className}`}
      aria-label={`${rating} dari 5 bintang`}
    >
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`w-4 h-4 ${
            value <= Math.round(rating)
              ? "fill-brand text-brand"
              : "fill-transparent text-ink-subtle"
          }`}
        />
      ))}
    </div>
  );
}

function getInitial(name) {
  return name.trim().charAt(0).toUpperCase();
}

export default function GoogleReviewsSection() {
  const total = GOOGLE_MAPS_PLACE.totalReviews;
  const breakdown = BREAKDOWN_ROWS.map((stars) => ({
    stars,
    count: GOOGLE_MAPS_REVIEWS.filter(
      (review) => Math.round(review.rating) === stars,
    ).length,
  }));

  return (
    <section
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
      aria-labelledby="ulasan-google-heading"
    >
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-text mb-2">
          <Star className="w-4 h-4 fill-current" /> Ulasan Google Maps
        </span>
        <h2
          id="ulasan-google-heading"
          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink"
        >
          Apa Kata Pelanggan Kami
        </h2>
        <p className="text-sm text-ink-muted max-w-lg mx-auto mt-2">
          Penilaian asli pelanggan {GOOGLE_MAPS_PLACE.name} yang dibagikan di
          Google Maps.
        </p>
      </div>

      <div className="rounded-[32px] border border-line bg-surface card-shadow p-6 sm:p-8 mb-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div className="lg:col-span-3 flex flex-col items-center text-center">
          <div className="text-5xl font-extrabold leading-none text-ink">
            {GOOGLE_MAPS_PLACE.rating.toFixed(1).replace(".", ",")}
          </div>
          <RatingStars
            rating={GOOGLE_MAPS_PLACE.rating}
            className="mt-2.5"
          />
          <div className="text-xs text-ink-muted mt-2">
            {total} ulasan di Google Maps
          </div>
        </div>

        <div className="lg:col-span-6 space-y-2">
          {breakdown.map(({ stars, count }) => (
            <div key={stars} className="flex items-center gap-3 text-xs">
              <span className="w-16 shrink-0 font-semibold text-ink-muted">
                {stars} bintang
              </span>
              <div className="h-2 flex-1 rounded-full bg-elevated overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{
                    width: `${total > 0 ? (count / total) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="w-4 shrink-0 text-right font-semibold text-ink-muted">
                {count}
              </span>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3 flex flex-col gap-2.5">
          <a
            href={GOOGLE_MAPS_PLACE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-brand-fg font-semibold text-xs hover:bg-brand-hover transition"
          >
            <Star className="w-4 h-4" /> Tulis ulasan
          </a>
          <a
            href={GOOGLE_MAPS_PLACE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-line-strong text-ink font-semibold text-xs hover:bg-hover transition"
          >
            <ExternalLink className="w-4 h-4" /> Lihat di Google Maps
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {GOOGLE_MAPS_REVIEWS.map((review) => (
          <article
            key={review.id}
            className="flex flex-col rounded-2xl border border-line bg-surface card-shadow p-5"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-brand text-brand-fg font-extrabold flex items-center justify-center shrink-0">
                {getInitial(review.author)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-ink truncate">
                    {review.author}
                  </h3>
                  {review.isNew && (
                    <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand-text">
                      Baru
                    </span>
                  )}
                </div>
                {review.meta && (
                  <div className="text-[11px] text-ink-subtle mt-0.5 truncate">
                    {review.meta}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 mt-4">
              <RatingStars rating={review.rating} />
              <span className="text-[11px] text-ink-muted">
                {review.relativeTime}
              </span>
            </div>

            {review.text ? (
              <p className="text-sm text-ink-secondary leading-relaxed mt-3 whitespace-pre-line">
                {review.text}
              </p>
            ) : (
              <p className="text-xs italic text-ink-muted mt-3">
                Memberi rating {review.rating} bintang tanpa komentar.
              </p>
            )}
          </article>
        ))}
      </div>

      <p className="text-[11px] text-ink-subtle text-center mt-4">
        Data ulasan diambil dari Google Maps pada {GOOGLE_MAPS_PLACE.updatedAt}.
      </p>
    </section>
  );
}
