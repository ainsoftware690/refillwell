import { readFile, readdir } from "node:fs/promises";
import { connect } from "../worker/database.mjs";

const client = connect();
try {
  await client.execute(
    "CREATE TABLE IF NOT EXISTS rw_migrations(name TEXT PRIMARY KEY)",
  );
  for (const file of (await readdir("drizzle"))
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    const args = [file];
    if (
      (
        await client.execute({
          sql: "SELECT name FROM rw_migrations WHERE name=?",
          args,
        })
      ).rows.length
    )
      continue;
    const sql = await readFile("drizzle/" + file, "utf8");
    const statements = sql
      .split(/(?<=;)\s*(?:(?:--> statement-breakpoint)\s*)?(?=CREATE )/)
      .map((s) =>
        s
          .trim()
          .replace(
            /^CREATE (UNIQUE INDEX|TABLE|INDEX|TRIGGER) /,
            "CREATE $1 IF NOT EXISTS ",
          ),
      );
    await client.batch(
      [...statements, { sql: "INSERT INTO rw_migrations VALUES (?)", args }],
      "write",
    );
    console.log("Applied", file);
  }
} finally {
  client.close();
}
