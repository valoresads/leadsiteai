import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return <main className="min-h-screen bg-slate-50 p-6">
    <section className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col justify-center rounded-2xl bg-slate-900 p-10 text-white md:p-16">
      <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full bg-blue-500/20 px-4 py-2 text-sm font-medium text-blue-300"><Sparkles className="size-4" /> Prospecção local com IA</div>
      <h1 className="max-w-4xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl lg:text-6xl">Transforme empresas locais em sites que convertem.</h1>
      <p className="mt-6 max-w-2xl text-lg text-slate-400">Pesquise negócios pelo Google Places, analise presença digital e gere landing pages comerciais prontas para vender via WhatsApp.</p>
      <div className="mt-10 flex flex-wrap gap-3"><Button asChild size="lg"><Link href="/auth/login">Entrar no painel <ArrowRight className="size-5" /></Link></Button><Button asChild variant="outline" size="lg" className="border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white"><Link href="/preview/demo-leadsite">Ver exemplo</Link></Button></div>
    </section>
  </main>;
}
