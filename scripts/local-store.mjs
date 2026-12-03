// Use the hosted query contract with a separate SQLite database during local previews.
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
export function localStore(filename) {
  if (filename !== ":memory:") mkdirSync(".sites-runtime", { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(
    "PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY)",
  );
  for (const file of readdirSync("drizzle")
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    if (db.prepare("SELECT 1 FROM local_migrations WHERE name=?").get(file))
      continue;
    db.exec("BEGIN");
    try {
      db.exec(readFileSync("drizzle/" + file, "utf8"));
      db.prepare("INSERT INTO local_migrations(name) VALUES (?)").run(file);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  class Statement {
    constructor(sql, args = []) {
      this.sql = sql;
      this.args = args;
    }
    bind(...args) {
      return new Statement(this.sql, args);
    }
    all() {
      return { results: db.prepare(this.sql).all(...this.args) };
    }
    run() {
      return {
        meta: { changes: db.prepare(this.sql).run(...this.args).changes },
      };
    }
  }
  return {
    prepare: (sql) => new Statement(sql),
    batch(statements) {
      db.exec("BEGIN");
      try {
        const results = statements.map((s) =>
          /^SELECT\b/i.test(s.sql) ? s.all() : s.run(),
        );
        db.exec("COMMIT");
        return results;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
}
