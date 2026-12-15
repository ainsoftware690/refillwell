import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, sep, extname } from "node:path";
import { makeStore } from "../worker/store.mjs";
import { localStore } from "./local-store.mjs";
const port = Number(process.argv[process.argv.indexOf("--port") + 1]) || 4173;
const host = process.argv.includes("--host")
  ? process.argv[process.argv.indexOf("--host") + 1]
  : "127.0.0.1";
const root = resolve("out");
if (!(await stat(resolve(root, "index.html")).catch(() => null))?.isFile()) {
  console.log("Building the site for its first local preview...");
  const require = createRequire(import.meta.url);
  execFileSync(process.execPath, [require.resolve("next/dist/bin/next"), "build", "--webpack"], { stdio: "inherit" });
}
const products = JSON.parse(await readFile("catalog.json", "utf8"));
const variants = JSON.parse(await readFile("variants.json", "utf8"));
const facts = JSON.parse(await readFile("product-facts.json", "utf8"));
const api = makeStore(
  products.map((p) => ({
    ...p,
    outOfStock: facts[p.id]?.sourceAvailability === "Out of stock",
    variants: variants[p.id] || [],
  })),
);
const DB = localStore(".sites-runtime/preview.sqlite");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".txt": "text/plain",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://" + req.headers.host);
      if (url.pathname.startsWith("/api/")) {
        const raw = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 32768) {
            res.writeHead(413);
            res.end();
            return;
          }
          raw.push(chunk);
        }
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers))
          if (
            typeof value === "string" &&
            !key.startsWith("oai-authenticated-")
          )
            headers.set(key, value);
        // Incoming preview proxy origins can differ from the local listen address.
        const origin = headers.get("origin");
        if (origin && headers.get("sec-fetch-site") === "same-origin")
          headers.set("origin", url.origin);
        // Explicit development mode, restricted to a direct loopback connection.
        if (process.argv.includes("--local-agent") && host==="127.0.0.1" &&
            req.socket.remoteAddress==="127.0.0.1" && req.headers.host==="127.0.0.1:"+port &&
            url.pathname==="/api/chat/desk") {
          headers.set("oai-authenticated-user-id","local-support-test");
          headers.set("oai-authenticated-user-email","contact@refillswell.com");
        }
        const localReviewer = process.argv.includes("--local-reviewer") &&
          host === "127.0.0.1" && req.socket.remoteAddress === host &&
          req.headers.host === host + ":" + port;
        if (localReviewer && ["/api/admin/mail", "/api/admin/orders", "/api/review", "/api/chat/desk"].includes(url.pathname)) {
          headers.set("oai-authenticated-user-id", "local-order-reviewer");
          headers.set("oai-authenticated-user-email", "contact@refillswell.com");
        }
        const reply = await api(
          new Request(url, {
            method: req.method,
            headers,
            body: raw.length ? Buffer.concat(raw) : undefined,
          }),
          { DB, RW_REVIEWER_ID: localReviewer ? "local-order-reviewer" : undefined, CHAT_AGENT_EMAIL: "contact@refillswell.com", RESEND_API_KEY: process.env.RESEND_API_KEY, CHAT_FROM_EMAIL: process.env.CHAT_FROM_EMAIL, CHAT_CONTACT_EMAIL: process.env.CHAT_CONTACT_EMAIL },
        );
        const body = await reply.text();
        res.writeHead(reply.status, Object.fromEntries(reply.headers));
        res.end(body);
        return;
      }
      const relative = decodeURIComponent(url.pathname).replace(/^\/+/, "");
      const candidates = [
        relative,
        relative + ".html",
        relative + "/index.html",
      ];
      for (const name of relative ? candidates : ["index.html"]) {
        const path = resolve(root, name);
        if (
          !path.startsWith(root + sep) ||
          !(await stat(path).catch(() => null))?.isFile()
        )
          continue;
        const body = req.method === "HEAD" ? undefined : await readFile(path);
        res.writeHead(200, {
          "Content-Type": mime[extname(path)] || "application/octet-stream",
        });
        res.end(body);
        return;
      }
      res.writeHead(404);
      res.end("Page not found");
    } catch (error) {
      console.error("Preview request failed:", error.message);
      if (res.headersSent) {
        res.destroy();
        return;
      }
      res.writeHead(500);
      res.end("Preview unavailable");
    }
  })
  .listen(port, host, () =>
    console.log("Refillwell preview at http://" + host + ":" + port + "/"),
  );
