-- Volitelná ukázková data (npm run db:seed). Vše lze později upravit či smazat v /admin.
INSERT INTO notes (body, signature, is_pinned)
SELECT 'Děkuju, že se s tebou i obyčejné úterý promění v něco, na co se těším.', 'Tvůj', true
WHERE NOT EXISTS (SELECT 1 FROM notes);

INSERT INTO surprises (title, hint, content, unlock_date)
SELECT 'K našemu prvnímu měsíci', 'Otevři, až uplyne první společný měsíc.',
       'Na víkend mám pro nás rezervovaný stůl. Vezmi si něco, v čem se cítíš krásně.', DATE '2026-12-07'
WHERE NOT EXISTS (SELECT 1 FROM surprises);

INSERT INTO bucket_items (title, description)
SELECT t.title, t.description FROM (VALUES
  ('Vidět společně východ slunce na horách', 'Termos s kakaem povinný.'),
  ('Uvařit spolu večeři z jiné země', NULL),
  ('Víkend u moře', NULL)
) AS t(title, description)
WHERE NOT EXISTS (SELECT 1 FROM bucket_items);
