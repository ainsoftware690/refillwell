import NameIndex from "../components/NameIndex";
import Link from "next/link";
import { products, categories, variants } from "../catalog";
import { Departments } from "../components/Departments";
import ProductCard from "../components/ProductCard";
export const metadata = { title: "Products" };
export default function Products() {
  return (
    <main className="rw-container rw-sub">
      <p className="rw-crumb">
        <Link href="/">Home</Link> / Products
      </p>
      <h1>Explore our products</h1>
      <p className="rw-intro">
        Browse {products.length} listings across {categories.length} health and
        wellness categories.
      </p>
      <form className="rw-findproduct" action="/shop/">
        <label htmlFor="product-search">Find a product by name</label>
        <div>
          <input
            id="product-search"
            name="q"
            type="search"
            placeholder="Enter a product name"
          />
          <button className="rw-primary">Search products</button>
        </div>
      </form>
      <Link className="rw-textlink" href="/shop/">
        View the full catalog
      </Link>
      <NameIndex />
      <section className="rw-home-section">
        <div className="rw-titlebar">
          <h2>Browse by category</h2>
          <Link href="/categories/">All categories</Link>
        </div>
        <Departments />
      </section>
      <section className="rw-home-section">
        <div className="rw-titlebar">
          <h2>Explore pack options</h2>
        </div>
        <div className="rw-featured">
          {["1140", "1200", "2031", "1731"]
            .map((id) => products.find((p) => p.id === id))
            .filter((p) => p && variants[p.id]?.length)
            .map((p) => (
              <ProductCard key={p!.id} product={p!} />
            ))}
        </div>
      </section>
    </main>
  );
}
