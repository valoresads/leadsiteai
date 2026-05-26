"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_LEAD_ENRICHMENT_PROMPT = "Analise o lead como uma oportunidade comercial para criação de site. Identifique maturidade digital, presença social, problemas de conversão, oportunidades de WhatsApp e argumentos para abordagem consultiva.";
const DEFAULT_SITE_IDEA_PROMPT = "Crie ideias de landing page moderna para o lead, com posicionamento, hero section, seções, CTAs, prova social, diferenciais, paleta e argumentos de conversão.";
const DEFAULT_LOVABLE_PROMPT_TEMPLATE = "Crie uma landing page premium, moderna, energética e altamente visual para {{lead_name}}, inspirada na ousadia estrutural e impacto visual de {{design_reference_url}}, sem copiar marca, textos ou assets. Use layout com hero forte, tipografia grande, cards orgânicos, CTAs para WhatsApp, seções de serviços, diferenciais, prova social e FAQ. O objetivo é transformar visitantes em conversas comerciais.";

async function getUserContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  return { supabase, userId: user.id };
}

function textValue(formData: FormData, name: string, fallback = "") {
  return String(formData.get(name) || fallback);
}

function numberValue(formData: FormData, name: string, fallback: number) {
  const value = Number(formData.get(name));
  return Number.isFinite(value) ? value : fallback;
}

function nullableNumberValue(formData: FormData, name: string) {
  const raw = formData.get(name);
  if (raw === null || raw === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] || "");
}

