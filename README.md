# Our Little World

Osobní romantická webová aplikace pro dva – **Káju** a **Verču**. iPhone-first, Next.js 16 (App Router),
TypeScript, Tailwind CSS 4 a Neon Postgres.

Při přihlášení se vybere profil (Kája / Verča) a zadá heslo z `KAJA_PASSWORD` / `VERCA_PASSWORD`; přihlášení vydrží
půl roku. Bez nastavených hesel (nebo s `LOGIN_PASSWORDS=off`) stačí vybrat profil. U všeho je vidět, kdo to přidal.

- **`/`** – úvodní obrazovka se srdcem a osobním vzkazem (upravitelný v administraci)
- **`/dashboard`** – počítadlo dní a celých kalendářních měsíců, srdíčková osa měsíců, velké tlačítko na rande, widgety
- **`/notes`** – Vzkazy: píšou si oba, vidí je jen oni dva
- **`/heart`** – Srdíčko: „vylít si srdíčko“ (nálada + text), ten druhý odpoví; tlačítko **Potřebuju obejmout**
  ukáže povzbuzení, které ten druhý napsal předem, a pošle mu upozornění
- **`/memories`** – Vzpomínky: společné fotky (zmenšují se v telefonu, ukládají se do DB) a vzpomínky
- **`/bucket-list`** – Naše přání: přidávají a odškrtávají oba
- **`/together`** – Setkání: odpočet do dalšího viděníčka (long distance), plánované a minulá setkání
- **`/planner`** – Date Planner v 6 krocích
- **`/admin`** – administrace jen pro Káju: úvodní vzkaz, datum začátku, návrhy rande, správa obsahu

## Lokální vývoj

```bash
npm install
cp .env.example .env.local   # doplňte DATABASE_URL, KAJA_PASSWORD a VERCA_PASSWORD
npm run db:migrate           # vytvoří tabulky (aplikace začíná prázdná, obsah si přidáte sami)
npm run dev
```

Další příkazy: `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` (testy kalendářního výpočtu).

Lokálně lze použít i běžný Postgres (`postgresql://user:pass@localhost:5432/db`) – aplikace pak použije
TCP driver `pg`, v produkci bezstavový HTTP driver `@neondatabase/serverless`.

## Proměnné prostředí

| Proměnná | Popis |
| --- | --- |
| `DATABASE_URL` | Connection string z Neonu (pooled, `sslmode=require`) |
| `LOGIN_PASSWORDS` | volitelné: `off` = hesla vypnout, `on` = vynutit (jinak platí, když jsou obě nastavená) |
| `KAJA_PASSWORD` | Kájovo heslo (Kája má i administraci). Starší název `ADMIN_PASSWORD` funguje také. |
| `VERCA_PASSWORD` | Verčino heslo |
| `NTFY_TOPIC_KAJA`, `NTFY_TOPIC_VERCA` | Volitelné: upozornění na telefon přes aplikaci **ntfy**, když ten druhý něco přidá nebo potřebuje obejmout. Téma = dlouhý náhodný název, ke kterému se v ntfy přihlásíte. Posílá se jen obecná zpráva, nikdy obsah. |
| `APP_URL` | Volitelné: adresa aplikace, aby upozornění otevřelo správnou stránku |

Tajné hodnoty patří jen do `.env.local` (je v `.gitignore`) a do Vercel Environment Variables.

## Nasazení: GitHub → Neon → Vercel

