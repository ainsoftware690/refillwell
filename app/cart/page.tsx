"use client";
import Link from "next/link";
import { productHref } from "../catalog";
import { changeCart } from "../store";
import { useCartLines } from "./lines";
import { CommercePage, EmptyState, money } from "./commerce";

export default function Cart() {
  const lines = useCartLines(),
    count = lines.reduce((n, item) => n + item.quantity, 0);
  const total =
    lines.reduce(
      (n, item) => n + Math.round(item.unitPrice * 100) * item.quantity,
      0,
    ) / 100;
  return (
    <CommercePage
      name="Your cart"
      description={
        count
          ? count + " " + (count === 1 ? "item" : "items") + " ready to review."
          : undefined
      }
    >
      {lines.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          text="Browse the catalog, choose a product and add the pack you need."
        />
      ) : (
        <>
          <div className="rw-layout">
            <section className="rw-card">
              <h2>Cart items</h2>
              {lines.map((item) => (
                <div className="rw-line" key={item.key}>
                  <Link
                    href={productHref(item.product)}
                    aria-label={item.product.name}
                  >
                    <img className="rw-thumb" src={item.product.image} alt="" />
                  </Link>
                  <div>
                    <h3>
                      <Link href={productHref(item.product)}>
                        {item.product.name}
                      </Link>
                    </h3>
                    {item.pack && <p className="rw-muted">{item.pack}</p>}
                    <p className="rw-muted">{money(item.unitPrice)} each</p>
                    <div className="rw-rowtools">
                      <div className="rw-qty">
                        <button
                          aria-label={
                            "Decrease quantity of " + item.product.name
                          }
                          disabled={item.quantity <= 1}
                          onClick={() => changeCart(item.key, -1)}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          aria-label={
                            "Increase quantity of " + item.product.name
                          }
                          disabled={item.quantity >= 99}
                          onClick={() => changeCart(item.key, 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="rw-textlink"
                        onClick={() => changeCart(item.key, -item.quantity)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <strong>{money(item.quantity * item.unitPrice)}</strong>
                </div>
              ))}
            </section>
            <aside className="rw-aside">
              <h2>Before you submit</h2>
              <p className="rw-desc">
                Check the pack and quantity for each item. You can edit them
                before sending your request.
              </p>
              <div className="rw-price-row">
                <span>
                  Subtotal · {count} {count === 1 ? "item" : "items"}
                </span>
                <strong>{money(total)}</strong>
              </div>
              <div className="rw-price-row rw-total">
                <span>Due today</span>
                <strong>{money(0)}</strong>
              </div>
              <Link className="rw-btn" href="/checkout/">
                Review order request
              </Link>
              <p className="rw-desc">
                After submission, open My requests to find your reference and
                review status.
              </p>
            </aside>
          </div>
          <Link className="rw-textlink rw-cont" href="/shop/">
            Continue shopping
          </Link>
        </>
      )}
    </CommercePage>
  );
}
