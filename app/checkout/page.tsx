"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { changeCart } from "../store";

import { useCartLines } from "../cart/lines";
import {
  CommercePage,
  EmptyState,
  money,
  Order,
  useSubmit,
} from "../cart/commerce";

export default function Checkout() {
  const router = useRouter(),
    lines = useCartLines(),
    { submit, busy, error } = useSubmit<{ order: Order }>("rw-order-attempt"),
    [redirecting, setRedirecting] = useState(false);
  const total =
    lines.reduce(
      (n, item) => n + Math.round(item.unitPrice * 100) * item.quantity,
      0,
    ) / 100;
  function place(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    const items = lines.map(({ product, packIndex, quantity }) => ({
      productId: product.id,
      packIndex,
      quantity,
    }));
    void submit("/api/orders", { items, email }, ({ order }) => {
      setRedirecting(true);
      for (const line of lines) changeCart(line.key, -line.quantity);
      router.replace("/orders/?confirmed=" + encodeURIComponent(order.id));
    });
  }
  return (
    <CommercePage
      name="Review your request"
      description="Check your products, packs and quantities before submitting."
    >
      {redirecting ? (
        <p role="status">Opening your confirmation…</p>
      ) : !lines.length ? (
        <EmptyState
          title="Start with your cart"
          text="Add a product before submitting an order request."
        />
      ) : (
        <div className="rw-layout">
          <section className="rw-card">
            <h2>Requested items</h2>
            {lines.map((item) => (
              <div key={item.key} className="rw-line">
                <img className="rw-thumb" alt="" src={item.product.image} />
                <div>
                  <h3>{item.product.name}</h3>
                  {item.pack && <p className="rw-muted">{item.pack}</p>}
                  <p className="rw-muted">
                    {item.quantity} × {money(item.unitPrice)}
                  </p>
                </div>
                <strong>{money(item.quantity * item.unitPrice)}</strong>
              </div>
            ))}
            <Link href="/cart/" className="rw-textlink rw-cont">
              Edit cart
            </Link>
          </section>
          <form className="rw-aside rw-form" onSubmit={place}>
            <h2>Order request</h2>
            <div className="rw-price-row">
              <span>Catalog subtotal</span>
              <strong>{money(total)}</strong>
            </div>
            <div className="rw-price-row rw-total">
              <span>Due today</span>
              <strong>{money(0)}</strong>
            </div>
            <p className="rw-desc">
              Submitting records an order request. You can check its status in
              My requests. No payment is collected or shipment created here.
            </p>
            <label>Confirmation email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
            <button className="rw-btn" disabled={busy}>
              {busy ? "Submitting…" : "Submit order request"}
            </button>
            {error && (
              <p className="rw-alert" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
      )}
    </CommercePage>
  );
}
