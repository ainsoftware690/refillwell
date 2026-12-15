import { createClient } from "@libsql/client";

export function connect() {
  const url = process.env.TURSO_DATABASE_URL;
  if (
    !url ||
    (process.env.VERCEL &&
      (!url.startsWith("libsql://") || !process.env.TURSO_AUTH_TOKEN))
  )
    throw new Error("Configure persistent database access.");
  return createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
}

export function database(client) {
  function result(data) {
    return { results: data.rows, meta: { changes: data.rowsAffected } };
  }
  function prepare(sql, args = []) {
    const execute = async () => result(await client.execute({ sql, args }));
    return {
      sql,
      args,
      bind: (...values) => prepare(sql, values),
      all: execute,
      run: execute,
    };
  }
  return {
    prepare,
    async batch(statements) {
      return (
        await client.batch(
          statements.map(({ sql, args }) => ({ sql, args })),
          "write",
        )
      ).map(result);
    },
  };
}
