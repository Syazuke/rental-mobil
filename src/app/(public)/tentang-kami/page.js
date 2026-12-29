import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  Target,
} from "lucide-react";
import { buildAboutContent } from "@/lib/data/aboutContent.mjs";
import { SERVICES } from "@/lib/data/services";
import { getPublicShellData } from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonLd";
import JsonLd from "@/components/seo/JsonLd";
import BookingTrigger from "@/components/layout/BookingTrigger";
import { SERVICE_ICONS } from "@/features/landing/ServicesSection";
import { ParallaxLayer, ParallaxScene } from "@/components/shared/Parallax";
import ParallaxDecor from "@/components/shared/ParallaxDecor";

function SectionLabel({ children, dark = false, className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span
        className={`text-[11px] font-bold uppercase tracking-[0.24em] ${
          dark ? "text-brand" : "text-[color:var(--about-brand-text)]"
        }`}
      >
        {children}
      </span>
    </div>
  );
}

export async function generateMetadata() {
  const { business } = await getPublicShellData();
  return buildPageMetadata({
    title: "Tentang Kami — Sewa Mobil & Motor Tasikmalaya",
    description:
      business.description ||
      `Kenali ${business.business_name || "layanan rental kami"} dan armada sewa mobil serta motor untuk perjalanan Anda di Tasikmalaya dan sekitarnya.`,
    path: "/tentang-kami",
    siteName: business.business_name || "",
    image: "/images/luxury-mpv.jpg",
    imageAlt: "Armada sewa mobil dan motor",
    baseUrl: getSiteUrl(),
  });
}

