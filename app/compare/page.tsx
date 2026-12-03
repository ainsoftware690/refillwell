"use client";
import Link from "next/link";
import {
  getProduct,
  productHref,
  money,
  variants,
  type Product,
} from "../catalog";
import { useCompare, toggleCompare } from "../store";
import { Icon } from "../icons";
import "../shop/pages.css";
export default function ComparePage() {
  const selected = useCompare()
    .map(getProduct)
    .filter((p): p is Product => Boolean(p));
  return (
    <main className="rw-page">
      <div className="rw-crumbs">
        <Link href="/">Home</Link>
        <span>/</span>Compare
      </div>
      <div className="rw-pagehead">
        <div>
          <h1>Compare products</h1>
          <p>
            Review categories, starting prices and available pack options side
            by side.
          </p>
        </div>
        <Link className="rw-under" href="/shop/">
          Browse products
        </Link>
      </div>
      {selected.length ? (
        <div
          className="rw-table-scroll"
          tabIndex={0}
          aria-label="Product comparison"
        >
          <table className="rw-comparison">
            <thead>
              <tr>
                <th scope="col">Product</th>
                {selected.map((p) => (
                  <th scope="col" key={p.id}>
                    <button
                      onClick={() => toggleCompare(p.id)}
                      className="rw-compare-remove"
                      aria-label={"Remove " + p.name}
                    >
                      <Icon name="x" size={16} />
                    </button>
                    <Link href={productHref(p)}>
                      <img src={p.image} alt="" width="120" height="100" />
                      {p.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Category</th>
                {selected.map((p) => (
                  <td key={p.id}>{p.categories.join(", ")}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Starting price</th>
                {selected.map((p) => (
                  <td key={p.id}>
                    <strong>
                      {p.price > 0 ? money(p.price) : "Price unavailable"}
                    </strong>
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Packs listed</th>
                {selected.map((p) => (
                  <td key={p.id}>
                    {variants[p.id]?.length || (p.price > 0 ? 1 : 0)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Pack sizes</th>
                {selected.map((p) => (
                  <td key={p.id}>
                    {variants[p.id]?.length ? (
                      <details>
                        <summary>View pack sizes</summary>
                        <ul>
                          {variants[p.id].map((v, i) => (
                            <li key={i}>
                              {v.label} · {money(v.price)}
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : (
                      p.price > 0 ? "Single listing" : "No priced packs listed"
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Details</th>
                {selected.map((p) => (
                  <td key={p.id}>
                    <Link className="rw-under" href={productHref(p)}>
                      View product
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rw-empty">
          <div className="rw-empty-icon">
            <Icon name="grid" size={28} />
          </div>
          <h2>Choose products to compare</h2>
          <p>Open a product and select Add to comparison.</p>
          <Link className="rw-primary" href="/shop/">
            Browse products
          </Link>
        </div>
      )}
    </main>
  );
}
