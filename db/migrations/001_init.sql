-- Our Little World – počáteční schéma
-- Spouští se přes `npm run db:migrate` (nebo ručně v Neon SQL Editoru).

-- Jednoduché nastavení aplikace (klíč → hodnota)
CREATE TABLE IF NOT EXISTS app_settings (
  key         text PRIMARY KEY,
  value       text NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

INSERT INTO app_settings (key, value) VALUES
  ('welcome_message', 'Tohle je náš malý svět. Místo jen pro nás dva – pro dny, které počítáme, vzkazy, které si necháváme, a plány, na které se těšíme.'),
  ('start_date', '2026-11-07')
ON CONFLICT (key) DO NOTHING;

-- Little Notes – krátké osobní vzkazy
CREATE TABLE IF NOT EXISTS notes (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  body          text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  signature     text CHECK (signature IS NULL OR char_length(signature) <= 60),
  is_published  boolean NOT NULL DEFAULT true,
  is_pinned     boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notes_public_idx ON notes (is_published, is_pinned DESC, created_at DESC);

-- Surprise Box – překvapení odemčená datem nebo ručně v administraci
CREATE TABLE IF NOT EXISTS surprises (
  id                 integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title              text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  hint               text CHECK (hint IS NULL OR char_length(hint) <= 200),
  content            text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 3000),
  unlock_date        date,
  manually_unlocked  boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now()
);

-- Our Bucket List – společný seznam přání
CREATE TABLE IF NOT EXISTS bucket_items (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title        text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 140),
  description  text CHECK (description IS NULL OR char_length(description) <= 500),
  is_done      boolean NOT NULL DEFAULT false,
  done_at      date,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- Date Planner – soukromé odpovědi (čte je jen administrace)
CREATE TABLE IF NOT EXISTS date_plans (
  id              integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  atmosphere      text NOT NULL,
  activities      text[] NOT NULL DEFAULT '{}',
  when_mode       text NOT NULL CHECK (when_mode IN ('day', 'date', 'open')),
  preferred_day   text,
  exact_date      date,
  time_of_day     text,
  outfit          text,
  surprise_pref   text,
  ambience        text,
  distance        text,
  food            text,
  avoid           text,
  q_joy           text,
  q_dream         text,
  q_perfect_day   text,
  q_wish          text,
  status          text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'planned', 'done', 'archived')),
  admin_note      text,
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS date_plans_created_idx ON date_plans (created_at DESC);

-- Administrátorské session (v DB je jen SHA-256 hash tokenu z HTTP-only cookie)
CREATE TABLE IF NOT EXISTS admin_sessions (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  token_hash  text NOT NULL UNIQUE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_sessions_expires_idx ON admin_sessions (expires_at);

-- Neúspěšné pokusy o přihlášení (ochrana proti hádání hesla)
CREATE TABLE IF NOT EXISTS admin_login_attempts (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip          text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS admin_login_attempts_idx ON admin_login_attempts (ip, created_at DESC);
