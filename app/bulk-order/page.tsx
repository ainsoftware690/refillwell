"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { products, getProduct } from "../catalog";
import { CommercePage, Enquiry, useSubmit, money } from "../cart/commerce";
export default function BulkOrder() {
  const router = useRouter(),
    [filter, setFilter] = useState(""),
    [productId, choose] = useState(""),
    [quantity, setQuantity] = useState("10"),
    { submit, busy, error } = useSubmit<{ enquiry: Enquiry }>(
      "rw-bulk-attempt",
    );
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("product");
    if (id && getProduct(id)) choose(id);
  }, []);
  const choices = useMemo(
    () =>
      products
        .filter((p) =>
          p.name.toLowerCase().includes(filter.trim().toLowerCase()),
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    [filter],
  );
  const product = getProduct(productId);
  return (
    <CommercePage
      name="Bulk enquiry"
      description="Request a review of the quantity you need for a catalog product."
    >
      <div className="rw-layout">
        <section className="rw-card">
          <h2>Enquiry details</h2>
          <form
            className="rw-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (!product) return;
              void submit(
                "/api/enquiries",
                { productId, quantity: Number(quantity), email: new FormData(e.currentTarget).get("email") },
                ({ enquiry }) =>
                  router.push(
                    "/orders/?enquiry=" + encodeURIComponent(enquiry.id),
                  ),
              );
            }}
          >
            <label>
              Reply email
              <input name="email" type="email" autoComplete="email" maxLength={254} required />
            </label>
            <label>
              Find a product
              <input
                type="search"
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  choose("");
                }}
                placeholder="Search by product name"
              />
            </label>
            <label>
              Product
              <select
                required
                value={productId}
                onChange={(e) => choose(e.target.value)}
              >
                <option value="">
                  {choices.length ? "Select a product" : "No matching products"}
                </option>
                {choices.map((p) => (
                  <option value={p.id} key={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity requested
              <input
                required
                type="number"
                inputMode="numeric"
                min="1"
                max="100000"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </label>
            <button disabled={busy || !choices.length} className="rw-btn">
              {busy ? "Submitting…" : "Submit bulk enquiry"}
            </button>
            {error && (
              <p role="alert" className="rw-alert">
                {error}
              </p>
            )}
          </form>
        </section>
        <aside className="rw-aside">
          <h2>{product ? "Selected product" : "What happens next"}</h2>
          {product ? (
            <>
              <div className="rw-line">
                <img src={product.image} alt="" className="rw-thumb" />
                <div>
                  <h3>{product.name}</h3>
                  <p className="rw-muted">{product.category}</p>
                </div>
              </div>
              <p className="rw-desc">
                {product.price > 0
                  ? "Listed from " + money(product.price) + "."
                  : "Price unavailable."}{" "}
                A bulk enquiry records your requested quantity for review.
              </p>
            </>
          ) : (
            <p className="rw-desc">
              Your enquiry receives a reference number. Open My requests to view
              the requested quantity and check its status.
            </p>
          )}
        </aside>
      </div>
    </CommercePage>
  );
}
