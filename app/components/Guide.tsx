import Link from "next/link";
import { Icon } from "../icons";
const steps = [
  {
    icon: "search",
    title: "Find a product",
    body: "Search by product name or browse a health category to narrow the list.",
    url: "/shop/",
    link: "Browse products",
  },
  {
    icon: "sliders",
    title: "Compare your options",
    body: "Open a listing to check pack size and price. Save items or compare them side by side.",
    url: "/compare/",
    link: "Open comparison",
  },
  {
    icon: "receipt",
    title: "Send a request",
    body: "Add your selected pack to the bag and submit it for review. Keep the reference to follow its status.",
    url: "/orders/",
    link: "View my requests",
  },
];
export function Guide() {
  return (
    <section className="rw-home-section">
      <div className="rw-titlebar">
        <h2>How to use Refillwell</h2>
        <Link href="/how-it-works/">Read the guide</Link>
      </div>
      <div className="rw-guidesteps">
        {steps.map((s) => (
          <article key={s.title}>
            <Icon name={s.icon} size={26} />
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            <Link href={s.url}>{s.link}</Link>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Process() {
  return (
    <section className="rw-process">
      <div>
        <h2>How we work</h2>
        <p>From the catalog to your request history.</p>
      </div>
      <dl>
        <dt>Catalog listings</dt>
        <dd>
          We group products by category and show the available packs with their
          listed prices in USD.
        </dd>
        <dt>Request review</dt>
        <dd>
          When you submit, we record the product, pack and quantity under a
          unique reference. The store owner can review these details and update
          the status.
        </dd>
        <dt>Status updates</dt>
        <dd>
          Open My requests to see whether your request is received, reviewed or
          closed. Payment and delivery are separate from this process.
        </dd>
      </dl>
    </section>
  );
}
