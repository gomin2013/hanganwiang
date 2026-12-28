-- Employer "My account" lists, used only to pre-fill the post form (the listing keeps its own copy):
-- branches = other places besides the main one in name/district/subdistrict/lat/lng (main + 4 = 5 at most);
-- contacts = up to 5 people to reach (name, phone, LINE, Messenger), the first is the default.
-- Private like the rest of the row (owner + admin). Shapes match the listing columns they fill.
create function public.valid_branches(v jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select jsonb_typeof(v) = 'array' and jsonb_array_length(v) <= 4
    and not exists (
      select 1 from jsonb_array_elements(v) b
      where jsonb_typeof(b) <> 'object'
         or char_length(coalesce(b->>'name', '')) not between 1 and 120
         or char_length(coalesce(b->>'district', '')) > 40
         or char_length(coalesce(b->>'subdistrict', '')) > 40
         or coalesce(jsonb_typeof(b->'lat'), 'null') not in ('null', 'number')
         or coalesce(jsonb_typeof(b->'lng'), 'null') not in ('null', 'number')
         or (coalesce(jsonb_typeof(b->'lat'), 'null') = 'number') <> (coalesce(jsonb_typeof(b->'lng'), 'null') = 'number')
         or (jsonb_typeof(b->'lat') = 'number'
             and not ((b->>'lat')::double precision between 19 and 20.7 and (b->>'lng')::double precision between 99.2 and 100.8))
         or (select count(*) from jsonb_object_keys(b) k where k not in ('name', 'district', 'subdistrict', 'lat', 'lng')) > 0)
$$;
create function public.valid_contacts(v jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select jsonb_typeof(v) = 'array' and jsonb_array_length(v) <= 5
    and not exists (
      select 1 from jsonb_array_elements(v) c
      where jsonb_typeof(c) <> 'object'
         or char_length(coalesce(c->>'name', '')) > 80
         or coalesce(c->>'phone', '') !~ '^\+?[0-9][0-9 -]{7,14}$'
         or (c->>'line' is not null and not public.valid_line(c->>'line'))
         or (c->>'messenger' is not null and not public.valid_messenger(c->>'messenger'))
         or (select count(*) from jsonb_object_keys(c) k where k not in ('name', 'phone', 'line', 'messenger')) > 0)
$$;

alter table public.businesses
  add column branches jsonb not null default '[]' constraint businesses_branches_check check (public.valid_branches(branches)),
  add column contacts jsonb not null default '[]' constraint businesses_contacts_check check (public.valid_contacts(contacts));
-- select / insert / update: the table grant to authenticated already covers new columns.
