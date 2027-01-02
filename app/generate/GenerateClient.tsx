"use client";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AdaptTool } from "@/components/generate/AdaptTool";

export function GenerateClient() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-bg-gray">
        {/* SEO: görsel olarak gizli H1 — /generate sayfasında H1 eksikti */}
        <h1 className="sr-only">Prompt Uyarlama Aracı</h1>
        <AdaptTool />
      </main>
      <Footer />
    </>
  );
}
