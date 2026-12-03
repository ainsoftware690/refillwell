import Link from "next/link";
import "./reference.css";

export const metadata = {
  title: "Catalog source guide | Refillwell",
  description:
    "Explore the public Fast Escrow Refills pages behind our catalog, from product navigation to the source store’s shipping and support policies.",
};

const source = "https://fastescrowrefills.net";
const sections = [
  {
    title: "Catalog and promotions",
    pages: [
      [
        "Storefront",
        "/",
        "The homepage groups products by health category and features promotional artwork. Its navigation also includes comparison, wishlist, cart and support features.",
      ],
      [
        "Product sitemap",
        "/catalog/seo_sitemap/product/",
        "Browse the original store’s alphabetical product index and its paginated listings.",
      ],
      [
        "Category sitemap",
        "/catalog/seo_sitemap/category/",
        "Open the original category index to explore the store’s departments.",
      ],
      [
        "Special offers",
        "/specials-offers.html",
        "The original offers category lists individual products with starting prices and links to their product pages.",
      ],
      [
        "Bulk orders",
        "/bulkorder",
        "For larger orders, the source store directs visitors to a separate page with an embedded enquiry form.",
      ],
      [
        "HCG plan",
        "/about-hcg",
        "This is an editorial page on the source site about an HCG diet program. It is listed here for catalog provenance.",
      ],
    ],
  },
  {
    title: "Company and ordering",
    pages: [
      [
        "About the company",
        "/about-us/",
        "Fast Escrow Refills describes itself as an intermediary that passes order information to pharmacies in its international network.",
      ],
      [
        "How ordering works",
        "/index.php/how-we-work-cookie-restriction-mode/",
        "The source outlines browsing, registration, order checks and pharmacy fulfillment. Its description also covers prescription and physician review.",
      ],
      [
        "Frequently asked questions",
        "/index.php/faq",
        "The source FAQ discusses the company, fees, prescriptions and its ordering service.",
      ],
      [
        "Important information",
        "/important-information",
        "An image on this page gives handling and storage guidance for a specific product kit. Check the labeling supplied with your own product for its instructions.",
      ],
    ],
  },
  {
    title: "Delivery, terms and support",
    pages: [
      [
        "Shipping policies",
        "/index.php/shipping-policies",
        "The source describes handing confirmed orders to pharmacies, adding tracking details to customer accounts, and possible customs delays.",
      ],
      [
        "Delivery guarantee",
        "/index.php/our-guarantee/",
        "The source describes replacement arrangements for lost or damaged parcels. Its conditions address incorrect addresses and parcels left uncollected.",
      ],
      [
        "Terms and conditions",
        "/index.php/terms-conditions",
        "The original terms cover cancellation, damage, returns and limits on order quantities. The source page contains the full wording.",
      ],
      [
        "Customer testimonials",
        "/testimonials",
        "The original store publishes customer accounts of communication, parcel tracking and delivery. These accounts concern purchases with Fast Escrow Refills.",
      ],
      [
        "Contact the original store",
        "/contacts",
        "Fast Escrow Refills directs support questions to its ticket system and provides a contact form.",
      ],
    ],
  },
];

export default function ReferencePage() {
  return (
    <main className="rw-container rw-sub source-guide">
      <p className="rw-crumb">
        <Link href="/">Home</Link> / Catalog source guide
      </p>
      <h1>Catalog source guide</h1>
      <p className="rw-intro">
        Refillwell uses product listings and images from Fast Escrow Refills.
        The links below open the original store’s pages. Its service
        descriptions, commercial terms and customer accounts apply to that
        store.
      </p>
      {sections.map(({ title, pages }) => (
        <section className="source-group" key={title}>
          <h2>{title}</h2>
          <div>
            {pages.map(([label, path, description]) => (
              <article key={path}>
                <h3>
                  <a href={source + path} rel="external">
                    {label}
                  </a>
                </h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
      <aside className="rw-follow">
        <h2>Using Refillwell?</h2>
        <p>
          Our help center explains how to browse pack sizes, submit a request
          and check its status.
        </p>
        <Link href="/help/">Refillwell help center</Link>
      </aside>
    </main>
  );
}
