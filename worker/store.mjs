import { supportChat } from "./chat.mjs";
const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const encoder = new TextEncoder();

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function digest(value) {
  const bytes = new Uint8Array(
    await crypto.subtle.digest("SHA-256", encoder.encode(value)),
  );
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

function response(body, status = 200, cookie) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

async function visitor(request, env) {
  const identity = request.headers.get("oai-authenticated-user-id");
  if (identity) {
    const email = request.headers
      .get("oai-authenticated-user-email")
      ?.trim()
      .toLowerCase();
    const reviewerEmail = env.RW_REVIEWER_EMAIL?.trim().toLowerCase();
    return {
      owner: await digest("member:" + identity),
      canReview:
        (!!env.RW_REVIEWER_ID && env.RW_REVIEWER_ID === identity) ||
        (!!reviewerEmail && email === reviewerEmail),
    };
  }
  const cookie = (request.headers.get("Cookie") || "").match(
    /(?:^|;\s*)__Host-rw-session=([a-f0-9-]+)(?:;|$)/i,
  )?.[1];
  const valid = cookie && uuid.test(cookie);
  const token = valid ? cookie : crypto.randomUUID();
  return {
    owner: await digest("guest:" + token),
    canReview: false,
    cookie: valid
      ? undefined
      : "__Host-rw-session=" +
        token +
        "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000",
  };
}

async function readJson(request) {
  const contentType = request.headers
    .get("Content-Type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json")
    throw new RequestError(415, "Send this request as JSON.");
  if (
    request.headers.get("Sec-Fetch-Site") === "cross-site" ||
    (request.headers.has("Origin") &&
      request.headers.get("Origin") !== new URL(request.url).origin)
  )
    throw new RequestError(403, "This request must originate from this store.");
  if (Number(request.headers.get("Content-Length")) > 32768)
    throw new RequestError(413, "Your request is too large.");
  const raw = await request.text();
  if (raw.length > 32768)
    throw new RequestError(413, "Your request is too large.");
  try {
    const body = JSON.parse(raw);
    if (body && typeof body === "object" && !Array.isArray(body)) return body;
  } catch {}
  throw new RequestError(400, "Enter a valid request.");
}

function quantity(value, max) {
  if (!Number.isSafeInteger(value) || value < 1 || value > max)
    throw new RequestError(400, "Quantity must be between 1 and " + max + ".");
  return value;
}

function getProduct(catalog, id) {
  const p = catalog.get(id);
  if (!p) throw new RequestError(400, "The selected product is unavailable.");
  return p;
}

function priceOrder(body, catalog) {
  if (
    !Array.isArray(body.items) ||
    !body.items.length ||
    body.items.length > 100
  )
    throw new RequestError(400, "Choose between 1 and 100 items.");
  const seen = new Set();
  let totalCents = 0;
  const items = body.items.map((line) => {
    if (!line || typeof line !== "object")
      throw new RequestError(400, "Check your order items.");
    const product = getProduct(catalog, line.productId);
    if (product.outOfStock)
      throw new RequestError(
        400,
        "Contact us to confirm availability for " + product.name + ".",
      );
    const packIndex = line.packIndex ?? null;
    let variant;
    if (product.variants.length) {
      if (
        !Number.isInteger(packIndex) ||
        !(variant = product.variants[packIndex])
      )
        throw new RequestError(
          400,
          "Select an available pack for " + product.name + ".",
        );
    } else if (packIndex !== null)
      throw new RequestError(400, "This product has a single pack.");
    const key = product.id + ":" + packIndex;
    if (seen.has(key))
      throw new RequestError(400, "Combine duplicate products in your cart.");
    seen.add(key);
    const qty = quantity(line.quantity, 9999);
    const cents = Math.round((variant?.price ?? product.price) * 100);
    if (!Number.isFinite(cents) || cents <= 0)
      throw new RequestError(
        400,
        "A confirmed price is required for this pack.",
      );
    totalCents += cents * qty;
    return {
      productId: product.id,
      name: product.name,
      pack: variant?.label ?? null,
      packIndex,
      quantity: qty,
      unitPrice: cents / 100,
    };
  });
  return { items, total: totalCents / 100 };
}

function publicRecord(row) {
  return {
    id: row.id,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    ...JSON.parse(row.payload),
  };
}

export function makeStore(products) {
  const catalog = new Map(products.map((p) => [p.id, p]));
  return async function api(request, env) {
    try {
      if (!env.DB)
        throw new RequestError(
          503,
          "Request storage is temporarily unavailable. Please try again.",
        );
      const path = new URL(request.url).pathname;
      const me = await visitor(request, env);
      if (path === "/api/chat" || path === "/api/chat/desk") return supportChat({request,env,me,path,products,response,readJson,RequestError,digest}).catch(error => response({error:error instanceof RequestError ? error.message : "Chat is temporarily unavailable."},error instanceof RequestError ? error.status : 503));
      if (path === "/api/review" && !me.canReview)
        throw new RequestError(403, "Reviewer access is required.");
      if (
        request.method === "GET" &&
        (path === "/api/requests" || path === "/api/review")
      ) {
        const columns =
          "SELECT id, kind, status, created_at, payload FROM store_requests";
        const statement =
          path === "/api/review"
            ? env.DB.prepare(columns + " ORDER BY created_at DESC")
            : env.DB.prepare(
                columns + " WHERE owner = ? ORDER BY created_at DESC",
              ).bind(me.owner);
        const { results } = await statement.all();
        return response(
          {
            orders: results.filter((r) => r.kind === "order").map(publicRecord),
            enquiries: results
              .filter((r) => r.kind === "enquiry")
              .map(publicRecord),
            contacts:
              path === "/api/review"
                ? results.filter((r) => r.kind === "contact").map(publicRecord)
                : [],
            canReview: me.canReview,
          },
          200,
          me.cookie,
        );
      }
      if (request.method === "PATCH" && path === "/api/review") {
        const body = await readJson(request);
        if (
          typeof body.id !== "string" ||
          !["reviewed", "closed"].includes(body.status)
        )
          throw new RequestError(400, "Select a valid status.");
        const result = await env.DB.prepare(
          "UPDATE store_requests SET status=? WHERE id=? AND (status!='closed' OR ?='closed')",
        )
          .bind(body.status, body.id, body.status)
          .run();
        if (!result.meta.changes)
          throw new RequestError(
            409,
            "This request is unavailable or already closed.",
          );
        return response({ ok: true });
      }
      if (
        request.method !== "POST" ||
        !["/api/orders", "/api/enquiries", "/api/contact"].includes(path)
      )
        throw new RequestError(404, "Request page not found.");
      const body = await readJson(request);
      if (typeof body.requestId !== "string" || !uuid.test(body.requestId))
        throw new RequestError(400, "A request identifier is required.");
      const kind =
        path === "/api/orders"
          ? "order"
          : path === "/api/contact"
            ? "contact"
            : "enquiry";
      let payload;
      if (kind === "order") payload = priceOrder(body, catalog);
      else if (kind === "contact") {
        const email = typeof body.email === "string" ? body.email.trim() : "";
        const message =
          typeof body.message === "string" ? body.message.trim() : "";
        if (
          email.length > 254 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
          ![
            "Product question",
            "Existing request",
            "Website feedback",
            "Other",
          ].includes(body.topic) ||
          message.length < 5 ||
          message.length > 2000
        )
          throw new RequestError(
            400,
            "Enter a valid reply email, topic and message (5–2000 characters).",
          );
        payload = { email, topic: body.topic, message };
      } else {
        const product = getProduct(catalog, body.productId);
        payload = {
          productId: product.id,
          name: product.name,
          quantity: quantity(body.quantity, 100000),
        };
      }
      const key = body.requestId.toLowerCase();
      const hash = await digest(
        JSON.stringify(
          kind === "order"
            ? payload.items.map((i) => [i.productId, i.packIndex, i.quantity])
            : kind === "contact"
              ? [payload.email, payload.topic, payload.message]
              : [payload.productId, payload.quantity],
        ),
      );
      const id =
        (kind === "order" ? "RW-" : kind === "contact" ? "CT-" : "BQ-") +
        crypto.randomUUID();
      const insert = env.DB.prepare(
        "INSERT INTO store_requests (id,owner,request_key,kind,status,created_at,payload,fingerprint) VALUES (?,?,?,?,'received',?,?,?) ON CONFLICT(owner,kind,request_key) DO NOTHING",
      ).bind(
        id,
        me.owner,
        key,
        kind,
        Date.now(),
        JSON.stringify(payload),
        hash,
      );
      const select = env.DB.prepare(
        "SELECT id,status,created_at,payload,fingerprint FROM store_requests WHERE owner=? AND kind=? AND request_key=?",
      ).bind(me.owner, kind, key);
      const [, saved] = await env.DB.batch([insert, select]);
      const row = saved.results[0];
      if (row.fingerprint !== hash)
        throw new RequestError(
          409,
          "The request changed. Review the updated details and submit again.",
        );
      return response(
        { [kind]: publicRecord(row) },
        row.id === id ? 201 : 200,
        me.cookie,
      );
    } catch (error) {
      if (error instanceof RequestError)
        return response({ error: error.message }, error.status);
      return response(
        {
          error:
            "Request storage is temporarily unavailable. Please try again.",
        },
        503,
      );
    }
  };
}
