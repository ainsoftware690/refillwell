import Link from "next/link";
import { Guide, Process } from "../components/Guide";
export const metadata = { title: "How Refillwell works" };
export default function How() {
  return (
    <main className="rw-container rw-sub">
      <p className="rw-crumb">
        <Link href="/">Home</Link> / How it works
      </p>
      <h1>How it works</h1>
      <p className="rw-intro">
        Choose a pack, check its listed price and follow your request from the
        same account.
      </p>
      <Guide />
      <Process />
      <p className="rw-follow">
        Have a question about a listing or request?{" "}
        <Link href="/contact/">Contact Refillwell</Link>
      </p>
    </main>
  );
}
