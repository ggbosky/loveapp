# Our Little World

Osobní romantická webová aplikace – iPhone-first, Next.js 16 (App Router), TypeScript, Tailwind CSS 4 a Neon Postgres.

- **`/`** – úvodní obrazovka s „dýchajícím“ srdcem a upravitelným vzkazem
- **`/dashboard`** – kalendářní počítadlo (dny, celé měsíce, odpočet do dalšího měsíce), osa společných měsíců s oslavou, náhledy sekcí
- **`/notes`, `/surprises`, `/bucket-list`** – Little Notes, Surprise Box, Our Bucket List
- **`/planner`** – Date Planner v 6 krocích (koncept se průběžně ukládá v zařízení)
- **`/admin`** – administrace (HTTP-only session cookie, session v DB)

## Lokální vývoj

```bash
npm install
cp .env.example .env.local   # doplňte DATABASE_URL a ADMIN_PASSWORD
npm run db:migrate           # vytvoří tabulky
npm run db:seed              # volitelně: ukázková data
npm run dev
```

Další příkazy: `npm run build`, `npm run lint`, `npm run typecheck`, `npm test` (testy kalendářního výpočtu).

Lokálně lze použít i běžný Postgres (`postgresql://user:pass@localhost:5432/db`) – aplikace pak použije
TCP driver `pg`, v produkci bezstavový HTTP driver `@neondatabase/serverless`.

## Proměnné prostředí

| Proměnná | Popis |
| --- | --- |
| `DATABASE_URL` | Connection string z Neonu (pooled, `sslmode=require`) |
| `ADMIN_PASSWORD` | Heslo do `/admin` – dlouhé a náhodné |
| `NTFY_TOPIC` | Volitelné: upozornění na telefon (aplikace **ntfy**), když přibude nové rande. Zvolte dlouhý náhodný název tématu a v aplikaci ntfy se k němu přihlaste. |
| `APP_URL` | Volitelné: adresa aplikace, aby upozornění otevřelo rovnou administraci |

Tajné hodnoty patří jen do `.env.local` (je v `.gitignore`) a do Vercel Environment Variables.

## Nasazení: GitHub → Neon → Vercel

1. **GitHub** – pushněte repozitář (`.env.local` se necommituje).
2. **Neon** – na [console.neon.tech](https://console.neon.tech) vytvořte projekt (region např. `eu-central-1`),
   v *Connection Details* zkopírujte **pooled** connection string.
3. **Vercel** – *Add New → Project* → importujte repozitář z GitHubu (framework Next.js se rozpozná sám).
   V *Settings → Environment Variables* nastavte `DATABASE_URL` a `ADMIN_PASSWORD`
   (alternativně přidejte integraci *Neon* z Vercel Marketplace, která `DATABASE_URL` doplní sama).
4. **Deploy** – Vercel spouští skript `vercel-build`, který nejdřív aplikuje chybějící migrace
   (`scripts/migrate.mjs`) a pak `next build`. Migrace lze spustit i ručně: `npm run db:migrate`
   s produkčním `DATABASE_URL`, nebo vložit `db/migrations/001_init.sql` do Neon SQL Editoru.
5. Otevřete `/admin`, přihlaste se a upravte vzkaz, datum začátku, vzkazy, překvapení a přání.
   Na iPhonu: Safari → Sdílet → *Přidat na plochu*.

## Statická ukázka na GitHub Pages

GitHub Pages umí jen statické soubory, proto je tam **ukázková verze**: smyšlená data, Planner ukládá
jen do prohlížeče a administrace chybí. Sestaví ji `npm run build:pages` (viz `pages-demo/README.md`)
a workflow `.github/workflows/pages.yml` ji po každém pushi nahraje do větve `gh-pages`.
Adresa: `https://<uživatel>.github.io/<repozitář>/`.

## Bezpečnost

- Veřejné stránky čtou jen veřejná data (`lib/data/public.ts`): publikované vzkazy, u překvapení obsah
  jen po odemčení (rozhoduje SQL podle data v Europe/Prague), seznam přání. Odpovědi z Date Planneru
  se čtou výhradně v `lib/data/admin.ts`, kde každá funkce volá `requireAdmin()`.
- Každá administrátorská Server Action ověřuje session. Cookie `olw_admin` je `HttpOnly`, `Secure`
  (v produkci) a `SameSite=Lax`; v DB je uložen jen SHA-256 hash tokenu. Heslo se porovnává
  v konstantním čase, neúspěšné pokusy se omezují (8 / 15 min na IP).
- Všechny dotazy jsou parametrizované, vstupy validuje Zod.
- `robots: { index: false, follow: false }`, `robots.txt` s `Disallow: /` a hlavička `X-Robots-Tag`.

## Struktura

```
app/
  layout.tsx, globals.css      fonty (Cormorant Garamond + Manrope, latin-ext), barvy, metadata
  page.tsx                     Welcome
  (world)/                     veřejná část se spodní navigací
    dashboard/ notes/ surprises/ bucket-list/
  planner/                     Date Planner (bez navigace, vlastní ovládání)
  admin/login/                 přihlášení
  admin/(panel)/               chráněná administrace: přehled + nastavení, plans, notes, surprises, bucket-list
  robots.ts, manifest.ts, icon.svg, apple-icon.tsx
components/
  Heart, Welcome, Icons
  world/                       počítadlo, osa měsíců, oslava, karty, navigace
  planner/                     průvodce a volby
  admin/                       formuláře administrace
lib/
  db.ts                        parametrizovaný `sql` tagged template (Neon HTTP / pg)
  dates.ts, format.ts          kalendářní výpočty a české formáty / skloňování
  auth.ts                      session, přihlášení, requireAdmin
  data/                        veřejné a administrátorské dotazy
  actions/                     Server Actions (planner, auth, admin)
  validation.ts, planner-options.ts
db/migrations/001_init.sql     SQL schéma
db/seed.sql                    ukázková data
scripts/migrate.mjs, seed.mjs  migrace a seed
tests/dates.test.ts            testy kalendářního počítadla
```
