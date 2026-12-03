"use client";
import Link from "next/link";
import { getProduct, type Product } from "../catalog";
import { useWishlist } from "../store";
import ProductCard from "../components/ProductCard";
import { Icon } from "../icons";
export default function Wishlist() {
  const saved = useWishlist()
    .map(getProduct)
    .filter((p): p is Product => Boolean(p));
  return (
    <main className="rw-page">
      <div className="rw-crumbs">
        <Link href="/">Home</Link>
        <span>/</span>Wishlist
      </div>
      <div className="rw-pagehead">
        <div>
          <h1>Your wishlist</h1>
          <p>
            {saved.length
              ? saved.length +
                " saved " +
                (saved.length === 1 ? "product" : "products")
              : "Keep the products you want to come back to."}
          </p>
        </div>
      </div>
      {saved.length ? (
        <div className="rw-card-grid four">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="rw-empty">
          <div className="rw-empty-icon">
            <Icon name="heart" size={28} />
          </div>
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart on any product to save it here.</p>
          <Link href="/shop/" className="rw-primary">
            Explore the catalog
          </Link>
        </div>
      )}
    </main>
  );
}
