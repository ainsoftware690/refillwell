"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import ProductCard from "../components/ProductCard";
import { categories, categoryCount, products } from "../catalog";
import { Icon } from "../icons";
import { useCompare } from "../store";
import "./pages.css";
const PAGE_SIZE = 12;
const featuredCategories = [
  "Eye Care",
  "Skin Care",
  "Hair Care",
  "Diabetes",
  "Blood Pressure",
  "Gastro Health",
];
const categoryOrder = [
  ...featuredCategories,
  ...categories.filter((c) => !featuredCategories.includes(c)),
];
const priceOptions = [
  ["", "Any price"],
  ["10", "Up to $10"],
  ["25", "Up to $25"],
  ["50", "Up to $50"],
  ["100", "Up to $100"],
];
const categoryCounts = new Map(
  categories.map((category) => [category, categoryCount(category)]),
);
export default function ShopCatalog() {
  const params = useSearchParams();
  const [expanded, setExpanded] = useState(false),
    [mobileFilters, setMobileFilters] = useState(false);
  const compare = useCompare();
  const category = params.get("category") || "",
    query = (params.get("q") || "").trim(),
    sort = params.get("sort") || "featured",
    price = params.get("price") || "";
  const validPrice =
    priceOptions.some(([key]) => key === price) && price !== "";
  let result = products.filter(
    (p) =>
      (!category || p.categories.includes(category)) &&
      (!validPrice || (p.price > 0 && p.price <= Number(price))) &&
      (!query ||
        (p.name + " " + p.categories.join(" "))
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
  if (sort === "featured" && !category && !query) {
    const shown = new Set<string>();
    const highlights: typeof products = [],
      remainder: typeof products = [];
    for (const product of result) {
      if (shown.has(product.category)) remainder.push(product);
      else {
        shown.add(product.category);
        highlights.push(product);
      }
    }
    result = [...highlights, ...remainder];
  }
  if (sort === "price-low")
    result.sort(
      (a, b) =>
        (a.price || Infinity) - (b.price || Infinity) ||
        a.name.localeCompare(b.name),
    );
  if (sort === "price-high")
    result.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
  if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
  const totalPages = Math.max(1, Math.ceil(result.length / PAGE_SIZE));
  const page = Math.min(
    totalPages,
    Math.max(1, Math.floor(Number(params.get("page"))) || 1),
  );
  function makeUrl(patch: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, val] of Object.entries(patch)) {
      if (val) next.set(key, val);
      else next.delete(key);
    }
    if (!("page" in patch)) next.delete("page");
    return "/shop/" + (next.size ? "?" + next.toString() : "");
  }
  function selectFilter(key: string, value: string) {
    window.history.pushState(null, "", makeUrl({ [key]: value }));
  }
  const range = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((n) => n > 0 && n <= totalPages)
    .sort((a, b) => a - b);
  const visibleCategories = expanded
    ? categoryOrder
    : [
        ...new Set([
          ...categoryOrder.slice(0, 8),
          ...(category ? [category] : []),
        ]),
      ];
  const title = query ? "Search results" : category || "Shop the catalog";
  return (
    <main className="rw-page rw-shop">
      <div className="rw-crumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/shop/">Shop</Link>
        {category && (
          <>
            <span>/</span>
            {category}
          </>
        )}
      </div>
      <div className="rw-pagehead">
        <div>
          <h1>{title}</h1>
          <p>
            {query
              ? "Products matching “" + query + "”."
              : category
                ? "Browse products, pack sizes and prices in " + category + "."
                : "Explore health and wellness products by category, pack size and price."}
          </p>
        </div>
      </div>
      <div className="rw-shop-layout">
        <button
          className="rw-mobile-filter rw-outline"
          aria-expanded={mobileFilters}
          onClick={() => setMobileFilters(!mobileFilters)}
        >
          {mobileFilters ? "Hide filters" : "Show filters"}
        </button>
        <aside
          aria-label="Catalog filters"
          className={"rw-sidebar" + (mobileFilters ? " is-open" : "")}
        >
          <div className="rw-filter-heading">
            <h2>Filters</h2>
            {(price || category || query) && <Link href="/shop/">Reset</Link>}
          </div>
          <h3>Categories</h3>
          <button
            className={"rw-filter" + (!category ? " selected" : "")}
            onClick={() => selectFilter("category", "")}
            aria-pressed={!category}
          >
            All products <small>{products.length}</small>
          </button>
          {visibleCategories.map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              className={"rw-filter" + (category === c ? " selected" : "")}
              onClick={() => selectFilter("category", c)}
            >
              {c}
              <small>{categoryCounts.get(c)}</small>
            </button>
          ))}
          <button
            className="rw-morecats"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded
              ? "Fewer categories"
              : "See all " + categories.length + " categories"}
          </button>
          <fieldset>
            <legend>Starting price</legend>
            {priceOptions.map(([key, label]) => (
              <label key={label}>
                <input
                  type="radio"
                  name="catalog-price"
                  checked={price === key || (!validPrice && !key)}
                  onChange={() => selectFilter("price", key)}
                />
                {label}
              </label>
            ))}
          </fieldset>
        </aside>
        <section className="rw-results" aria-label="Products">
          <div className="rw-listtools">
            <strong>
              {result.length} {result.length === 1 ? "product" : "products"}
            </strong>
            <div>
              {compare.length > 0 && (
                <Link href="/compare/" className="rw-under">
                  Compare ({compare.length})
                </Link>
              )}
              <label>
                Sort{" "}
                <select
                  aria-label="Sort products"
                  value={sort}
                  onChange={(e) => selectFilter("sort", e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </label>
            </div>
          </div>
          {(category || validPrice || query) && (
            <div className="rw-chips">
              {category && (
                <button onClick={() => selectFilter("category", "")}>
                  {category} <Icon name="x" size={13} />
                </button>
              )}
              {validPrice && (
                <button onClick={() => selectFilter("price", "")}>
                  Up to ${price} <Icon name="x" size={13} />
                </button>
              )}
              {query && (
                <button onClick={() => selectFilter("q", "")}>
                  {query} <Icon name="x" size={13} />
                </button>
              )}
            </div>
          )}
          {result.length ? (
            <div className="rw-card-grid">
              {result
                .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                .map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
            </div>
          ) : (
            <div className="rw-empty">
              <Icon name="search" size={30} />
              <h2>No matches found</h2>
              <p>Try a different product name or broaden your filters.</p>
              <Link href="/shop/" className="rw-primary">
                Browse all products
              </Link>
            </div>
          )}
          {totalPages > 1 && (
            <div
              className="rw-pagination"
              role="navigation"
              aria-label="Catalog pages"
            >
              {page > 1 && (
                <Link
                  href={makeUrl({ page: String(page - 1) })}
                  aria-label="Previous page"
                >
                  <Icon name="left" size={16} />
                </Link>
              )}
              {range.map((n, i) => (
                <span key={n}>
                  {i > 0 && n - range[i - 1] > 1 && <em>…</em>}
                  <Link
                    aria-current={n === page ? "page" : undefined}
                    href={makeUrl({ page: String(n) })}
                  >
                    {n}
                  </Link>
                </span>
              ))}
              {page < totalPages && (
                <Link
                  href={makeUrl({ page: String(page + 1) })}
                  aria-label="Next page"
                >
                  <Icon name="chev" size={16} />
                </Link>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
