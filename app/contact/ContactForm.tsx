"use client";
import { getProduct, variants } from "../catalog";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSubmit } from "../cart/commerce";
export default function ContactForm() {
  const params = useSearchParams();
  const product = getProduct(params.get("product") || "");
  const selection = params.get("pack");
  const pack =
    product && selection && /^\d+$/.test(selection)
      ? variants[product.id]?.[Number(selection)]
      : null;
  const context = product
    ? product.name +
      " (RW-" +
      product.id +
      ")" +
      (pack ? " · " + pack.label : "")
    : "";
  const [reference, setReference] = useState("");
  const { busy, error, submit } = useSubmit<{ contact: { id: string } }>(
    "rw-contact-attempt",
  );
  if (reference)
    return (
      <section className="rw-message-form" role="status">
        <h2>Message received</h2>
        <p>
          Your message is in the store’s review inbox. Your reference is{" "}
          <strong>{reference}</strong>.
        </p>
        <button className="rw-primary" onClick={() => setReference("")}>
          Write another message
        </button>
      </section>
    );
  return (
    <form
      className="rw-message-form"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        if (context)
          fields.set(
            "message",
            context + "\n" + String(fields.get("message") || ""),
          );
        void submit("/api/contact", Object.fromEntries(fields), (result) =>
          setReference(result.contact.id),
        );
      }}
    >
      <h2>Send a message</h2>
      {context && (
        <p className="rw-enquiry-context">
          <strong>Product enquiry</strong>
          <br />
          {context}
        </p>
      )}
      <label>
        Reply email
        <input
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="email"
        />
      </label>
      <label>
        Topic
        <select name="topic">
          <option>Product question</option>
          <option>Existing request</option>
          <option>Website feedback</option>
          <option>Other</option>
        </select>
      </label>
      <label>
        Message
        <textarea
          name="message"
          rows={5}
          minLength={5}
          maxLength={2000 - (context ? context.length + 1 : 0)}
          required
          aria-describedby="rw-message-tip"
        />
      </label>
      <p id="rw-message-tip">
        For an existing request, include its reference. Please leave out medical
        or payment details.
      </p>
      <button className="rw-primary" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
