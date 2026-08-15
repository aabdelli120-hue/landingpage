-- Credit mutations are server-only (service role). Users must not refund themselves.

revoke execute on function public.reserve_generation_credits(uuid, uuid, integer) from public, anon, authenticated;
grant execute on function public.reserve_generation_credits(uuid, uuid, integer) to service_role;

revoke execute on function public.commit_generation_credits(uuid, uuid) from public, anon, authenticated;
grant execute on function public.commit_generation_credits(uuid, uuid) to service_role;

revoke execute on function public.refund_generation_credits(uuid, uuid) from public, anon, authenticated;
grant execute on function public.refund_generation_credits(uuid, uuid) to service_role;

revoke execute on function public.grant_credits(uuid, integer, public.credit_transaction_type, text, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.grant_credits(uuid, integer, public.credit_transaction_type, text, uuid, jsonb) to service_role;
