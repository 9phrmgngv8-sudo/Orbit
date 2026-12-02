CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role text NOT NULL CHECK (role IN ('business_owner')), UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_role_read ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
INSERT INTO public.user_roles (user_id, role) SELECT id, 'business_owner' FROM auth.users WHERE id = '0b1ad5a9-55d2-4061-9855-2a5694177c54'::uuid ON CONFLICT DO NOTHING;
CREATE FUNCTION public.business_signup_counts() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'business_owner') THEN RAISE EXCEPTION 'Forbidden'; END IF; RETURN (SELECT jsonb_build_object('total', count(*), 'confirmed', count(*) FILTER (WHERE email_confirmed_at IS NOT NULL), 'last30Days', count(*) FILTER (WHERE created_at >= now() - interval '30 days')) FROM auth.users); END; $$;
REVOKE ALL ON FUNCTION public.business_signup_counts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.business_signup_counts() TO authenticated;