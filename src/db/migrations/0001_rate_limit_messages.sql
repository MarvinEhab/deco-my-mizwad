-- Custom SQL migration file, put your code below! --
CREATE OR REPLACE FUNCTION public.add_manger_message_rate_limited(
  input_manger_id uuid,
  input_sender_name text,
  input_body text,
  input_decoration text,
  input_ip_hash text
) RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SET search_path = pg_catalog, public
AS $rate_limit$
DECLARE
  created_message_id uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(
    hashtextextended(input_manger_id::text || ':' || input_ip_hash, 0)
  );

  IF (
    SELECT count(*)
    FROM public.messages
    WHERE manger_id = input_manger_id
      AND ip_hash = input_ip_hash
      AND created_at >= now() - interval '1 hour'
  ) >= 20 THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.messages (manger_id, sender_name, body, decoration, ip_hash)
  VALUES (input_manger_id, input_sender_name, input_body, input_decoration, input_ip_hash)
  RETURNING id INTO created_message_id;

  RETURN created_message_id;
END;
$rate_limit$;
