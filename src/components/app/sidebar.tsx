import Link from "next/link";
import { BarChart3, Bot, Building2, Globe2, MessageCircle, Search, Settings } from "lucide-react";

const items = [
  ["Dashboard", "/dashboard", BarChart3], ["Campanhas", "/campaigns", Search], ["Leads", "/leads", Building2], ["Sites gerados", "/sites", Globe2], ["Mensagens", "/messages", MessageCircle], ["Configurações", "/settings", Settings],
] as const;

export function Sidebar() {
  return <aside className="sticky top-0 hidden h-screen w-64 border-r border-zinc-200 bg-white p-5 lg:block">
    <Link href="/dashboard" className="mb-8 flex items-center gap-3 rounded-xl bg-zinc-900 p-4 text-white"><Bot className="size-6" /><div><p className="text-base font-semibold">LeadSite AI</p><p className="text-xs opacity-70">Prospecção local</p></div></Link>
    <nav className="space-y-1">{items.map(([label, href, Icon]) => <Link key={href} href={href} className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900"><Icon className="size-5" />{label}</Link>)}</nav>
  </aside>;
}
