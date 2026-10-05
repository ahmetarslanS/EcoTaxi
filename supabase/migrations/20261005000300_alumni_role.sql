-- Graduates keep using the app with their alumni address. Separate migration: a new enum value
-- can't be used in the same transaction that adds it.
alter type public.user_role add value if not exists 'alumni';