export default async function TentangKamiPage() {
  const { business, units, categories } = await getPublicShellData();
  const content = buildAboutContent({
    business,
    units,
    categories,
    serviceCount: SERVICES.length,
  });
  const { hero, story, quote, visionMission, timeline, cta } = content;
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Tentang Kami", path: "/tentang-kami" },
    ],
    getSiteUrl(),
  );

  return (
    <>
      <JsonLd data={breadcrumb} />
      <div className="about-page overflow-x-clip">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <ParallaxScene className="relative isolate overflow-hidden rounded-[32px] border border-line bg-[#070708] p-6 text-white sm:p-10 lg:p-14 card-shadow">
          <ParallaxLayer
            speed={0.4}
            distance={180}
            className="pointer-events-none absolute -inset-y-28 inset-x-0 -z-20"
          >
            <Image
              src="/images/porsche-suv.jpg"
              alt=""
              aria-hidden="true"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[68%_60%] opacity-30 grayscale contrast-125"
            />
          </ParallaxLayer>
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#070708_0%,rgba(7,7,8,0.94)_38%,rgba(7,7,8,0.62)_100%)]" />
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(7,7,8,0.4)_0%,rgba(7,7,8,0.15)_45%,#070708_100%)]" />
          <ParallaxLayer
            speed={0.15}
            distance={120}
            className="pointer-events-none absolute -right-40 top-10 -z-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.15)_0%,rgba(212,175,55,0.06)_38%,transparent_70%)]"
          />
          <ParallaxDecor tone="dark" />

          <div className="relative z-10 grid items-end gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <h1 className="font-display text-[2.75rem] leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl lg:text-[4.8rem] xl:text-[5.4rem]">
                {hero.titleLead}
                <span className="block text-brand">{hero.titleAccent}</span>
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-7 text-white/70 sm:text-base sm:leading-8">
                {hero.description}
              </p>
            </div>

            <div className="lg:col-span-5 lg:pl-4">
              <div className="rounded-[28px] border border-white/10 bg-white/[0.06] p-5 sm:p-7">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/55">
                    {hero.summaryHeading}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_18px_rgba(212,175,55,0.8)]" />
                </div>
                <dl className="divide-y divide-white/10">
                  {hero.summary.map((item) => (
                    <div
                      key={item.label}
                      className="grid grid-cols-[104px_1fr] gap-4 py-3.5 text-sm sm:grid-cols-[118px_1fr]"
                    >
                      <dt className="text-white/50">{item.label}</dt>
                      <dd className="break-words text-right font-semibold leading-snug text-white">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </ParallaxScene>
      </section>

      <section className="cv-defer bg-[var(--about-canvas)] py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <SectionLabel>{story.label}</SectionLabel>
              <h2 className="mt-5 max-w-md font-display text-4xl leading-[1.04] tracking-[-0.025em] text-[color:var(--about-ink)] sm:text-5xl lg:text-[3.5rem]">
                {story.title}
              </h2>

              <ParallaxScene className="relative mt-9 aspect-[4/5] max-w-md overflow-hidden rounded-[28px] border border-line bg-elevated shadow-2xl">
                <ParallaxLayer speed={0.7} distance={60} className="absolute -inset-y-8 inset-x-0">
                  <Image
                    src={story.image}
                    alt={story.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 400px"
                    className="object-cover"
                  />
                </ParallaxLayer>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-white/15 bg-black/70 p-3.5 text-white sm:inset-x-5 sm:bottom-5 sm:p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-[color:var(--about-brand-fg)]">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
                      {story.badgeLabel}
                    </div>
                    <div className="mt-0.5 break-words text-sm font-semibold text-white">
                      {story.badgeValue}
                    </div>
                  </div>
                </div>
              </ParallaxScene>

              <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[color:var(--about-ink-subtle)]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[color:var(--about-brand-text)]" />
                {story.location}
              </div>
            </div>

            <div className="lg:col-span-7 lg:pt-11">
              <p className="text-lg font-medium leading-8 text-[color:var(--about-ink)] sm:text-xl sm:leading-9">
                {story.intro}
              </p>
              <div className="my-7 h-px w-full bg-[var(--about-line)]" />
              <div className="space-y-5">
                {story.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-sm leading-7 text-[color:var(--about-ink-muted)] sm:text-[15px] sm:leading-8"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cv-defer border-y border-line bg-surface/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
          <SectionLabel>{content.servicesHeading}</SectionLabel>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {SERVICES.map((service) => {
              const Icon = SERVICE_ICONS[service.id] || Car;
              return (
                <div
                  key={service.id}
                  title={service.description}
                  className="group flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 transition duration-300 hover:-translate-y-1 hover:border-brand/50 hover:bg-brand-soft sm:p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-brand-soft text-[color:var(--about-brand-text)] transition group-hover:bg-brand group-hover:text-[color:var(--about-brand-fg)]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-bold leading-snug text-[color:var(--about-ink)] sm:text-[13px]">
                    {service.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="cv-defer bg-[var(--about-canvas)] py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Quote
            className="mx-auto h-9 w-9 text-brand"
            fill="currentColor"
            strokeWidth={0}
          />
          <blockquote className="mt-6 font-display text-2xl leading-[1.3] tracking-[-0.01em] text-[color:var(--about-ink)] sm:text-3xl lg:text-[2.35rem]">
            {quote.text}
          </blockquote>
        </div>
      </section>

      <section className="cv-defer max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ParallaxScene className="about-dark-surface relative isolate overflow-hidden rounded-[32px] border border-line p-6 text-white sm:p-10 lg:p-14 card-shadow">
          <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-brand/50 to-transparent" />
          <ParallaxDecor tone="dark" />
          <div className="relative z-10 grid gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <SectionLabel dark>{visionMission.label}</SectionLabel>
              <h2 className="mt-5 max-w-md font-display text-4xl leading-[1.08] tracking-[-0.02em] text-white sm:text-5xl lg:text-[3.4rem]">
                {visionMission.title}
              </h2>
              <p className="mt-6 max-w-md text-sm leading-7 text-white/60 sm:text-[15px]">
                {visionMission.intro}
              </p>
            </div>

            <div className="space-y-5 lg:col-span-7">
              {visionMission.items.map((item, index) => {
                const Icon = index === 0 ? Target : Compass;
                return (
                  <article
                    key={item.kind}
                    className="group relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.075] p-6 sm:p-8 lg:p-10"
                  >
                    <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.12)_0%,transparent_70%)] transition duration-500 group-hover:bg-[radial-gradient(circle,rgba(212,175,55,0.22)_0%,transparent_70%)]" />
                    <div className="relative flex items-center gap-3.5">
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-[color:var(--about-brand-fg)] shadow-[0_10px_30px_-10px_rgba(212,175,55,0.8)]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/55">
                        {item.kind}
                      </span>
                    </div>
                    <p className="relative mt-7 font-display text-2xl leading-snug tracking-[-0.01em] text-white sm:text-3xl lg:text-[2.1rem] lg:leading-[1.3]">
                      {item.text}
                    </p>
                    <span className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-brand/70 to-transparent" />
                  </article>
                );
              })}
            </div>
          </div>
        </ParallaxScene>
      </section>

      <section className="cv-defer bg-[var(--about-canvas)] py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <SectionLabel>{timeline.label}</SectionLabel>
                <h2 className="mt-5 font-display text-4xl leading-[1.06] tracking-[-0.025em] text-[color:var(--about-ink)] sm:text-5xl">
                  {timeline.title}
                </h2>
                <p className="mt-5 max-w-sm text-sm leading-7 text-[color:var(--about-ink-muted)] sm:text-[15px]">
                  {timeline.intro}
                </p>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ol className="relative ml-1.5 border-l border-line sm:ml-3">
                {timeline.items.map((item, index) => {
                  const isLast = index === timeline.items.length - 1;
                  return (
                    <li
                      key={item.year}
                      className="relative pb-10 pl-7 last:pb-0 sm:pl-10"
                    >
                      <span
                        className={`absolute -left-[6px] top-2.5 h-3 w-3 rounded-full border-2 border-brand ${
                          isLast
                            ? "bg-brand shadow-[0_0_0_5px_rgba(212,175,55,0.18)]"
                            : "bg-[var(--about-canvas)]"
                        }`}
                      />
                      <div className="grid gap-3 sm:grid-cols-[112px_1fr] sm:gap-7">
                        <div className="font-display text-3xl leading-none tracking-[-0.02em] text-[color:var(--about-brand-text)] sm:text-4xl">
                          {item.year}
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[color:var(--about-ink)] sm:text-lg">
                            {item.title}
                          </h3>
                          <p className="mt-2 text-sm leading-7 text-[color:var(--about-ink-muted)]">
                            {item.text}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {item.tags.map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-brand-soft px-3 py-1 text-[11px] font-semibold text-[color:var(--about-brand-text)]"
                              >
                                <Car className="h-3 w-3" />
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="cv-defer max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 lg:pb-16">
        <ParallaxScene className="about-dark-surface relative isolate overflow-hidden rounded-[32px] border border-line text-white card-shadow">
          <ParallaxLayer
            speed={0.4}
            distance={160}
            className="pointer-events-none absolute -inset-y-24 inset-x-0 -z-20"
          >
            <Image
              src="/images/mercedes-sedan.jpg"
              alt=""
              aria-hidden="true"
              fill
              sizes="100vw"
              className="object-cover object-[70%_50%] opacity-20 grayscale"
            />
          </ParallaxLayer>
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#070708_0%,rgba(7,7,8,0.92)_42%,rgba(7,7,8,0.66)_100%)]" />
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(7,7,8,0.5)_0%,transparent_35%,rgba(7,7,8,0.75)_100%)]" />
          <ParallaxDecor tone="dark" />

          <div className="relative z-10 p-6 sm:p-10 lg:p-14">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">
                <SectionLabel dark>{cta.label}</SectionLabel>
                <h2 className="mt-5 max-w-2xl font-display text-4xl leading-[1.04] tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.8rem]">
                  {cta.title}
                </h2>
                <p className="mt-6 max-w-xl text-sm leading-7 text-white/65 sm:text-[15px] sm:leading-8">
                  {cta.description}
                </p>
              </div>

              <div className="lg:col-span-6">
                <div className="lg:ml-auto lg:max-w-lg">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.09] px-4 py-2 text-[11px] font-semibold text-white/75">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    {cta.helperBadge}
                  </div>

                  <div className="mt-4 space-y-3">
                    <a
                      href={cta.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 rounded-[24px] bg-white p-4 text-[#0b0b0d] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)] transition duration-300 hover:-translate-y-1 sm:p-5"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-[0_10px_24px_-10px_rgba(37,211,102,0.9)]">
                        <MessageCircle className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-black/60">
                          {cta.whatsappLabel}
                        </span>
                        <span className="mt-1 block break-words text-base font-extrabold leading-snug tracking-[-0.01em] sm:text-lg">
                          {cta.phone}
                        </span>
                      </span>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 text-black/70 transition group-hover:border-brand group-hover:bg-brand group-hover:text-[color:var(--about-brand-fg)]">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </a>

                    <a
                      href={cta.phoneUrl}
                      className="group flex items-center gap-4 rounded-[24px] border border-white/10 bg-white/[0.09] p-4 text-white transition duration-300 hover:-translate-y-1 hover:bg-white/[0.13] sm:p-5"
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-brand">
                        <Phone className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-white/60">
                          {cta.callLabel}
                        </span>
                        <span className="mt-1 block break-words text-base font-extrabold leading-snug tracking-[-0.01em] sm:text-lg">
                          {cta.phone}
                        </span>
                      </span>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70 transition group-hover:border-brand group-hover:bg-brand group-hover:text-[color:var(--about-brand-fg)]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </a>
                  </div>

                  <BookingTrigger className="group mt-5 inline-flex items-center gap-2 text-left text-sm font-semibold text-white/70 transition hover:text-brand cursor-pointer">
                    {cta.secondaryAction}
                    <ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-1" />
                  </BookingTrigger>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 border-t border-white/10 px-6 sm:px-10 lg:px-14">
            <div className="grid sm:grid-cols-3">
              {cta.highlights.map((highlight, index) => (
                <div
                  key={highlight}
                  className={`flex items-center gap-3 py-5 text-sm text-white/75 ${
                    index > 0
                      ? "border-t border-white/10 sm:border-l sm:border-t-0 sm:pl-6"
                      : ""
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand" />
                  <span>{highlight}</span>
                </div>
              ))}
            </div>
          </div>
        </ParallaxScene>
      </section>
      </div>
    </>
  );
}
