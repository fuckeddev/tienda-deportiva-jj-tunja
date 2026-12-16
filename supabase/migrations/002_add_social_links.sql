alter table public.store_settings
  add column if not exists social_links jsonb not null default '[]'::jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'store_settings_social_links_is_array'
  ) then
    alter table public.store_settings
      add constraint store_settings_social_links_is_array
      check (jsonb_typeof(social_links) = 'array');
  end if;
end
$$;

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
      updated_at = now()
  where id = 1
  returning * into v_row;

  return to_jsonb(v_row);
end;
$$;
