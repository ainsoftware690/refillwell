import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";

const json = async (file) => JSON.parse(await readFile(file, "utf8"));
const [products, variants, facts, manifest, handler] = await Promise.all([
  json("catalog.json"),
  json("variants.json"),
  json("product-facts.json"),
  json(".openai/hosting.json"),
  readFile("worker/store.mjs", "utf8"),
]);
const catalog = products.map(({ id, name, price }) => ({
  id,
  name,
  price,
  outOfStock: facts[id]?.sourceAvailability === "Out of stock",
  variants: variants[id] || [],
}));
await rm("dist", { recursive: true, force: true });
await Promise.all([
  mkdir("dist/server", { recursive: true }),
  mkdir("dist/.openai", { recursive: true }),
  cp("out", "dist/client", { recursive: true }),
]);
const withoutMailImport = source => source.replace('import { deliver } from "./mail.mjs";', "");
const entry =
  (await readFile("worker/mail.mjs","utf8")) + "\n" +
  withoutMailImport(await readFile("worker/chat.mjs","utf8")) + "\n" + withoutMailImport(handler).replace('import { supportChat } from "./chat.mjs";', "") +
  "\nconst api = makeStore(" +
  JSON.stringify(catalog) +
  ");\n" +
  (await readFile("worker/entry.mjs", "utf8"));
await writeFile("dist/server/index.js", entry);
await writeFile(
  "dist/.openai/hosting.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
await writeFile(
  "dist/server/wrangler.json",
  JSON.stringify(
    {
      name: "refillwell",
      main: "index.js",
      compatibility_date: "2025-06-01",
      assets: {
        directory: "../client",
        binding: "ASSETS",
        run_worker_first: ["/api/*"],
      },
      d1_databases: [
        {
          binding: "DB",
          database_name: "refillwell",
          database_id: "00000000-0000-4000-8000-000000000000",
          migrations_dir: "../../drizzle",
        },
      ],
    },
    null,
    2,
  ) + "\n",
);
