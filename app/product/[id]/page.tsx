import productFacts from "../../../product-facts.json";
import RecentViews from "../../components/RecentViews";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryHref, getProduct, products, variants } from "../../catalog";
import ProductCard from "../../components/ProductCard";
import ProductOptions from "./ProductOptions";
import "../../shop/pages.css";
export const dynamicParams = false;
export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const product = getProduct((await params).id);
  return {
    title: product ? product.name : "Product",
    description: product
      ? "Explore listed pack options and prices for " + product.name + "."
      : undefined,
  };
}
export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).id);
  if (!p) notFound();
  const facts = (
    productFacts as Record<
      string,
      {
        sourceUrl: string;
        sourceAvailability: string | null;
        checkedOn: string;
        gallery: string[];
      }
    >
  )[p.id];
  const related = products
    .filter(
      (other) =>
        other.id !== p.id &&
        other.categories.some((cat) => p.categories.includes(cat)),
    )
    .slice(0, 4);
  const packs = variants[p.id] || [];
  return (
    <main className="rw-page">
      <div className="rw-crumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/shop/">Shop</Link>
        <span>/</span>
        <Link href={categoryHref(p.category)}>{p.category}</Link>
      </div>
      <section className="rw-detail">
        <div className="rw-detail-art">
          <img src={p.image} alt={p.name} width="420" height="420" />
        </div>
        <div className="rw-detail-body">
          <Link className="rw-category-tag" href={categoryHref(p.category)}>
            {p.category}
          </Link>
          <h1>{p.name}</h1>
          {facts?.sourceAvailability === "Out of stock" && p.price > 0 && (
            <div className="rw-listing-help">
              <h2>Availability needs confirmation</h2>
              <p>
                The source listed this item as out of stock on {facts.checkedOn}
                .{" "}
                <Link href={"/contact/?product=" + p.id}>
                  Ask about availability
                </Link>
                .
              </p>
            </div>
          )}
          <ProductOptions
            product={p}
            packs={packs}
            outOfStock={facts?.sourceAvailability === "Out of stock"}
          />
          <div className="rw-listing-help">
            <details>
              <summary>Availability, delivery and returns</summary>
              <p>
                Stock and delivery estimates need confirmation for your selected
                pack and region. You can ask the store before sending a request.
              </p>
              <Link href="/delivery-and-returns/">
                Delivery costs and return terms
              </Link>
            </details>
            <details>
              <summary>Purchasing a prescription medicine?</summary>
              <p>
                Before you purchase, check who will dispense it and how
                prescription review works.
              </p>
              <Link href="/pharmacy-checks/">
                How to check a dispensing pharmacy
              </Link>
            </details>
          </div>
        </div>
      </section>
      <section className="rw-facts">
        <h2>Product details</h2>
        <dl>
          <div>
            <dt>Category</dt>
            <dd>
              {p.categories.map((c, i) => (
                <span key={c}>
                  {i > 0 ? ", " : ""}
                  <Link href={categoryHref(c)}>{c}</Link>
                </span>
              ))}
            </dd>
          </div>
          {facts?.sourceAvailability && (
            <div>
              <dt>Source availability on {facts.checkedOn}</dt>
              <dd>{facts.sourceAvailability}</dd>
            </div>
          )}
          <div>
            <dt>Original listing</dt>
            <dd>
              <a
                href={facts?.sourceUrl || p.source}
                target="_blank"
                rel="noopener noreferrer"
              >
                View on Fast Escrow Refills
              </a>
            </dd>
          </div>
          <div>
            <dt>Catalog number</dt>
            <dd>RW-{p.id}</dd>
          </div>
          <div>
            <dt>Pack options</dt>
            <dd>
              {packs.length
                ? packs.length + " listed"
                : p.price > 0
                  ? "Single listing"
                  : "No priced packs listed"}
            </dd>
          </div>
        </dl>
      </section>
      {facts?.gallery.length > 0 && (
        <section className="rw-related">
          <h2>More product photos</h2>
          <div className="rw-product-gallery">
            {facts.gallery.map((image, i) => (
              <a
                key={image}
                href={image}
                aria-label={`Open photo ${i + 2} of ${p.name}`}
              >
                <img
                  src={image}
                  alt={`${p.name}, additional view ${i + 1}`}
                  width="156"
                  height="156"
                  loading="lazy"
                />
              </a>
            ))}
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section className="rw-related">
          <div className="rw-section-row">
            <h2>More in {p.category}</h2>
            <Link href={categoryHref(p.category)}>View category</Link>
          </div>
          <div className="rw-card-grid four">
            {related.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
      <RecentViews current={p.id} />
    </main>
  );
}
