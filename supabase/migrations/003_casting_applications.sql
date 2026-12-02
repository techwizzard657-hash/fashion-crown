-- ============================================================
-- Fashion Crown Kenya — Contender Applications & Casting Mode
-- Supabase PostgreSQL Migration (003_casting_applications.sql)
-- ============================================================

-- 1. Applications table for public casting drive
CREATE TABLE IF NOT EXISTS applications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    competition_id UUID REFERENCES competitions(id) ON DELETE SET NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    city TEXT,
    social_handle TEXT,
    why_compete TEXT NOT NULL,
    photo_url TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_created_at ON applications(created_at DESC);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Public can submit applications (anon + authenticated), but CANNOT read other applicants' data
DROP POLICY IF EXISTS "applications_public_insert" ON applications;
CREATE POLICY "applications_public_insert"
    ON applications FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "applications_admin_select" ON applications;
CREATE POLICY "applications_admin_select"
    ON applications FOR SELECT
    TO authenticated
    USING (auth.jwt() ->> 'role' = 'authenticated' OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "applications_admin_update" ON applications;
CREATE POLICY "applications_admin_update"
    ON applications FOR UPDATE
    TO authenticated
    USING (auth.jwt() ->> 'role' = 'authenticated' OR auth.role() = 'service_role')
    WITH CHECK (auth.jwt() ->> 'role' = 'authenticated' OR auth.role() = 'service_role');

DROP POLICY IF EXISTS "applications_admin_delete" ON applications;
CREATE POLICY "applications_admin_delete"
    ON applications FOR DELETE
    TO authenticated
    USING (auth.jwt() ->> 'role' = 'authenticated' OR auth.role() = 'service_role');

GRANT INSERT ON public.applications TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.applications TO authenticated;
GRANT ALL ON public.applications TO service_role;

-- 2. Storage bucket for public contender application photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('application-photos', 'application-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "application_photos_public_view" ON storage.objects;
CREATE POLICY "application_photos_public_view"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'application-photos');

DROP POLICY IF EXISTS "application_photos_public_upload" ON storage.objects;
CREATE POLICY "application_photos_public_upload"
    ON storage.objects FOR INSERT
    TO anon, authenticated
    WITH CHECK (bucket_id = 'application-photos');

-- 3. Remove all sample contestants & pause competition voting until finalists are signed
DELETE FROM contestants;

UPDATE competitions
SET status = 'upcoming'
WHERE id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
