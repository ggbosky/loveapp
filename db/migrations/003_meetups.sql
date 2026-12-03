-- Setkání: odpočet do dalšího viděníčka (vztah na dálku).
CREATE TABLE IF NOT EXISTS meetups (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  author      text NOT NULL CHECK (author IN ('kaja', 'verca')),
  start_date  date NOT NULL,
  end_date    date CHECK (end_date IS NULL OR end_date >= start_date),
  place       text CHECK (place IS NULL OR char_length(place) <= 120),
  note        text CHECK (note IS NULL OR char_length(note) <= 1000),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS meetups_start_idx ON meetups (start_date);
