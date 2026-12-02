CREATE TABLE public.ai_daily_usage (
  user_id uuid NOT NULL,
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  feature text NOT NULL,
  count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day, feature)
);
GRANT ALL ON public.ai_daily_usage TO service_role;
ALTER TABLE public.ai_daily_usage ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.claim_ai_usage(_feature text, _limit integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); n integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
  INSERT INTO public.ai_daily_usage(user_id, day, feature, count)
  VALUES (uid, (now() AT TIME ZONE 'utc')::date, _feature, 1)
  ON CONFLICT (user_id, day, feature) DO UPDATE SET count = ai_daily_usage.count + 1
  WHERE ai_daily_usage.count < _limit
  RETURNING count INTO n;
  RETURN COALESCE(n, -1);
END $$;
REVOKE ALL ON FUNCTION public.claim_ai_usage(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_ai_usage(text, integer) TO authenticated;