import Link from "next/link";
import { Icon } from "./icons";
import { Departments } from "./components/Departments";
import { Guide } from "./components/Guide";
import CatalogShelf from "./components/CatalogShelf";
import {
  products,
  variants,
  categories,
  money,
  categoryHref,
  productHref,
} from "./catalog";
import "./medical-home.css";

const previewTitle = "Refillwell | U.S. Health & Wellness Catalog";
const previewDescription =
  "Browse the catalog, compare pack sizes and explore listed prices in U.S. dollars.";
const previewImage =
  "https://refillwell-catalog-demo.constantparsnip512.chatgpt.site/media/refillwell-preview.jpg";
export const metadata = {
  title: previewTitle,
  openGraph: {
    title: previewTitle,
    description: previewDescription,
    type: "website",
    images: [
      {
        url: previewImage,
        width: 1200,
        height: 630,
        alt: "Refillwell U.S. health and wellness catalog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: previewTitle,
    description: previewDescription,
    images: [previewImage],
  },
};
export default function Home() {
  const collections = ["Skin Care", "Eye Care", "Hair Care", "Gastro Health"]
    .map((name) => ({
      name,
      href: categoryHref(name),
      items: products.filter((p) => p.categories.includes(name)).slice(0, 4),
    }))
    .filter((c) => c.items.length);
  const example =
    products.find(
      (p) => p.id === "1140" && (variants[p.id]?.length ?? 0) > 1,
    ) ?? products.find((p) => (variants[p.id]?.length ?? 0) > 1);
  const shortcuts = [
    {
      name: "Product A–Z",
      detail: "Browse the name index",
      icon: "pill",
      href: "/products/#name-index",
    },
    {
      name: "Compare products",
      detail: "Review your saved comparison",
      icon: "sliders",
      href: "/compare/",
    },
    {
      name: "My requests",
      detail: "Check your review status",
      icon: "receipt",
      href: "/orders/",
    },
    {
      name: "Ask the team",
      detail: "Get help with a listing",
      icon: "chat",
      href: "/contact/",
    },
  ];
  return (
    <main className="rw-container med-home">
      <section className="med-hero">
        <div className="med-copy">
          <p className="med-eyebrow">U.S. health & wellness catalog</p>
          <h1>
            Everyday health,
            <br />
            <em>within reach.</em>
          </h1>
          <p>
            Explore {products.length} products, compare pack sizes and check
            listed prices in U.S. dollars.
          </p>
          <div className="med-hero-links">
            <Link href="/shop/" className="med-mainbtn">
              Browse products
            </Link>
            <Link href="/how-it-works/" className="med-secondbtn">
              How it works
            </Link>
          </div>
        </div>
        <div className="med-photo">
          <img
            src="/media/pharmacy-consultation.webp"
            alt="Illustration of a pharmacist speaking with a visitor at a pharmacy counter"
            fetchPriority="high"
            width="1536"
            height="1024"
          />
        </div>
      </section>
      <nav className="med-shortcuts" aria-label="Catalog shortcuts">
        {shortcuts.map((s) => (
          <Link href={s.href} key={s.href}>
            <span className="med-shorticon">
              <Icon name={s.icon} size={24} />
            </span>
            <span>
              <strong>{s.name}</strong>
              <small>{s.detail}</small>
            </span>
          </Link>
        ))}
      </nav>
      <section className="med-section">
        <div className="med-title">
          <h2>Shop by category</h2>
          <Link href="/categories/">
            View all {categories.length} categories
          </Link>
        </div>
        <Departments />
      </section>
      <CatalogShelf collections={collections} />
      <section className="med-tools">
        {example && (
          <article className="med-pack">
            <div>
              <p className="med-eyebrow">Pack comparison</p>
              <h2>See what each pack costs.</h2>
              <p>Compare options for {example.name}.</p>
            </div>
            <div className="med-pack-prices">
              {variants[example.id].slice(0, 2).map((v, i) => (
                <div key={i}>
                  <span>{v.label}</span>
                  <strong>{money(v.price)}</strong>
                </div>
              ))}
            </div>
            <Link href={productHref(example)}>See all pack options</Link>
          </article>
        )}
        <article className="med-guide">
          <Icon name="shield" size={34} />
          <p className="med-eyebrow">Before you request</p>
          <h2>Know what to check.</h2>
          <p>
            Check delivery terms for your region and learn how to verify a U.S.
            dispensing pharmacy.
          </p>
          <Link href="/delivery-and-returns/">Delivery and returns</Link>
          <Link href="/pharmacy-checks/">U.S. pharmacy checks</Link>
        </article>
      </section>
      <Guide />
      <section className="med-section">
        <div className="med-title">
          <h2>Good to know</h2>
          <Link href="/help/">Visit help center</Link>
        </div>
        <div className="med-faq">
          <details>
            <summary>Will I be charged when I send a request?</summary>
            <p>
              There is no charge to submit a request. You receive a reference to
              check its status. Final availability and fulfillment details need
              confirmation.
            </p>
          </details>
          <details>
            <summary>Can I request a larger quantity?</summary>
            <p>
              Select the item and number of packs on the{" "}
              <Link href="/bulk-order/">bulk enquiry page</Link>. Your
              submission appears in My requests.
            </p>
          </details>
          <details>
            <summary>Where can I check the original listing?</summary>
            <p>
              Open the product details for its source link. The{" "}
              <Link href="/reference/">source directory</Link> also covers the
              original store’s information pages.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
