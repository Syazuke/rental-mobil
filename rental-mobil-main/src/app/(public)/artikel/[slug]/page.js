import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";
import { ARTICLES } from "@/lib/data/mockData";
import { getBusiness } from "@/lib/server/publicData";
import { getSiteUrl } from "@/lib/seo/site";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonLd";
import { normalizeWhatsAppNumber } from "@/lib/utils/whatsapp";
import JsonLd from "@/components/seo/JsonLd";
import { SharedTransitionLink } from "@/components/shared/SharedTransitionLink";

export const dynamic = "force-dynamic";

function findArticle(slug) {
  return ARTICLES.find((article) => article.slug === slug);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) return {};
  const business = await getBusiness();
  return buildPageMetadata({
    title: article.title,
    description: article.excerpt,
    path: `/artikel/${article.slug}`,
    siteName: business.business_name || "",
    image: article.img,
    imageAlt: article.title,
    type: "article",
    baseUrl: getSiteUrl(),
  });
}

export default async function ArtikelPage({ params }) {
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) notFound();

  const business = await getBusiness();
  const otherArticles = ARTICLES.filter((item) => item.slug !== article.slug);
  const breadcrumb = buildBreadcrumbSchema(
    [
      { name: "Beranda", path: "/" },
      { name: "Hubungi Kami", path: "/hubungi-kami" },
      { name: article.title, path: `/artikel/${article.slug}` },
    ],
    getSiteUrl(),
  );
  const waNumber = normalizeWhatsAppNumber(business.wa_number);
  const waUrl = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Halo ${business.business_name || "admin"}, saya sudah membaca artikel "${article.title}" dan ingin bertanya.`,
      )}`
    : "";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <JsonLd data={breadcrumb} />
      <article className="max-w-3xl mx-auto">
        <SharedTransitionLink
          href="/hubungi-kami"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-text hover:underline mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Hubungi Kami
        </SharedTransitionLink>

        <div className="text-sm text-ink-muted mb-2">
          {article.tag} / {article.date}
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-4">
          {article.title}
        </h1>
        <p className="text-base sm:text-lg text-ink-muted leading-relaxed mb-6">
          {article.excerpt}
        </p>

        <figure className="mb-8">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line">
            <Image
              src={article.img}
              alt={article.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
          <figcaption className="text-xs text-ink-muted mt-2">
            {article.imageNote}
          </figcaption>
        </figure>

        {article.sections.map((section) => (
          <section key={section.heading} className="mb-8">
            <h2 className="text-xl font-bold text-ink mb-3">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="text-base text-ink-muted leading-relaxed mb-3"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}

        <div className="flex flex-col sm:flex-row gap-3 border-t border-line pt-6">
          <SharedTransitionLink
            href="/kendaraan"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition"
          >
            Lihat katalog kendaraan <ArrowRight className="w-4 h-4" />
          </SharedTransitionLink>
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm transition"
            >
              <MessageCircle className="w-4 h-4" /> Tanya via WhatsApp
            </a>
          )}
        </div>
      </article>

      <section className="mt-14">
        <h2 className="text-2xl font-extrabold text-ink mb-6">
          Artikel lainnya
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {otherArticles.map((item) => (
            <SharedTransitionLink
              key={item.slug}
              href={`/artikel/${item.slug}`}
              className="block bg-surface rounded-2xl overflow-hidden border border-line hover:border-brand/50 hover:shadow-md transition"
            >
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src={item.img}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5">
                <div className="text-xs text-ink-muted mb-1.5">
                  {item.tag} / {item.date}
                </div>
                <h3 className="font-bold text-base text-ink">{item.title}</h3>
              </div>
            </SharedTransitionLink>
          ))}
        </div>
      </section>
    </div>
  );
}
