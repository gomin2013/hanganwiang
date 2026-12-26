-- The `contact` Edge Function inserts guest tickets as service_role, which has no default grant on this table.
grant insert (from_role, topic, detail, contact) on public.tickets to service_role;
