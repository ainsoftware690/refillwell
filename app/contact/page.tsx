import { Suspense } from "react";
import Link from "next/link";
import ContactForm from "./ContactForm";
export const metadata = { title: "Contact us" };
export default function Contact() {
  return (
    <main className="rw-container rw-sub">
      <p className="rw-crumb">
        <Link href="/">Home</Link> / Contact
      </p>
      <h1>Contact Refillwell</h1>
      <p className="rw-intro">
        Ask the store team about a catalog listing, an existing request or the
        website.
      </p>
      <div className="rw-contact-grid">
        <Suspense fallback={<p>Loading contact form…</p>}>
          <ContactForm />
        </Suspense>
        <aside>
          <h2>Need something specific?</h2>
          <Link href="/orders/">Check an existing request</Link>
          <Link href="/bulk-order/">Enquire about a bulk order</Link>
          <Link href="/help/">Browse common questions</Link>
        </aside>
      </div>
    </main>
  );
}
