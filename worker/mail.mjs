const labels = {
  chat: "Chat started",
  transcript: "Chat closed",
  contact: "Message received",
  order: "Order request received",
  enquiry: "Bulk enquiry received",
};

async function sendNotice(env, job) {
  const { ref, event, recipient } = job;
  const team = recipient === "team";
  const chat = event === "chat" || event === "transcript";
  const query = chat
    ? "SELECT name,email,phone,messages FROM support_chats WHERE id=?"
    : "SELECT payload FROM store_requests WHERE id=?";
  const row = (await env.DB.prepare(query).bind(ref).all()).results[0];
  const data = chat ? row : JSON.parse(row.payload);
  const inbox = env.CHAT_CONTACT_EMAIL || "contact@refillswell.com";
  const to = team ? inbox : data.email;
  if (!to) return;
  const base = env.RW_SITE_URL || "https://www.refillswell.com";
  const desk = chat
    ? "/support-desk/"
    : event === "order"
      ? "/admin/orders/"
      : "/orders/review/";
  const lines = [labels[event], "Reference: " + ref];
  if (team) {
    lines.push("Review the submission in the staff portal:", base + desk);
  } else {
    lines.push(
      "Keep this reference for follow-up. For help, reply to this email.",
    );
    if (event === "order")
      lines.push("This is a request only. No payment was taken.");
    if (chat)
      lines.push(
        "Open the conversation in the original browser:",
        base + "/?ticket=" + encodeURIComponent(ref),
      );
  }
  // Enable detailed copies only for an approved mail environment.
  if (env.RW_DETAILED_EMAIL === "true") {
    if (team) lines.push(data.name || "", data.email, data.phone || "");
    if (event === "contact") lines.push(data.topic, data.message);
    if (event === "enquiry") lines.push(data.name + " × " + data.quantity);
    if (event === "order") {
      for (const item of data.items)
        lines.push(item.name + " " + (item.pack || "") + " × " + item.quantity);
      lines.push("Subtotal: $" + data.total.toFixed(2));
    }
    if (event === "transcript") {
      for (const m of JSON.parse(data.messages))
        lines.push(new Date(m.at).toISOString() + " " + m.role + ": " + m.text);
    }
  }
  const result = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(6000),
    headers: {
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
      "Idempotency-Key": event + "/" + ref + "/" + recipient,
    },
    body: JSON.stringify({
      from: env.CHAT_FROM_EMAIL,
      to: [to],
      reply_to: team ? data.email : inbox,
      subject: "Refillwell · " + labels[event] + " · " + ref,
      text: lines.join("\n\n"),
    }),
  });
  if (!result.ok) return;
  const { id } = await result.json();
  if (id)
    await env.DB.prepare(
      "UPDATE mail_jobs SET submitted=? WHERE ref=? AND event=? AND recipient=?",
    )
      .bind(id, ref, event, recipient)
      .run();
}

export async function deliver(env, ref) {
  if (!env.RESEND_API_KEY || !env.CHAT_FROM_EMAIL) return;
  try {
    const jobs = (
      await env.DB.prepare(
        "SELECT * FROM mail_jobs WHERE ref=? AND submitted IS NULL",
      )
        .bind(ref)
        .all()
    ).results;
    await Promise.allSettled(jobs.map((job) => sendNotice(env, job)));
    if (ref.startsWith("CHAT-")) {
      await env.DB.prepare(
        "UPDATE support_chats SET delivery='submitted' WHERE id=? AND status='closed' AND (SELECT count(*) FROM mail_jobs WHERE ref=? AND event='transcript' AND submitted IS NOT NULL)=2",
      )
        .bind(ref, ref)
        .run();
    }
  } catch {
    // The request is already committed. Pending jobs can be retried by staff.
    console.warn("Notification processing deferred");
  }
}
