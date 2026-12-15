import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import { connect, database } from "../../../worker/database.mjs";
import { makeStore } from "../../../worker/store.mjs";
import products from "../../../catalog.json";
import variants from "../../../variants.json";
import facts from "../../../product-facts.json";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const api = makeStore(
  products.map((p) => ({
    ...p,
    variants: variants[p.id] || [],
    outOfStock: facts[p.id]?.sourceAvailability === "Out of stock",
  })),
);
let db;
const cookieName = "__Host-rw-staff";
function sign(key, payload) {
  return createHmac("sha256", key).update(payload).digest("hex");
}
function matches(a, b) {
  const left = Buffer.from(a),
    right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
async function handle(request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const expectedOrigin =
    process.env.RW_SITE_URL ||
    url.protocol + "//" + request.headers.get("host");
  if (origin && origin !== expectedOrigin && origin !== url.origin)
    return Response.json(
      { error: "Use the same website to submit this form." },
      { status: 403 },
    );
  const path = url.pathname.replace(/\/+$/, "");
  const key = process.env.RW_STAFF_SECRET || "";
  const configured = key.length >= 32;
  const email = process.env.CHAT_CONTACT_EMAIL || "contact@refillswell.com";
  const session = request.cookies.get(cookieName)?.value || "";
  const [expires, nonce, mac] = session.split(".");
  const staff =
    configured &&
    Number(expires) > Date.now() &&
    !!mac &&
    matches(mac, sign(key, expires + "." + nonce));
  if (path === "/api/staff") {
    if (
      request.method !== "POST" ||
      !origin ||
      !request.headers.get("content-type")?.startsWith("application/json")
    )
      return Response.json(
        { error: "Use the staff login page." },
        { status: 403 },
      );
    const input = await request.json().catch(() => null);
    const logout = input?.logout === true;
    if (
      !logout &&
      (!configured ||
        typeof input?.secret !== "string" ||
        !matches(input.secret, key))
    )
      return Response.json(
        { error: "Check staff credentials or server configuration." },
        { status: 403 },
      );
    const payload = Date.now() + 3600000 + "." + randomUUID();
    const token = logout ? "" : payload + "." + sign(key, payload);
    return Response.json(
      { ok: true },
      {
        headers: {
          "Cache-Control": "no-store",
          "Set-Cookie":
            cookieName +
            "=" +
            token +
            "; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=" +
            (logout ? 0 : 3600),
        },
      },
    );
  }
  const headers = new Headers(request.headers);
  // The external origin was checked above. Next can rewrite the internal URL.
  headers.delete("origin");
  headers.delete("oai-authenticated-user-id");
  headers.delete("oai-authenticated-user-email");
  headers.delete("cf-connecting-ip");
  if (
    staff &&
    [
      "/api/admin/orders",
      "/api/admin/mail",
      "/api/review",
      "/api/chat/desk",
    ].includes(path)
  ) {
    headers.set("oai-authenticated-user-id", "staff:" + email);
    headers.set("oai-authenticated-user-email", email);
  }
  try {
    db ??= database(connect());
    return await api(new Request(request, { headers }), {
      DB: db,
      RW_REVIEWER_EMAIL: email,
      CHAT_AGENT_EMAIL: email,
      CHAT_CONTACT_EMAIL: email,
      CHAT_FROM_EMAIL: process.env.CHAT_FROM_EMAIL,
      RESEND_API_KEY: process.env.RESEND_API_KEY,
      RW_SITE_URL: process.env.RW_SITE_URL,
      RW_DETAILED_EMAIL: process.env.RW_DETAILED_EMAIL,
    });
  } catch {
    return Response.json(
      { error: "Request storage unavailable. Please contact support." },
      { status: 503 },
    );
  }
}
export { handle as GET, handle as POST, handle as PATCH };
