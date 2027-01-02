import type { Metadata } from "next";
import { Suspense } from "react";
import { GenerateClient } from "./GenerateClient";

const description =
  "Beğendiğiniz promptu kendi konunuza uyarlayın: konu, mekân, stil, kamera, ışık ve renk paletini seçin, hazır metni kopyalayın. Ücretsiz, üyelik gerekmez.";

export const metadata: Metadata = {
  title: "Prompt Uyarlama Aracı",
  description,
  keywords: [
    "prompt uyarlama",
    "prompt düzenleme",
    "AI prompt",
    "görsel prompt",
    "image prompt",
    "yapay zeka prompt",
  ],
  openGraph: {
    title: "Prompt Uyarlama Aracı | AITASVIR STUDYO",
    description,
    type: "website",
    locale: "tr_TR",
    siteName: "AITASVIR STUDYO",
    url: "/generate",
  },
  twitter: {
    card: "summary_large_image",
    title: "Prompt Uyarlama Aracı | AITASVIR STUDYO",
    description,
  },
  alternates: {
    canonical: "/generate",
    languages: {
      "tr-TR": "/generate",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "geo.region": "TR",
    "geo.country": "TR",
    "geo.language": "Turkish",
    language: "tr-TR",
  },
};

function JsonLd() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "AITASVIR Prompt Uyarlama Aracı",
    description,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web",
    featureList: [
      "Prompt uyarlama",
      "Konu ve mekân değiştirme",
      "Stil, kamera, ışık ve renk paleti seçimi",
      "En-boy oranı seçimi",
      "Tek tıkla kopyalama",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

export default function GeneratePage() {
  return (
    <>
      <JsonLd />
      <Suspense
        fallback={
          <div className="flex items-center justify-center min-h-screen">
            <div className="h-12 w-12 rounded-full border-4 border-brand-purple border-t-transparent animate-spin" />
          </div>
        }
      >
        <GenerateClient />
      </Suspense>
    </>
  );
}
