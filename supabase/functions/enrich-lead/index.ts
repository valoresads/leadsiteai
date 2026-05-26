import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const DEFAULT_LEAD_ENRICHMENT_PROMPT = "Analise o lead como uma oportunidade comercial para criação de site. Identifique maturidade digital, presença social, problemas de conversão, oportunidades de WhatsApp e argumentos para abordagem consultiva.";
const DEFAULT_SITE_IDEA_PROMPT = "Crie ideias de landing page moderna para o lead, com posicionamento, hero section, seções, CTAs, prova social, diferenciais, paleta e argumentos de conversão.";

function textBetween(value: string, pattern: RegExp) {
  return value.match(pattern)?.[1]?.replace(/\s+/g, " ").trim() || null;
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function extractJson(value: string) {
  const cleaned = value.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

function usernameFromInstagram(url?: string) {
  if (!url) return null;
  return url.match(/instagram\.com\/([A-Za-z0-9_.-]+)/i)?.[1] || null;
}

function fallbackIdeas(lead: Record<string, unknown>, socialLinks: Record<string, string>) {
  const category = String(lead.category || "negócio local");
  const businessName = String(lead.business_name || "empresa");
  return {
    positioning: `${businessName} como a escolha local mais prática e confiável para quem busca ${category}, com contato rápido pelo WhatsApp.`,
    hero: `Headline forte com promessa clara, prova de atendimento local e CTA principal para conversar agora no WhatsApp.`,
    sections: ["Hero com CTA", "Serviços principais", "Antes/depois ou benefícios", "Diferenciais locais", "Prova social", "FAQ", "Contato rápido"],
    ctas: ["Chamar no WhatsApp", "Solicitar orçamento", "Ver localização no mapa"],
    socialProof: ["Avaliações do Google", "Tempo de mercado", "Atendimento na região", socialLinks.instagram ? "Presença no Instagram" : "Depoimentos de clientes"],
    differentiators: ["Resposta rápida", "Design premium", "SEO local", "Página focada em conversão", "Mensagem pronta para WhatsApp"],
    palette: "Contraste forte, fundo claro premium, detalhes em verde/lime, tipografia grande e cards orgânicos inspirados em sites modernos como spylt.com.",
    whatsappMessage: `Olá, tudo bem? Vi a ${businessName} e preparei uma ideia de site moderno para gerar mais contatos pelo WhatsApp. Posso te mostrar?`,
  };
}

async function generateWithGemini(prompt: string, model: string, temperature: number) {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return null;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature, responseMimeType: "application/json" },
    }),
  });
  if (!response.ok) return null;
  const payload = await response.json();
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return extractJson(text);
}

