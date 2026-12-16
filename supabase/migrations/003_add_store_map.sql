alter table public.store_settings
  add column if not exists maps_url text not null default '',
  add column if not exists maps_embed_url text not null default '';

create or replace function public.srv_update_store_settings(
  p_secret text,
  p_payload jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.store_settings;
begin
  perform private.assert_backend_secret(p_secret);

  update public.store_settings
  set store_name = coalesce(nullif(trim(p_payload->>'store_name'), ''), store_name),
      city = coalesce(nullif(trim(p_payload->>'city'), ''), city),
      store_address = coalesce(nullif(trim(p_payload->>'store_address'), ''), store_address),
      announcement_bar_text = coalesce(nullif(trim(p_payload->>'announcement_bar_text'), ''), announcement_bar_text),
      whatsapp_number = coalesce(nullif(regexp_replace(coalesce(p_payload->>'whatsapp_number', ''), '[^0-9]', '', 'g'), ''), whatsapp_number),
      whatsapp_default_message = coalesce(nullif(trim(p_payload->>'whatsapp_default_message'), ''), whatsapp_default_message),
      social_links = case
        when p_payload ? 'social_links' and jsonb_typeof(p_payload->'social_links') = 'array'
          then p_payload->'social_links'
        else social_links
      end,
      maps_url = case
        when p_payload ? 'maps_url'
          then trim(coalesce(p_payload->>'maps_url', ''))
        else maps_url
      end,
      maps_embed_url = case
        when p_payload ? 'maps_embed_url'
          then trim(coalesce(p_payload->>'maps_embed_url', ''))
        else maps_embed_url
      end,
      updated_at = now()
  where id = 1
  returning * into v_row;

  return to_jsonb(v_row);
end;
$$;
