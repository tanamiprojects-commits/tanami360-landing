import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SmartToolsWorkspace from "@/components/tanami/SmartToolsWorkspace";
import { TANAMI_TOOLS, getToolBySlug } from "@/lib/tanami/tools-registry";

export async function generateStaticParams() {
  return TANAMI_TOOLS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return { title: "כלי לא נמצא | Tanami360" };
  return {
    title: `${tool.title} | Tanami360`,
    description: tool.longDescription,
    keywords: tool.keywords,
  };
}

export default async function SingleToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: tool.title,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web Browser",
        offers: { "@type": "Offer", price: "0", priceCurrency: "ILS" },
        description: tool.longDescription,
      },
      {
        "@type": "FAQPage",
        mainEntity: tool.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SmartToolsWorkspace initialSlug={tool.slug} />
    </>
  );
}