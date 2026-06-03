-- ════════════════════════════════════════════════════════════
-- YAKMT — Supabase to'liq sozlash skripti
-- Supabase Dashboard → SQL Editor da to'liq nusxa ko'chirib ishga tushiring
-- ════════════════════════════════════════════════════════════

-- 1. Fakultetlar jadvali
CREATE TABLE faculties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_uz TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Foydalanuvchi profillari
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  faculty_id UUID REFERENCES faculties(id),
  role TEXT NOT NULL CHECK (role IN ('admin', 'leader', 'viewer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Indikatorlar jadvali
CREATE TABLE indicators (
  id INTEGER PRIMARY KEY,
  name_uz TEXT NOT NULL,
  name_ru TEXT NOT NULL,
  category_uz TEXT NOT NULL,
  category_ru TEXT NOT NULL,
  max_score DECIMAL(5,1) NOT NULL,
  sort_order INTEGER NOT NULL
);

-- 4. Yuborishlar jadvali
CREATE TABLE submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  indicator_id INTEGER NOT NULL REFERENCES indicators(id),
  description TEXT NOT NULL,
  file_url TEXT,
  file_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_score DECIMAL(5,1) DEFAULT 0,
  admin_comment TEXT DEFAULT '',
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Audit log
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  target_id UUID,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ────────────────────────────────────────────────
-- FAKULTETLAR MA'LUMOTLARI
-- ────────────────────────────────────────────────
INSERT INTO faculties (name_uz, name_ru) VALUES
  ('Matematika va informatika', 'Математика и информатика'),
  ('Fizika va kimyo', 'Физика и химия'),
  ('Tabiiy fanlar', 'Естественные науки'),
  ('Gumanitar fanlar', 'Гуманитарные науки'),
  ('Pedagogika', 'Педагогика'),
  ('Maktabgacha ta''lim', 'Дошкольное образование'),
  ('Boshlang''ich ta''lim', 'Начальное образование'),
  ('Turizm', 'Туризм'),
  ('Jismoniy madaniyat', 'Физическая культура'),
  ('San''atshunoslik', 'Искусствоведение');

-- ────────────────────────────────────────────────
-- INDIKATORLAR MA'LUMOTLARI (16 ta)
-- ────────────────────────────────────────────────
INSERT INTO indicators (id, name_uz, name_ru, category_uz, category_ru, max_score, sort_order) VALUES
(1,  'Maxsus xona va kompyuter jihozlari',        'Специальная комната и компьютеры',              'O''quv-uslubiy',      'Учебно-методический',          7,   1),
(2,  'Akademiya faoliyatiga jalb qilinganlik',     'Вовлечённость студентов в академию',            'O''quv-uslubiy',      'Учебно-методический',          4,   2),
(3,  'Ochiq darslar soni (4+2 dasturi)',           'Открытые уроки (программа 4+2)',                'O''quv-uslubiy',      'Учебно-методический',          4,   3),
(4,  'Xorijiy til sertifikatlari (B1/B2/C1)',      'Сертификаты иностранного языка (B1/B2/C1)',     'O''quv-uslubiy',      'Учебно-методический',          10,  4),
(5,  'Web of Science / Scopus maqolalari',         'Статьи Web of Science / Scopus',                'Ilmiy-tadqiqot',      'Научно-исследовательский',     3,   5),
(6,  'OAK ro''yxatidagi jurnallarda maqola',       'Статьи в журналах ВАК',                         'Ilmiy-tadqiqot',      'Научно-исследовательский',     7,   6),
(7,  'Xalqaro konferensiya ishtiroki',             'Участие в международных конференциях',           'Ilmiy-tadqiqot',      'Научно-исследовательский',     5,   7),
(8,  'Monografiya va uslubiy qo''llanmalar',       'Монографии и методические пособия',             'Ilmiy-tadqiqot',      'Научно-исследовательский',     8,   8),
(9,  'Dastur va elektron bazalar guvohnomasi',     'Свидетельства на программы и БД',               'Ilmiy-tadqiqot',      'Научно-исследовательский',     2,   9),
(10, 'Mahalliy va xalqaro grantlar',               'Местные и международные гранты',                'Xalqaro hamkorlik',   'Международное сотрудничество', 18,  10),
(11, 'Olimpiada va sport musobaqalari',            'Олимпиады и спортивные соревнования',           'Xalqaro hamkorlik',   'Международное сотрудничество', 7,   11),
(12, 'O''qishdan tashqari faollik (to''garaklar)', 'Внеучебная активность (кружки)',                'Ma''naviy makon',     'Духовно-просветительский',     8,   12),
(13, 'OAV va ijtimoiy tarmoqlarda chiqishlar',     'Выступления в СМИ и соцсетях',                  'Ma''naviy makon',     'Духовно-просветительский',     4,   13),
(14, 'Ma''naviy-ma''rifiy diplom/sertifikatlar',   'Дипломы и сертификаты духовного содержания',    'Ma''naviy makon',     'Духовно-просветительский',     5,   14),
(15, 'Lider tashabbusi (seminar, tanlov, loyiha)', 'Инициатива лидера (семинар, конкурс, проект)',  'Ma''naviy makon',     'Духовно-просветительский',     6,   15),
(16, 'Volontyorlik faoliyati',                     'Волонтёрская деятельность',                     'Ma''naviy makon',     'Духовно-просветительский',     2,   16);

-- ────────────────────────────────────────────────
-- ROW LEVEL SECURITY (RLS)
-- ────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculties ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- MUHIM: rol tekshiruvi uchun SECURITY DEFINER funksiya.
-- Policy ichida to'g'ridan-to'g'ri "SELECT ... FROM profiles" yozsak,
-- profiles policy'si yana profiles ni so'raydi -> cheksiz rekursiya (42P17).
-- Bu funksiya RLS ni chetlab o'tadi va rekursiyani oldini oladi.
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (
  public.get_my_role() = 'admin'
);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can update all profiles" ON profiles FOR UPDATE USING (
  public.get_my_role() = 'admin'
);
CREATE POLICY "System can insert profiles" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Submissions policies
CREATE POLICY "Leaders can insert own submissions" ON submissions FOR INSERT WITH CHECK (
  auth.uid() = user_id AND public.get_my_role() = 'leader'
);
CREATE POLICY "Leaders can view own submissions" ON submissions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins and viewers can view all submissions" ON submissions FOR SELECT USING (
  public.get_my_role() IN ('admin', 'viewer')
);
CREATE POLICY "Admins can update submissions" ON submissions FOR UPDATE USING (
  public.get_my_role() = 'admin'
);

-- Public read for indicators and faculties
CREATE POLICY "Anyone can view indicators" ON indicators FOR SELECT USING (true);
CREATE POLICY "Anyone can view faculties" ON faculties FOR SELECT USING (true);

-- Audit log
CREATE POLICY "Admins can insert audit logs" ON audit_logs FOR INSERT WITH CHECK (
  public.get_my_role() = 'admin'
);
CREATE POLICY "Admins can view audit logs" ON audit_logs FOR SELECT USING (
  public.get_my_role() = 'admin'
);

-- ────────────────────────────────────────────────
-- TRIGGER: signup dan keyin avtomatik profil yaratish
-- ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Foydalanuvchi'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'viewer')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ────────────────────────────────────────────────
-- STORAGE: fayl yuklash uchun bucket
-- ────────────────────────────────────────────────
INSERT INTO storage.buckets (id, name, public) VALUES ('submissions', 'submissions', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Leaders can upload files" ON storage.objects FOR INSERT WITH CHECK (
  bucket_id = 'submissions' AND public.get_my_role() IN ('admin', 'leader')
);
CREATE POLICY "Authenticated users can view files" ON storage.objects FOR SELECT USING (
  bucket_id = 'submissions'
);
