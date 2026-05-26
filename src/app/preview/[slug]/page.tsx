import { notFound } from "next/navigation";
import { MapPin, MessageCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { waMeUrl } from "@/lib/utils";

type PreviewSections = {
  benefits?: string[];
  services?: string[];
  differentials?: string[];
  faq?: { q: string; a: string }[];
};

type PreviewSite = {
  business_name?: string;
  phone?: string | null;
  formatted_address?: string | null;
  rating?: number | string | null;
  headline: string;
  subheadline: string;
  whatsapp_message: string;
  sections_json: PreviewSections;
  leads?: {
    business_name?: string;
    phone?: string | null;
    formatted_address?: string | null;
    rating?: number | string | null;
  };
};

const demo: PreviewSite = {
  business_name: "Empresa Local",
  phone: "5511999999999",
  formatted_address: "Centro da cidade",
  rating: 4.8,
  headline: "Um site forte para vender mais todos os dias",
  subheadline: "Uma presença digital moderna, rápida e preparada para transformar visitantes em contatos pelo WhatsApp.",
  whatsapp_message: "Olá, quero saber mais!",
  sections_json: {
    benefits: ["Atendimento fácil pelo WhatsApp", "Visual premium", "Mais confiança", "SEO local", "Página rápida"],
    services: ["Atendimento", "Orçamentos", "Serviços locais", "Consultoria"],
    differentials: ["Comunicação clara", "Prova social", "Design memorável", "CTA direto"],
    faq: [{ q: "Como funciona?", a: "Você entra em contato e recebe atendimento rápido." }],
  },
};

export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const result = slug === "demo-leadsite"
    ? { data: null }
    : await supabase.from("generated_sites").select("*, leads(*)").eq("slug", slug).single();
  const site = (result.data || demo) as PreviewSite;

  if (!site) notFound();

  const lead = site.leads || site;
  const sections = site.sections_json || demo.sections_json;

  return (
    <main className="overflow-hidden bg-slate-50">
      <header className="mx-auto flex max-w-6xl items-center justify-between p-6">
        <span className="text-lg font-semibold text-slate-900">{lead.business_name}</span>
        <Button asChild><a href={waMeUrl(lead.phone, site.whatsapp_message)}><MessageCircle className="size-4" /> WhatsApp</a></Button>
      </header>
      <section className="mx-auto max-w-6xl px-6 pb-12">
        <div className="rounded-2xl bg-slate-900 p-8 text-white md:p-16">
          <h1 className="max-w-4xl text-3xl font-semibold leading-tight tracking-tight md:text-5xl">{site.headline}</h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-400">{site.subheadline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><a href={waMeUrl(lead.phone, site.whatsapp_message)}>Chamar no WhatsApp</a></Button>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-slate-300"><Star className="size-4 text-blue-400" /> {lead.rating || "Bem avaliado"}</span>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-6 py-10 md:grid-cols-3">
        {sections.benefits?.map((benefit: string) => <div key={benefit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="text-base font-semibold text-slate-900">{benefit}</h2></div>)}
      </section>
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-blue-600 p-8 text-white"><h2 className="text-2xl font-semibold leading-tight">Serviços pensados para facilitar sua decisão.</h2></div>
          <div className="grid gap-3">{sections.services?.map((service: string) => <div key={service} className="rounded-xl border border-slate-200 bg-white p-4 text-base font-medium text-slate-800">{service}</div>)}</div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="mb-4 text-2xl font-semibold text-slate-900">Diferenciais</h2>
        <div className="grid gap-3 md:grid-cols-4">{sections.differentials?.map((item: string) => <div key={item} className="rounded-xl bg-slate-900 p-5 text-sm font-medium text-white">{item}</div>)}</div>
      </section>
      <section className="mx-auto max-w-6xl px-6 py-10">
        <div className="rounded-2xl border border-slate-200 bg-white p-8"><h2 className="text-xl font-semibold text-slate-900">Localização</h2><p className="mt-2 flex items-center gap-2 text-slate-600"><MapPin className="size-4" /> {lead.formatted_address || "Atendimento local"}</p></div>
      </section>
      <footer className="mx-auto max-w-6xl p-6">
        <div className="rounded-2xl bg-slate-900 p-10 text-center text-white"><h2 className="text-2xl font-semibold">Pronto para conversar?</h2><Button asChild size="lg" className="mt-6"><a href={waMeUrl(lead.phone, site.whatsapp_message)}>Abrir WhatsApp</a></Button></div>
      </footer>
    </main>
  );
}
