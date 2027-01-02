import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cache } from "react";
import { Bot } from "lucide-react";
import { getAllPrompts } from "@/src/data/prompts";
import { isVideoPrompt } from "@/src/data/filter";
import { CopyButton } from "./CopyButton";
import { cn } from "@/lib/utils";
import { resolvePromptModel } from "@/lib/modelHelper";
import { PromptDetailImages } from "./PromptDetailImages";

const BASE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://www.aitasvir.com";

// ISR: Bu sayfa on-demand ISR olarak üretilip 24 saat (86400 sn) cache'lenir.
// Böylece bot ve ziyaretçi trafiğinde Vercel ISR Write maliyeti minimize edilir.
export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  return [];
}

const getPrompt = cache(async (id: string) => {
  const prompts = await getAllPrompts();
  return prompts.find((p) => p.id === id || String(p.displayNumber) === id);
});

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const prompt = await getPrompt(id);

  if (!prompt) {
    return { title: "Prompt Bulunamadi | AITASVIR STUDYO" };
  }

  const rawTitle = prompt.title || `Prompt #${String(prompt.displayNumber).padStart(5, "0")}`;
  // Aynı başlığı taşıyan başka prompt'lar varsa kart numarasıyla ayırt et
  // (SEO: 32+ sayfa "Gemini NanoBanana" duplicate title'ı buradan geliyordu)
  const prompts = await getAllPrompts();
  const dupCount = prompts.filter((p) => p.title === prompt.title).length;
  const title =
    dupCount > 1 ? `${rawTitle} #${String(prompt.displayNumber).padStart(5, "0")}` : rawTitle;
  const description =
    prompt.prompt?.slice(0, 160) || "AI gorsel olusturma promptu.";

  return {
    title: `${title} | AITASVIR STUDYO`,
    description,
    openGraph: {
      title: `${title} | AITASVIR STUDYO`,
      description,
      type: "article",
      locale: "tr_TR",
      url: `/prompt/${id}`,
      images: prompt.images?.[0]
        ? [{ url: prompt.images[0], width: 1200, height: 630 }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | AITASVIR STUDYO`,
      description,
    },
    alternates: { canonical: `/prompt/${id}` },
  };
}

function CreativeWorkJsonLd({
  prompt,
}: {
  prompt: NonNullable<Awaited<ReturnType<typeof getPrompt>>>;
}) {
  const cardNumber = `#${String(prompt.displayNumber).padStart(5, "0")}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: prompt.title || cardNumber,
    description: prompt.prompt?.slice(0, 300),
    author: {
      "@type": "Person",
      name: prompt.author || "AITASVIR",
    },
    datePublished: prompt.date,
    genre: prompt.categories?.join(", "),
    url: `${BASE_URL}/prompt/${prompt.id}`,
    image: prompt.images?.[0],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

export default async function PromptDetailPage({ params }: Props) {
  const { id } = await params;
  const prompt = await getPrompt(id);

  if (!prompt) {
    notFound();
  }

  const cardNumber = `#${String(prompt.displayNumber).padStart(5, "0")}`;
  const modelInfo = resolvePromptModel(prompt);

  return (
    <main className="min-h-screen bg-white">
      <CreativeWorkJsonLd prompt={prompt} />
      <div className="container mx-auto max-w-4xl px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-brand-black/50 mb-6 flex items-center gap-2">
          <Link href="/" className="hover:text-brand-cyan transition-colors">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-brand-black">{prompt.title || cardNumber}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Images with Lightbox */}
          <div>
            <PromptDetailImages
              images={prompt.images || []}
              title={prompt.title}
              cardNumber={cardNumber}
              promptId={prompt.id}
            />
          </div>

          {/* Details */}
          <div>
            <div className="text-brand-black/40 text-sm font-mono mb-2">
              {cardNumber}
            </div>
            <h1 className="text-2xl font-black uppercase mb-4 text-brand-black">
              {prompt.title || `Prompt ${cardNumber}`}
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <div
                className={cn(
                  "flex items-center gap-1 text-xs px-2 py-1 font-bold border rounded-sm tracking-wider uppercase",
                  modelInfo.badgeClass,
                )}
                title={`Model: ${modelInfo.name}`}
              >
                <Bot className="w-3.5 h-3.5" />
                <span>{modelInfo.name}</span>
              </div>
              {prompt.categories?.map((cat) => (
                <Link
                  key={cat}
                  href={`/?category=${cat}`}
                  className="bg-brand-cyan/10 border border-brand-cyan/30 px-3 py-1 text-sm font-medium text-brand-cyan hover:bg-brand-cyan/20 transition-colors"
                >
                  {cat}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-4 text-sm text-brand-black/50 mb-6">
              {prompt.author && <span>Yazar: {prompt.author}</span>}
              {prompt.date && <span>Tarih: {new Date(prompt.date).toLocaleDateString("tr-TR")}</span>}
            </div>

            {/* Prompt Text */}
            <div className="bg-gray-50 border-2 border-brand-black/10 p-4 mb-6">
              <h2 className="font-bold text-sm text-brand-black/60 uppercase mb-2">
                Prompt
              </h2>
              <p className="text-brand-black/80 whitespace-pre-wrap leading-relaxed text-sm">
                {prompt.prompt}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <CopyButton text={prompt.prompt || ""} />
              {prompt.displayNumber && !isVideoPrompt(prompt) ? (
                <Link
                  href={`/generate#ref=${prompt.displayNumber}`}
                  className="bg-brand-purple text-white font-bold px-6 py-3 border-2 border-brand-black shadow-neo hover:-translate-y-0.5 transition-transform text-sm"
                >
                  Promptu Uyarla
                </Link>
              ) : null}
            </div>
          </div>
        </div>

        {/* Back Link */}
        <div className="mt-12 pt-8 border-t border-brand-black/10">
          <Link
            href="/"
            className="text-brand-cyan font-bold hover:underline"
          >
            &larr; Tum Promptlara Don
          </Link>
        </div>
      </div>
    </main>
  );
}
