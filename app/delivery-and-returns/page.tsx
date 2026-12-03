import Link from "next/link";

export const metadata = { title: "Delivery and returns" };

export default function DeliveryAndReturns() {
  return <main className="rw-container rw-sub">
    <p className="rw-crumb"><Link href="/">Home</Link> / Delivery and returns</p>
    <h1>Delivery and returns</h1>
    <p className="rw-intro">Refillwell records catalog requests. Here’s what to check before arranging a purchase.</p>
    <div className="rw-decision-grid">
      <section><h2>Can I get this pack delivered?</h2><p>Delivery coverage, stock, shipping fees and arrival dates are unconfirmed. For a specific pack, open its product page and choose “Ask about this product”. Include your country or region so the team knows where you need delivery.</p><Link href="/products/">Find your product</Link></section>
      <section><h2>What will I pay?</h2><p>The catalog subtotal uses the listed pack price and quantity in USD. Submitting a request costs $0. Confirm the final price and shipping charges before agreeing to pay.</p><Link href="/cart/">Check your bag</Link></section>
      <section><h2>Has my request shipped?</h2><p>“Received”, “Reviewed” and “Closed” describe your request’s review status. Shipment booking and parcel tracking are separate. Keep your reference when asking for an update.</p><Link href="/orders/">Find my request</Link></section>
      <section><h2>Can I return a product?</h2><p>Return eligibility, deadlines and refund terms are unconfirmed. Ask for the terms for your specific product before accepting an offer. For an existing request, include its reference.</p><Link href="/contact/">Ask about return terms</Link></section>
    </div>
  </main>;
}
