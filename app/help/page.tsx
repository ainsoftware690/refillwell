import Link from "next/link";
export const metadata = { title: "Help center" };
const questions = [
  [
    "How can I find a specific product?",
    "Enter the name in the search box or browse a category. On the shop page, narrow the results by price or sort them by name.",
  ],
  [
    "How do I compare pack sizes and prices?",
    "Open a product to choose a listed pack. The displayed price updates with your selection. Add products to your comparison list to review them side by side.",
  ],
  [
    "What happens when I submit an order request?",
    "The site records the products, packs and quantities you selected and gives you a reference. Submitting a request does not charge a card or arrange a shipment.",
  ],
  [
    "Where can I find my requests?",
    "Open My requests while signed in to the same account. For guest visits, use the same browser and keep its site data to retain access.",
  ],
  [
    "Can I enquire about larger quantities?",
    "Use Bulk orders to choose a product, enter the quantity and submit a bulk enquiry. You can see it alongside your order requests.",
  ],
];
export default function Help() {
  return (
    <main className="rw-container rw-sub">
      <p className="rw-crumb">
        <Link href="/">Home</Link> / Help center
      </p>
      <h1>How can we help?</h1>
      <p className="rw-intro">
        Find answers about the catalog, your bag and order requests.
      </p>
      <section className="rw-decision-grid rw-help-links" aria-label="Before a purchase">
        <Link href="/delivery-and-returns/"><strong>Delivery and returns</strong><span>Check what is confirmed before accepting an offer.</span></Link>
        <Link href="/pharmacy-checks/"><strong>Pharmacy checks</strong><span>Find out how to verify the dispensing pharmacy.</span></Link>
      </section>
      <div className="rw-help">
        <section>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
        <aside>
          <h2>Looking for a request?</h2>
          <p>Review submitted items, quantities and request status.</p>
          <Link className="rw-primary" href="/orders/">
            View my requests
          </Link>
        </aside>
      </div>
    </main>
  );
}