1. **GitHub** – pushněte repozitář (`.env.local` se necommituje).
2. **Neon** – na [console.neon.tech](https://console.neon.tech) vytvořte projekt (region např. `eu-central-1`),
   v *Connection Details* zkopírujte **pooled** connection string.
3. **Vercel** – *Add New → Project* → importujte repozitář z GitHubu (framework Next.js se rozpozná sám).
   V *Settings → Environment Variables* nastavte `DATABASE_URL`, `KAJA_PASSWORD` a `VERCA_PASSWORD`
   (alternativně přidejte integraci *Neon* z Vercel Marketplace, která `DATABASE_URL` doplní sama).
4. **Deploy** – Vercel spouští skript `vercel-build`, který nejdřív aplikuje chybějící migrace
   (`scripts/migrate.mjs`) a pak `next build`. Migrace lze spustit i ručně: `npm run db:migrate`
   s produkčním `DATABASE_URL`, nebo vložit `db/migrations/001_init.sql` do Neon SQL Editoru.
5. Otevřete aplikaci, přihlaste se jako Kája a v `/admin` případně upravte vzkaz a datum začátku.
   Na iPhonu: Safari → Sdílet → *Přidat na plochu*.

## Statická ukázka na GitHub Pages

GitHub Pages umí jen statické soubory, proto je tam **ukázková verze**: bez přihlášení (prohlíží se jako
Verča), bez dat, nic se neukládá a administrace chybí. Sestaví ji `npm run build:pages` (viz `pages-demo/README.md`)
a workflow `.github/workflows/pages.yml` ji po každém pushi nahraje do větve `gh-pages`.
Adresa: `https://<uživatel>.github.io/<repozitář>/`.

## Bezpečnost

- Celá aplikace je za přihlášením (`requireUser()` v layoutech, každá Server Action i `/api/photos` ověřuje
  session). Administrace a odpovědi z Date Planneru jsou jen pro Káju (`requireAdmin()`).
- Obsah překvapení se vrací jen po odemčení (rozhoduje SQL podle data v Europe/Prague).
- Cookie `olw_session` je `HttpOnly`, `Secure`
  (v produkci) a `SameSite=Lax`; v DB je uložen jen SHA-256 hash tokenu. Heslo se porovnává
  v konstantním čase, neúspěšné pokusy se omezují (8 / 15 min na IP).
- Všechny dotazy jsou parametrizované, vstupy validuje Zod.
- `robots: { index: false, follow: false }`, `robots.txt` s `Disallow: /` a hlavička `X-Robots-Tag`.

## Struktura

```
app/
  layout.tsx, globals.css      fonty (SF Pro Rounded / Nunito), růžové iOS barvy, metadata
  page.tsx                     Welcome
  (world)/                     veřejná část se spodní navigací
    dashboard/ notes/ together/ bucket-list/
  planner/                     Date Planner (bez navigace, vlastní ovládání)
  login/                       přihlášení (Kája / Verča)
  (world)/heart, memories      Srdíčko, Vzpomínky
  api/photos/[id]              fotky ze Vzpomínek (jen pro přihlášené)
  admin/(panel)/               chráněná administrace: přehled + nastavení, plans, notes, bucket-list
  robots.ts, manifest.ts, icon.svg, apple-icon.tsx
components/
  Heart, Welcome, Icons
  world/                       počítadlo, osa měsíců, oslava, karty, navigace
  planner/                     průvodce a volby
  admin/                       formuláře administrace
lib/
  db.ts                        parametrizovaný `sql` tagged template (Neon HTTP / pg)
  dates.ts, format.ts          kalendářní výpočty a české formáty / skloňování
  auth.ts                      session, přihlášení, requireUser / requireAdmin
  people.ts                    Kája a Verča (jména, barvy, skloňování)
  notify.ts                    volitelná upozornění na telefon (ntfy)
  data/                        veřejné a administrátorské dotazy
  actions/                     Server Actions (planner, auth, admin)
  validation.ts, planner-options.ts
db/migrations/001_init.sql     SQL schéma
db/migrations/002_two_people.sql  dva lidé, Srdíčko, povzbuzení, Vzpomínky
db/migrations/003_meetups.sql  Setkání (odpočet do dalšího viděníčka)
scripts/migrate.mjs            migrace
tests/dates.test.ts            testy kalendářního počítadla
```
