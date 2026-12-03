"use client";
import { useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import type { Product } from "../catalog";
export default function CatalogShelf({
  collections,
}: {
  collections: { name: string; href: string; items: Product[] }[];
}) {
  const [active, setActive] = useState(0);
  const current = collections[active];
  return (
    <section className="med-section">
      <div className="med-title">
        <h2>Explore the catalog</h2>
        <Link href={current.href}>View all {current.name.toLowerCase()}</Link>
      </div>
      <div className="med-filters" aria-label="Product collection">
        {collections.map((collection, index) => (
          <button
            key={collection.name}
            aria-pressed={active === index}
            onClick={() => setActive(index)}
          >
            {collection.name}
          </button>
        ))}
      </div>
      <div className="rw-featured">
        {current.items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
