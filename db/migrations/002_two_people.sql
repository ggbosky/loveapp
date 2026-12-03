-- Our Little World – dva lidé (Kája a Verča), Srdíčko, povzbuzení a Vzpomínky s fotkami.

-- Přihlášení: každá session patří jedné osobě.
ALTER TABLE admin_sessions ADD COLUMN IF NOT EXISTS person text NOT NULL DEFAULT 'kaja'
  CHECK (person IN ('kaja', 'verca'));

-- Kdo co přidal
ALTER TABLE notes ADD COLUMN IF NOT EXISTS author text NOT NULL DEFAULT 'kaja' CHECK (author IN ('kaja', 'verca'));
ALTER TABLE bucket_items ADD COLUMN IF NOT EXISTS author text NOT NULL DEFAULT 'kaja' CHECK (author IN ('kaja', 'verca'));
ALTER TABLE bucket_items ADD COLUMN IF NOT EXISTS done_by text CHECK (done_by IN ('kaja', 'verca'));
ALTER TABLE date_plans ADD COLUMN IF NOT EXISTS author text NOT NULL DEFAULT 'verca' CHECK (author IN ('kaja', 'verca'));

-- Srdíčko: místo, kde si člověk může "vylít srdíčko"; ten druhý může odpovědět.
CREATE TABLE IF NOT EXISTS heart_entries (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author        text NOT NULL CHECK (author IN ('kaja', 'verca')),
  mood          text,
  body          text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  reply         text CHECK (reply IS NULL OR char_length(reply) <= 2000),
  reply_author  text CHECK (reply_author IN ('kaja', 'verca')),
  replied_at    timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS heart_entries_created_idx ON heart_entries (created_at DESC);

-- Povzbuzení na horší dny (napíše je jeden pro druhého předem).
CREATE TABLE IF NOT EXISTS comfort_messages (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author      text NOT NULL CHECK (author IN ('kaja', 'verca')),
  body        text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Vzpomínky s fotkou (zmenšená fotka se ukládá přímo do DB, max ~3 MB).
CREATE TABLE IF NOT EXISTS memories (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author       text NOT NULL CHECK (author IN ('kaja', 'verca')),
  title        text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  body         text CHECK (body IS NULL OR char_length(body) <= 2000),
  memory_date  date,
  photo        bytea,
  photo_type   text CHECK (photo_type IS NULL OR photo_type IN ('image/jpeg', 'image/png', 'image/webp')),
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS memories_date_idx ON memories (memory_date DESC NULLS LAST, created_at DESC);

-- Nový úvodní vzkaz (jen pokud se původní výchozí text ještě neměnil).
UPDATE app_settings
SET value = 'Zlato, čas letí jako voda a brzy budeme slavit naše výročí, tak jsem vytvořil tuhle aplikaci, která ti bude pomáhat, když ti nebude nejlíp, kam budeš moct psát nějaké hezké vzkazíky, co uvidím jenom já, budeš si tam moci vylívat svoje srdíčko, můžeme tam přidávat naše společné fotečky, vzpomínky a zároveň tam můžeme naplánovat to nejkrásnější rande. Kytičky jsou krásný, plyšáci taky, ale kdo má takovou vymoženost. :)',
    updated_at = now()
WHERE key = 'welcome_message'
  AND value = 'Tohle je náš malý svět. Místo jen pro nás dva – pro dny, které počítáme, vzkazy, které si necháváme, a plány, na které se těšíme.';
