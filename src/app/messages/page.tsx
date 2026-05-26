import { AppShell } from "@/components/app/app-shell";
import { Card } from "@/components/ui/card";

export default function MessagesPage() {
  return (
    <AppShell>
      <div className="mb-6">
        <p className="text-xs font-medium uppercase text-zinc-500">Mensagens</p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">WhatsApp manual</h1>
      </div>
      <Card>
        <h2 className="text-lg font-semibold text-zinc-900">Primeira versão sem envio automático</h2>
        <p className="mt-2 text-zinc-600">
          Use os botões de WhatsApp nos leads para abrir o wa.me com mensagem pronta. A arquitetura está preparada para futura integração com WhatsApp Cloud API ou Z-API.
        </p>
      </Card>
    </AppShell>
  );
}
