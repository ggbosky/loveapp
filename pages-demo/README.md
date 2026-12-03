# Statická ukázka pro GitHub Pages

GitHub Pages hostuje jen statické soubory, takže zde neběží databáze, administrace ani ukládání.
`npm run build:pages` zkopíruje projekt do `.pages-build/`, nahradí datovou vrstvu soubory z této
složky (ukázková data, Planner ukládá jen do prohlížeče), odstraní `/admin` a vyexportuje statický web
do `.pages-build/out` s `basePath` podle `PAGES_BASE_PATH` (výchozí `/loveapp`).

Plnohodnotná aplikace (Neon + administrace) se nasazuje na Vercel – viz hlavní README.
