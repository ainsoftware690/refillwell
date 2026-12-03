import { Process } from "../components/Guide";
import Link from "next/link";
export const metadata = { title: "About Refillwell" };
export default function About() {
  return (
    <main className="rw-container rw-sub">
      <p className="rw-crumb">
        <Link href="/">Home</Link> / About us
      </p>
      <div className="rw-about">
        <div>
          <p className="rw-kicker">
            <span /> About Refillwell
          </p>
          <h1>One place for your wellness catalog.</h1>
          <p>
            Refillwell brings product photos, pack sizes and listed prices
            together so you can compare items before sending a request.
          </p>
          <p>
            The collection uses catalog information from Fast Escrow Refills.
            Availability and final pricing need confirmation before fulfillment.
          </p>
          <Link className="rw-primary" href="/shop/">
            Explore the catalog
          </Link>
        </div>
        <img
          src="/media/editorial-hero.webp"
          alt="Refillwell wellness collection"
        />
      </div>
      <Process />
      <section className="rw-follow">
        <h2>Talk to the store team</h2>
        <p>
          For questions about a pack, price or open request, include the product
          name or your request reference.
        </p>
        <Link href="/contact/">Contact us</Link>
      </section>
    </main>
  );
}