serve(async (req) => {
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const auth = req.headers.get("Authorization") || "";
    const { data: { user } } = await supabase.auth.getUser(auth.replace("Bearer ", ""));
    if (!user) return new Response("Unauthorized", { status: 401 });

    const { lead_id } = await req.json();
    const { data: lead, error } = await supabase.from("leads").select("*").eq("id", lead_id).eq("user_id", user.id).single();
    if (error || !lead) return Response.json({ error: "Lead not found" }, { status: 404 });
    const { data: settings } = await supabase.from("agency_settings").select("*").eq("user_id", user.id).maybeSingle();
    const { data: existing } = await supabase.from("lead_enrichments").select("*").eq("lead_id", lead_id).eq("user_id", user.id).maybeSingle();

    let title = null;
    let metaDescription = null;
    const socialLinks: Record<string, string> = {};
    let html = "";

    if (lead.website) {
      html = await fetch(lead.website, { redirect: "follow" }).then((r) => r.text()).catch(() => "");
      title = html.match(/<title[^>]*>(.*?)<\/title>/i)?.[1]?.trim() || null;
      metaDescription = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)/i)?.[1] || null;
      const instagram = html.match(/https?:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_.-]+/i)?.[0];
      const facebook = html.match(/https?:\/\/(www\.)?facebook\.com\/[A-Za-z0-9_.-]+/i)?.[0];
      const whatsapp = html.match(/https?:\/\/(wa\.me|api\.whatsapp\.com)\/[^"'\s<]+/i)?.[0];
      if (instagram) socialLinks.instagram = instagram;
      if (facebook) socialLinks.facebook = facebook;
      if (whatsapp) socialLinks.whatsapp = whatsapp;
    }

    const emails = unique(html.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []);
    const phones = unique(html.match(/(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?(?:9?\d{4})[-.\s]?\d{4}/g) || []);
    const instagramProfileUrl = existing?.instagram_profile_url || socialLinks.instagram || null;
    const instagramUsername = existing?.instagram_username || usernameFromInstagram(instagramProfileUrl || undefined);
    const detectedResponsiblePhone = existing?.responsible_phone || phones[0] || lead.phone || null;
    const detectedResponsibleEmail = existing?.responsible_email || emails[0] || null;
    const score = Math.min(100, Math.max(0, (lead.website ? 35 : 80) + (lead.phone ? 8 : 0) + (lead.rating ? Number(lead.rating) * 2 : 0) + (lead.user_rating_count > 50 ? 8 : 0)));
    const fallbackDiagnosis = lead.website ? "O negócio possui site, mas existe oportunidade para melhorar copy, CTA, SEO local, velocidade de decisão e conversão via WhatsApp." : "O negócio aparenta não ter site informado no Google, indicando alta oportunidade para uma landing page moderna focada em WhatsApp.";
    const aiPrompt = [
      settings?.lead_enrichment_prompt || DEFAULT_LEAD_ENRICHMENT_PROMPT,
      settings?.site_idea_prompt || DEFAULT_SITE_IDEA_PROMPT,
      "Responda somente JSON válido com as chaves ai_diagnosis e site_ideas_json.",
      "site_ideas_json deve conter positioning, hero, sections, ctas, socialProof, differentiators, palette e whatsappMessage.",
      `Lead: ${JSON.stringify({ business_name: lead.business_name, category: lead.category, address: lead.formatted_address, phone: lead.phone, website: lead.website, rating: lead.rating, user_rating_count: lead.user_rating_count, title, metaDescription, socialLinks, emails, phones, instagramProfileUrl, manual_notes: existing?.manual_notes })}`,
      `Tom da marca: ${settings?.brand_tone || "moderno, direto, premium e consultivo"}`,
      `Referência visual: ${settings?.design_reference_url || "https://www.spylt.com/"}`,
    ].join("\n\n");
    const ai = await generateWithGemini(aiPrompt, settings?.ai_model || "gemini-1.5-flash", Number(settings?.ai_temperature ?? 0.7)).catch(() => null);
    const siteIdeas = ai?.site_ideas_json || fallbackIdeas(lead, socialLinks);
    const diagnosis = ai?.ai_diagnosis || fallbackDiagnosis;
    const rawSummary = {
      has_site: Boolean(lead.website),
      title,
      meta_description: metaDescription,
      social_links: socialLinks,
      emails,
      phones,
      instagram_profile_url: instagramProfileUrl,
      instagram_username: instagramUsername,
      source: { google_places: true, website_html: Boolean(html), gemini: Boolean(ai) },
    };

    await supabase.from("lead_enrichments").upsert({
      user_id: user.id,
      lead_id,
      title,
      meta_description: metaDescription,
      social_links: socialLinks,
      ai_diagnosis: diagnosis,
      raw_summary: rawSummary,
      instagram_profile_url: instagramProfileUrl,
      instagram_username: instagramUsername,
      responsible_phone: detectedResponsiblePhone,
      responsible_email: detectedResponsibleEmail,
      site_ideas_json: siteIdeas,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id,lead_id" });
    await supabase.from("leads").update({ opportunity_score: Math.round(score), has_instagram: Boolean(instagramProfileUrl) }).eq("id", lead_id).eq("user_id", user.id);
    await supabase.from("execution_logs").insert({ user_id: user.id, function_name: "enrich-lead", status: "success", input: { lead_id }, output: { score, gemini: Boolean(ai) } });

    return Response.json({ score, diagnosis, site_ideas_json: siteIdeas });
  } catch (error) {
    await supabase.from("execution_logs").insert({ function_name: "enrich-lead", status: "error", error_message: String(error) });
    return Response.json({ error: String(error) }, { status: 500 });
  }
});
