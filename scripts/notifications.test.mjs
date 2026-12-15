import test from "node:test";
import assert from "node:assert/strict";
import { localStore } from "./local-store.mjs";
import { makeStore } from "../worker/store.mjs";

test("submission notifications, retries, isolation and chat transcript", async (t) => {
  const env = {
    DB: localStore(":memory:"),
    RW_REVIEWER_ID: "staff",
    CHAT_AGENT_EMAIL: "contact@example.test",
    CHAT_CONTACT_EMAIL: "contact@example.test",
    CHAT_FROM_EMAIL: "support@example.test",
    RESEND_API_KEY: "stub",
  };
  const api = makeStore([
    { id: "a", price: 7, name: "Test item", variants: [] },
  ]);
  const calls = [];
  let failing = true;
  t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url, "https://api.resend.com/emails");
    const data = JSON.parse(opts.body);
    calls.push({ data, key: opts.headers["Idempotency-Key"] });
    return Response.json(
      { id: crypto.randomUUID() },
      { status: failing && data.to[0] === env.CHAT_CONTACT_EMAIL ? 503 : 200 },
    );
  });
  const call = async (path, body, identity = "user") => {
    const reply = await api(
      new Request("https://example.test/api/" + path, {
        method: body ? "POST" : "GET",
        headers: {
          "Content-Type": "application/json",
          "oai-authenticated-user-id": identity,
          "oai-authenticated-user-email":
            identity === "staff" ? env.CHAT_AGENT_EMAIL : "user@example.test",
        },
        body: body ? JSON.stringify(body) : undefined,
      }),
      env,
    );
    return { status: reply.status, ...(await reply.json()) };
  };
  const email = "buyer@example.test";
  const input = {
    requestId: crypto.randomUUID(),
    topic: "Other",
    message: "Private question",
    email,
  };
  const first = await call("contact", input);
  assert.equal(first.status, 201);
  assert.equal(calls.length, 2);
  assert.equal((await call("admin/mail")).status, 403);
  assert.equal((await call("admin/mail", null, "staff")).pending.length, 1);
  failing = false;
  assert.equal((await call("contact", input)).contact.id, first.contact.id);
  assert.equal(calls.length, 3);
  assert.equal(
    calls[2].key,
    calls.find((c) => c.data.to[0] === env.CHAT_CONTACT_EMAIL).key,
  );
  assert.equal((await call("admin/mail", null, "staff")).pending.length, 0);
  assert.equal(
    (await call("orders", { requestId: crypto.randomUUID(), items: [] }))
      .status,
    400,
  );
  for (const [path, fields] of [
    ["orders", { items: [{ productId: "a", quantity: 1 }] }],
    ["enquiries", { productId: "a", quantity: 3 }],
  ]) {
    const result = await call(path, {
      ...fields,
      email,
      requestId: crypto.randomUUID(),
    });
    assert.equal(result.status, 201);
    assert.deepEqual(
      calls
        .slice(-2)
        .map((c) => c.data.to[0])
        .sort(),
      [email, env.CHAT_CONTACT_EMAIL],
    );
  }
  assert.equal((await call("requests", null, "other")).orders.length, 0);
  assert.ok(
    calls.every(
      (c) =>
        !c.data.text.includes("Test item") &&
        !c.data.text.includes("Private question"),
    ),
  );
  const id = "CHAT-" + crypto.randomUUID();
  assert.equal(
    (await call("chat", { id, action: "start", email })).status,
    400,
  );
  assert.equal(
    (
      await call("chat", {
        id,
        action: "start",
        email,
        phone: "1234567890",
        name: "Test User",
      })
    ).status,
    "assistant",
  );
  assert.equal(calls.length, 9);
  assert.equal((await call("chat?id=" + id, null, "other")).status, 404);
  await call("chat", { id, action: "handoff" });
  await call(
    "chat/desk",
    { id, action: "message", text: "Staff response", key: crypto.randomUUID() },
    "staff",
  );
  env.RW_DETAILED_EMAIL = "true";
  assert.equal(
    (await call("chat", { id, action: "close" })).delivery,
    "submitted",
  );
  await call("chat", { id, action: "close" });
  assert.equal(calls.length, 11);
  assert.ok(
    calls
      .slice(-2)
      .every(
        (c) =>
          c.data.text.includes("Staff response") && c.data.text.includes(id),
      ),
  );
});
