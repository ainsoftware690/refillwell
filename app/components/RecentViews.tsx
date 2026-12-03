"use client";
import { useEffect, useState } from "react";
import { getProduct } from "../catalog";
import ProductCard from "./ProductCard";
const key = "rw-recent-in-tab";
export default function RecentViews({ current }: { current: string }) {
  const [previous, setPrevious] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(sessionStorage.getItem(key) || "[]");
      const ids = Array.isArray(raw)
        ? raw
            .filter(
              (id): id is string =>
                typeof id === "string" && id !== current && !!getProduct(id),
            )
            .slice(0, 4)
        : [];
      setPrevious(ids);
      sessionStorage.setItem(key, JSON.stringify([current, ...ids]));
    } catch {
      setPrevious([]);
    }
  }, [current]);
  if (!previous.length) return null;
  return (
    <section className="rw-home-section">
      <div className="rw-titlebar">
        <h2>Recently viewed</h2>
        <button
          className="rw-textlink"
          onClick={() => {
            setPrevious([]);
            try {
              sessionStorage.removeItem(key);
            } catch {}
          }}
        >
          Clear history
        </button>
      </div>
      <div className="rw-featured">
        {previous.map((id) => (
          <ProductCard key={id} product={getProduct(id)!} />
        ))}
      </div>
    </section>
  );
}
