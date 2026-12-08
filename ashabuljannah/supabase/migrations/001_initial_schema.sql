-- ============================================================================
-- Ashabul Jannah — Tahap 1: Skema Database & Keamanan (RLS)
-- Target: Supabase PostgreSQL
-- Jalankan satu kali pada project Supabase yang masih kosong.
-- Tidak membuat akun admin dan tidak memasukkan data sholawat.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. KATEGORI
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id          text PRIMARY KEY CHECK (char_length(btrim(id)) > 0),
  slug        text NOT NULL UNIQUE
              CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text NOT NULL CHECK (char_length(btrim(name)) > 0),
  description text NOT NULL DEFAULT '',
  sort_order  integer NOT NULL DEFAULT 999,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_sort_order
  ON public.categories (sort_order ASC, name ASC);

-- ============================================================================
-- 2. SHOLAWAT
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.sholawat (
  id                 text PRIMARY KEY
                     DEFAULT ('sh-' || gen_random_uuid()::text)
                     CHECK (char_length(btrim(id)) > 0),
  slug               text NOT NULL UNIQUE
                     CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title              text NOT NULL CHECK (char_length(btrim(title)) > 0),
  aliases            text[] NOT NULL DEFAULT '{}',
  description        text NOT NULL DEFAULT '',
  keywords           text[] NOT NULL DEFAULT '{}',
  lyrics_arabic      text[] NOT NULL
                     CHECK (cardinality(lyrics_arabic) > 0),
  lyrics_latin       text[] NOT NULL DEFAULT '{}',
  lyrics_translation text[] NOT NULL DEFAULT '{}',
  sources            jsonb NOT NULL DEFAULT '[]'::jsonb,
  notes              text NOT NULL DEFAULT '',
  is_popular         boolean NOT NULL DEFAULT false,
  is_recommended     boolean NOT NULL DEFAULT false,
  content_status     text NOT NULL DEFAULT 'draft'
                     CHECK (
                       content_status IN
                       ('draft', 'needs-review', 'reviewed', 'published')
                     ),
  added_at           date NOT NULL DEFAULT CURRENT_DATE,
  updated_at         timestamptz NOT NULL DEFAULT now(),
  created_by         uuid REFERENCES auth.users(id) ON DELETE SET NULL,

  -- CHECK lintas kolom harus diletakkan sebagai table constraint.
  CONSTRAINT sholawat_sources_valid CHECK (
    CASE
      WHEN jsonb_typeof(sources) = 'array' THEN
        content_status <> 'published' OR jsonb_array_length(sources) > 0
      ELSE false
    END
  )
);

CREATE INDEX IF NOT EXISTS idx_sholawat_status_added
  ON public.sholawat (content_status, added_at DESC);

CREATE INDEX IF NOT EXISTS idx_sholawat_popular
  ON public.sholawat (is_popular)
  WHERE is_popular = true;

-- ============================================================================
-- 3. RELASI MANY-TO-MANY
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.sholawat_categories (
  sholawat_id text NOT NULL
    REFERENCES public.sholawat(id) ON DELETE CASCADE,
  category_id text NOT NULL
    REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (sholawat_id, category_id)
);

CREATE INDEX IF NOT EXISTS idx_sholawat_categories_category_id
  ON public.sholawat_categories (category_id);