export async function createCampaign(formData: FormData) {
  const { supabase, userId } = await getUserContext();
  const category = String(formData.get("category"));
  const city = String(formData.get("city"));
  const state = String(formData.get("state"));
  const radius = Number(formData.get("radius"));
  const maxResults = Number(formData.get("max_results"));
  const { data, error } = await supabase
    .from("search_campaigns")
    .insert({
      user_id: userId,
      category,
      city,
      state,
      radius,
      max_results: maxResults,
      status: "running",
      filters: { mode: formData.get("filter") },
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  const { error: functionError } = await supabase.functions.invoke("search-places", {
    body: {
      campaign_id: data.id,
      category,
      city,
      state,
      radius,
      max_results: maxResults,
    },
  });
  await supabase
    .from("search_campaigns")
    .update({ status: functionError ? "error" : "completed" })
    .eq("id", data.id)
    .eq("user_id", userId);
  redirect("/leads");
}

export async function enrichLead(formData: FormData) {
  const { supabase } = await getUserContext();
  const leadId = String(formData.get("lead_id"));
  const { error } = await supabase.functions.invoke("enrich-lead", {
    body: { lead_id: leadId },
  });
  if (error) throw new Error(error.message);
  revalidatePath("/leads/" + leadId);
}

export async function saveSettings(formData: FormData) {
  const { supabase, userId } = await getUserContext();
  const payload = {
    user_id: userId,
    agency_name: textValue(formData, "agency_name"),
    logo_url: textValue(formData, "logo_url"),
    commercial_whatsapp: textValue(formData, "commercial_whatsapp"),
    base_domain: textValue(formData, "base_domain"),
    ai_model_preference: textValue(formData, "ai_model_preference", "gemini"),
    ai_provider: textValue(formData, "ai_provider", "gemini"),
    ai_model: textValue(formData, "ai_model", "gemini-1.5-flash"),
    ai_temperature: numberValue(formData, "ai_temperature", 0.7),
    lead_enrichment_prompt: textValue(formData, "lead_enrichment_prompt", DEFAULT_LEAD_ENRICHMENT_PROMPT),
    site_idea_prompt: textValue(formData, "site_idea_prompt", DEFAULT_SITE_IDEA_PROMPT),
    lovable_prompt_template: textValue(formData, "lovable_prompt_template", DEFAULT_LOVABLE_PROMPT_TEMPLATE),
    lovable_webhook_url: textValue(formData, "lovable_webhook_url"),
    lovable_webhook_secret: textValue(formData, "lovable_webhook_secret"),
    brand_tone: textValue(formData, "brand_tone", "moderno, direto, premium e consultivo"),
    design_reference_url: textValue(formData, "design_reference_url", "https://www.spylt.com/"),
  };

  const { error } = await supabase.from("agency_settings").upsert(payload, { onConflict: "user_id" });
  if (error) throw new Error(error.message);
  revalidatePath("/settings");
}

export async function saveLeadManualInfo(formData: FormData) {
  const { supabase, userId } = await getUserContext();
  const leadId = textValue(formData, "lead_id");
  const payload = {
    user_id: userId,
    lead_id: leadId,
    instagram_profile_url: textValue(formData, "instagram_profile_url"),
    instagram_username: textValue(formData, "instagram_username"),
    instagram_bio: textValue(formData, "instagram_bio"),
    instagram_followers: nullableNumberValue(formData, "instagram_followers"),
    instagram_posts_count: nullableNumberValue(formData, "instagram_posts_count"),
    instagram_external_url: textValue(formData, "instagram_external_url"),
    responsible_name: textValue(formData, "responsible_name"),
    responsible_role: textValue(formData, "responsible_role"),
    responsible_phone: textValue(formData, "responsible_phone"),
    responsible_email: textValue(formData, "responsible_email"),
    manual_notes: textValue(formData, "manual_notes"),
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("lead_enrichments").upsert(payload, { onConflict: "user_id,lead_id" });
  if (error) throw new Error(error.message);
  revalidatePath("/leads/" + leadId);
}

export async function generateLovablePrompt(formData: FormData) {
  const { supabase, userId } = await getUserContext();
  const leadId = textValue(formData, "lead_id");
  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .eq("user_id", userId)
    .single();
  if (leadError || !lead) throw new Error("Lead não encontrado");

  const { data: enrichment } = await supabase
    .from("lead_enrichments")
    .select("*")
    .eq("lead_id", leadId)
    .eq("user_id", userId)
    .maybeSingle();
  const { data: settings } = await supabase
    .from("agency_settings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  const designReferenceUrl = settings?.design_reference_url || "https://www.spylt.com/";
  const template = settings?.lovable_prompt_template || DEFAULT_LOVABLE_PROMPT_TEMPLATE;
  const instagram = enrichment?.instagram_profile_url || enrichment?.social_links?.instagram || "";
  const responsible = enrichment?.responsible_name || "responsável comercial";
  const siteIdeas = enrichment?.site_ideas_json || {};
  const prompt = [
    fillTemplate(template, {
      lead_name: lead.business_name || "",
      category: lead.category || "",
      address: lead.formatted_address || "",
      phone: lead.phone || "",
      website: lead.website || "",
      rating: lead.rating ? String(lead.rating) : "",
      instagram,
      responsible_name: responsible,
      design_reference_url: designReferenceUrl,
    }),
    "",
    "Dados do lead:",
    `- Nome: ${lead.business_name}`,
    `- Segmento: ${lead.category || "não informado"}`,
    `- Endereço: ${lead.formatted_address || "não informado"}`,
    `- Telefone: ${lead.phone || "não informado"}`,
    `- Site atual: ${lead.website || "não informado"}`,
    `- Instagram: ${instagram || "não informado"}`,
    `- Responsável: ${responsible}`,
    "",
    "Diagnóstico e ideias:",
    enrichment?.ai_diagnosis || "Gerar diagnóstico com base nos dados disponíveis.",
    "",
    "Ideias estruturadas em JSON:",
    JSON.stringify(siteIdeas, null, 2),
    "",
    "Requisitos de design:",
    `- Referência visual: ${designReferenceUrl}`,
    "- Criar uma experiência moderna, responsiva, premium e memorável.",
    "- Usar seções com movimento visual, cards arredondados, contraste forte, CTAs claros e foco em WhatsApp.",
    "- Não copiar textos, imagens, marca ou assets da referência; usar apenas como direção estética.",
  ].join("\n");

  const payload = {
    source: "leadsite-ai",
    lead_id: leadId,
    prompt,
    design_reference_url: designReferenceUrl,
    lead: {
      business_name: lead.business_name,
      category: lead.category,
      address: lead.formatted_address,
      phone: lead.phone,
      website: lead.website,
      google_maps_url: lead.google_maps_url,
      rating: lead.rating,
      user_rating_count: lead.user_rating_count,
    },
    enrichment: {
      responsible_name: enrichment?.responsible_name,
      responsible_role: enrichment?.responsible_role,
      responsible_phone: enrichment?.responsible_phone,
      responsible_email: enrichment?.responsible_email,
      instagram_profile_url: enrichment?.instagram_profile_url,
      instagram_username: enrichment?.instagram_username,
      instagram_bio: enrichment?.instagram_bio,
      site_ideas_json: siteIdeas,
      ai_diagnosis: enrichment?.ai_diagnosis,
    },
  };

  let lovableStatus = settings?.lovable_webhook_url ? "sending" : "ready";
  let lovableResponse: unknown = {};

  if (settings?.lovable_webhook_url) {
    try {
      const response = await fetch(settings.lovable_webhook_url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(settings.lovable_webhook_secret ? { Authorization: `Bearer ${settings.lovable_webhook_secret}`, "X-LeadSite-Secret": settings.lovable_webhook_secret } : {}),
        },
        body: JSON.stringify(payload),
      });
      const text = await response.text();
      try {
        lovableResponse = JSON.parse(text);
      } catch {
        lovableResponse = { body: text };
      }
      lovableStatus = response.ok ? "sent" : "error";
    } catch (error) {
      lovableStatus = "error";
      lovableResponse = { error: String(error) };
    }
  }

  const { error } = await supabase.from("lead_enrichments").upsert({
    user_id: userId,
    lead_id: leadId,
    lovable_prompt: prompt,
    lovable_payload_json: payload,
    lovable_status: lovableStatus,
    lovable_response_json: lovableResponse,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,lead_id" });
  if (error) throw new Error(error.message);
  revalidatePath("/leads/" + leadId);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
