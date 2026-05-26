create policy "public can read leads for published previews"
on public.leads
for select
using (
  exists (
    select 1
    from public.generated_sites
    where generated_sites.lead_id = leads.id
      and generated_sites.status = 'published'
  )
);
