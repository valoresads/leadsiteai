export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Campaign = {
  id: string;
  user_id: string;
  category: string;
  city: string;
  state: string;
  radius: number;
  max_results: number;
  status: string;
  filters: Json | null;
  created_at: string;
};

export type Lead = {
  id: string;
  user_id: string;
  campaign_id: string | null;
  place_id: string;
  business_name: string;
  category: string | null;
  formatted_address: string | null;
  phone: string | null;
  website: string | null;
  google_maps_url: string | null;
  rating: number | null;
  user_rating_count: number | null;
  business_status: string | null;
  has_website: boolean;
  has_phone: boolean;
  has_instagram: boolean;
  opportunity_score: number;
  created_at: string;
};

export type GeneratedSite = {
  id: string;
  user_id: string;
  lead_id: string;
  slug: string;
  headline: string;
  subheadline: string;
  theme_json: Json;
  sections_json: Json;
  seo_title: string | null;
  seo_description: string | null;
  whatsapp_message: string;
  preview_url: string | null;
  status: string;
  created_at: string;
};
