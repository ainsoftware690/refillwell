"use client";
import Link from "next/link";
import { Icon } from "../icons";
import { money, productHref, type Product } from "../catalog";
import { useWishlist, toggleWishlist } from "../store";
import "../shop/pages.css";

export default function ProductCard({ product }: { product: Product }) {
  const saved = useWishlist().includes(product.id);
  return (
    <article className="rw-product-card">
      <div className="rw-product-scene">
        <Link
          className="rw-product-image"
          href={productHref(product)}
          aria-label={"View " + product.name}
        >
          <img
            src={product.image}
            loading="lazy"
            width="250"
            height="210"
            alt={product.name}
          />
        </Link>
        <button
          className={"rw-icon-button" + (saved ? " is-saved" : "")}
          aria-label={
            (saved ? "Remove from" : "Add to") + " wishlist: " + product.name
          }
          aria-pressed={saved}
          onClick={() => toggleWishlist(product.id)}
        >
          <Icon name="heart" size={18} />
        </button>
      </div>
      <div className="rw-product-copy">
        <span className="rw-product-category">{product.category}</span>
        <Link href={productHref(product)} className="rw-product-title">
          {product.name}
        </Link>
        <div className="rw-product-bottom">
          <span>
            {product.price > 0 ? (
              <>
                From <b>{money(product.price)}</b>
              </>
            ) : (
              "Price unavailable"
            )}
          </span>
          <Link
            className="rw-view-item"
            href={productHref(product)}
            aria-label={"Choose options for " + product.name}
          >
            <Icon name="plus" size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
