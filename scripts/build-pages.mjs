// Sestaví statickou ukázku pro GitHub Pages do .pages-build/out (viz pages-demo/README.md).
import { cp, mkdir, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const build = path.join(root, ".pages-build");
const SKIP = new Set(["node_modules", ".next", ".git", ".pages-build", "pages-demo", ".env.local", ".vercel"]);
process.env.PAGES_BASE_PATH ??= "/loveapp";

await rm(build, { recursive: true, force: true });
await mkdir(build);
for (const entry of await readdir(root)) {
  if (SKIP.has(entry)) continue;
  await cp(path.join(root, entry), path.join(build, entry), { recursive: true });
}
await symlink(path.join(root, "node_modules"), path.join(build, "node_modules"), "dir");

// Části, které vyžadují server, ve statické verzi nejsou.
for (const p of ["app/admin", "app/login", "app/api", "app/apple-icon.tsx", "lib/actions/admin.ts", "lib/actions/auth.ts", "lib/data/admin.ts", "lib/auth.ts", "lib/db.ts", "lib/notify.ts", "components/admin"]) {
  await rm(path.join(build, p), { recursive: true, force: true });
}
await cp(path.join(root, "pages-demo"), build, { recursive: true, filter: (src) => path.basename(src) !== "README.md" });

// force-dynamic nelze staticky exportovat.
async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (/\.tsx?$/.test(entry.name)) {
      const src = await readFile(full, "utf8");
      if (src.includes('"force-dynamic"')) await writeFile(full, src.replace(/export const dynamic = "force-dynamic";\n/, ""));
    }
  }
}
await walk(path.join(build, "app"));

// Nenápadná poznámka, že jde o ukázku.
const worldLayout = path.join(build, "app/(world)/layout.tsx");
await writeFile(
  worldLayout,
  (await readFile(worldLayout, "utf8")).replace(
    "{children}",
    `{children}
        <p className="mt-12 text-center text-xs text-muted">Ukázková verze · data jsou smyšlená a nic se neukládá</p>`,
  ),
);

execSync("npx next build", { cwd: build, stdio: "inherit", env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });
await writeFile(path.join(build, "out", ".nojekyll"), "");
console.log(`[pages] Hotovo: ${path.join(build, "out")} (basePath ${process.env.PAGES_BASE_PATH})`);
