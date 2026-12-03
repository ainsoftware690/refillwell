"use client";
import { unitPrices } from "../../components/PackPrices";
import Link from "next/link";
import { useState } from "react";
import { money, type Product, type Pack } from "../../catalog";
import {
  changeCart,
  toggleCompare,
  toggleWishlist,
  useWishlist,
  useCompare,
} from "../../store";
import { Icon } from "../../icons";
export default function ProductOptions({
  product,
  packs,
  outOfStock,
}: {
  product: Product;
  packs: Pack[];
  outOfStock: boolean;
}) {
  const [pack, setPack] = useState(0),
    [qty, setQty] = useState(1),
    [added, setAdded] = useState(false);
  const rates = unitPrices(packs);
  const saved = useWishlist().includes(product.id),
    compared = useCompare().includes(product.id);
  if (product.price <= 0)
    return (
      <div className="rw-listing-help">
        <h2>Price unavailable</h2>
        <p>
          This source listing has no confirmed price.{" "}
          <Link href={"/contact/?product=" + product.id}>
            Ask about this listing
          </Link>
          .
        </p>
      </div>
    );
  return (
    <>
      <div className="rw-price-main">
        {money(packs[pack]?.price ?? product.price)} <span>USD</span>
      </div>
      {packs.length > 0 && (
        <label className="rw-pack-label">
          Pack size
          <select
            value={pack}
            onChange={(e) => {
              setPack(Number(e.target.value));
              setAdded(false);
            }}
          >
            {packs.map((v, i) => (
              <option key={i} value={i}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
      )}
      {packs.length > 1 && (
        <details className="rw-packcompare">
          <summary>Compare pack prices ({packs.length})</summary>
          <div>
            <table>
              <thead>
                <tr>
                  <th>Listed pack</th>
                  <th>Price</th>
                  {rates.some(Boolean) && <th>Per unit</th>}
                  <th>Selection</th>
                </tr>
              </thead>
              <tbody>
                {packs.map((v, i) => (
                  <tr key={i}>
                    <td>{v.label}</td>
                    <td>{money(v.price)}</td>
                    {rates.some(Boolean) && (
                      <td>
                        {rates[i]
                          ? money(rates[i]!.rate) + " / " + rates[i]!.unit
                          : "—"}
                      </td>
                    )}
                    <td>
                      <button
                        type="button"
                        aria-label={"Select " + v.label}
                        aria-pressed={pack === i}
                        onClick={() => {
                          setPack(i);
                          setAdded(false);
                        }}
                      >
                        {pack === i ? "Selected" : "Select"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
      {!outOfStock && (
        <>
          <label className="rw-qty-label" id="rw-qty-label">
            Quantity
          </label>
          <div className="rw-purchase">
            <div className="rw-qty" role="group" aria-labelledby="rw-qty-label">
              <button
                aria-label="Decrease quantity"
                disabled={qty === 1}
                onClick={() => {
                  setQty(qty - 1);
                  setAdded(false);
                }}
              >
                −
              </button>
              <output>{qty}</output>
              <button
                aria-label="Increase quantity"
                disabled={qty === 99}
                onClick={() => {
                  setQty(qty + 1);
                  setAdded(false);
                }}
              >
                +
              </button>
            </div>
            <button
              className="rw-primary"
              onClick={() => {
                changeCart(
                  packs.length ? product.id + ":" + pack : product.id,
                  qty,
                );
                setAdded(true);
              }}
            >
              <Icon name="bag" size={18} />
              Add to cart
            </button>
          </div>
        </>
      )}
      {added && (
        <div className="rw-added" role="status">
          <span>
            <Icon name="check" size={15} />
            Cart updated
          </span>
          <Link href="/cart/">View cart</Link>
        </div>
      )}
      <div className="rw-secondary-actions">
        <button onClick={() => toggleWishlist(product.id)} aria-pressed={saved}>
          <Icon name="heart" size={17} />
          {saved ? "Saved to wishlist" : "Save to wishlist"}
        </button>
        <button
          onClick={() => toggleCompare(product.id)}
          aria-pressed={compared}
        >
          <Icon name="grid" size={16} />
          {compared ? "Remove comparison" : "Add to comparison"}
        </button>
        <Link
          href={
            "/contact/?product=" +
            product.id +
            (packs.length ? "&pack=" + pack : "")
          }
        >
          Ask about this product
        </Link>
        {compared && <Link href="/compare/">View comparison</Link>}
      </div>
    </>
  );
}