-- ============================================================================
-- 4. DAFTAR ADMIN
-- Baris admin ditambahkan manual oleh pemilik project melalui SQL Editor.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id    uuid PRIMARY KEY
             REFERENCES auth.users(id) ON DELETE CASCADE,
  email      text NOT NULL UNIQUE
             CHECK (char_length(btrim(email)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================================
-- 5. FUNGSI & TRIGGER
-- ============================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_sholawat_updated_at ON public.sholawat;
CREATE TRIGGER trg_sholawat_updated_at
  BEFORE UPDATE ON public.sholawat
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- SECURITY DEFINER memungkinkan fungsi memeriksa admin_users tanpa
-- terkena RLS milik pemanggil. search_path dikosongkan dan objek
-- direferensikan dengan nama schema lengkap.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
SET row_security = off
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN false
    ELSE EXISTS (
      SELECT 1
      FROM public.admin_users AS au
      WHERE au.user_id = auth.uid()
    )
  END;
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ============================================================================
-- 6. PRIVILEGE DATABASE (RLS TETAP MENJADI PEMBATAS BARIS)
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON TABLE public.categories
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.sholawat
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.sholawat_categories
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.admin_users
  FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.categories TO authenticated;

GRANT SELECT ON TABLE public.sholawat TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.sholawat TO authenticated;

GRANT SELECT ON TABLE public.sholawat_categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.sholawat_categories TO authenticated;

GRANT SELECT ON TABLE public.admin_users TO authenticated;

-- ============================================================================
-- 7. AKTIFKAN RLS
-- ============================================================================
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sholawat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sholawat_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 8. RLS: ADMIN_USERS
-- User hanya dapat membaca baris admin miliknya sendiri.
-- Tidak ada policy INSERT/UPDATE/DELETE untuk client.
-- ============================================================================
DROP POLICY IF EXISTS "Admin dapat membaca status dirinya sendiri"
  ON public.admin_users;

CREATE POLICY "Admin dapat membaca status dirinya sendiri"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================================
-- 9. RLS: CATEGORIES
-- ============================================================================
DROP POLICY IF EXISTS "Publik dapat membaca kategori"
  ON public.categories;
CREATE POLICY "Publik dapat membaca kategori"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin dapat menambah kategori"
  ON public.categories;
CREATE POLICY "Admin dapat menambah kategori"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin dapat mengubah kategori"
  ON public.categories;
CREATE POLICY "Admin dapat mengubah kategori"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin dapat menghapus kategori"
  ON public.categories;
CREATE POLICY "Admin dapat menghapus kategori"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- 10. RLS: SHOLAWAT
-- ============================================================================
DROP POLICY IF EXISTS "Publik hanya dapat membaca sholawat published"
  ON public.sholawat;
CREATE POLICY "Publik hanya dapat membaca sholawat published"
  ON public.sholawat
  FOR SELECT
  TO anon, authenticated
  USING (content_status = 'published');

DROP POLICY IF EXISTS "Admin dapat membaca seluruh status sholawat"
  ON public.sholawat;
CREATE POLICY "Admin dapat membaca seluruh status sholawat"
  ON public.sholawat
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin dapat menambah sholawat"
  ON public.sholawat;
CREATE POLICY "Admin dapat menambah sholawat"
  ON public.sholawat
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin dapat mengubah sholawat"
  ON public.sholawat;
CREATE POLICY "Admin dapat mengubah sholawat"
  ON public.sholawat
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin dapat menghapus sholawat"
  ON public.sholawat;
CREATE POLICY "Admin dapat menghapus sholawat"
  ON public.sholawat
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- 11. RLS: SHOLAWAT_CATEGORIES
-- Publik hanya melihat relasi milik sholawat published.
-- Admin dapat melihat dan mengelola seluruh relasi.
-- ============================================================================
DROP POLICY IF EXISTS "Publik dapat membaca relasi kategori untuk sholawat published"
  ON public.sholawat_categories;
DROP POLICY IF EXISTS "Publik dapat membaca relasi kategori sholawat published"
  ON public.sholawat_categories;

CREATE POLICY "Publik dapat membaca relasi kategori sholawat published"
  ON public.sholawat_categories
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.sholawat AS s
      WHERE s.id = sholawat_id
        AND s.content_status = 'published'
    )
  );

DROP POLICY IF EXISTS "Admin dapat membaca seluruh relasi sholawat_categories"
  ON public.sholawat_categories;
CREATE POLICY "Admin dapat membaca seluruh relasi sholawat_categories"
  ON public.sholawat_categories
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin dapat menambah relasi sholawat_categories"
  ON public.sholawat_categories;
CREATE POLICY "Admin dapat menambah relasi sholawat_categories"
  ON public.sholawat_categories
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin dapat mengubah relasi sholawat_categories"
  ON public.sholawat_categories;
CREATE POLICY "Admin dapat mengubah relasi sholawat_categories"
  ON public.sholawat_categories
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin dapat menghapus relasi sholawat_categories"
  ON public.sholawat_categories;
CREATE POLICY "Admin dapat menghapus relasi sholawat_categories"
  ON public.sholawat_categories
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- SELESAI
-- Langkah berikutnya: buat user admin melalui Supabase Auth Dashboard,
-- lalu masukkan UUID user tersebut ke public.admin_users lewat SQL Editor.
-- ============================================================================