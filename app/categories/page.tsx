import Link from "next/link";
import { Departments, departments } from "../components/Departments";
export const metadata = { title: "Browse categories" };
export default function Categories() {
  return (
    <main className="rw-container rw-sub">
      <p className="rw-crumb">
        <Link href="/">Home</Link> / Categories
      </p>
      <h1>Browse categories</h1>
      <p className="rw-intro">
        Explore all {departments.length} departments in the Refillwell catalog.
      </p>
      <Departments names={departments} />
    </main>
  );
}
