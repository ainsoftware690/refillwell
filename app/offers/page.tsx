import Link from "next/link";
import data from "../../catalog.json";
export const metadata = { title: "Catalog offers" };
const offers = [
  ["2162", "glowy_skin.jpg"],
  ["2142", "shila2.jpg"],
  ["2145", ""],
];
export default function Offers() {
  return (
    <main className="rw-container rw-sub">
      <p className="rw-crumb">
        <Link href="/">Home</Link> / Offers
      </p>
      <h1>Catalog offers</h1>
      <p className="rw-intro">
        Explore multipack listings. Open a product to see its available pack
        sizes and listed price.
      </p>
      <div className="rw-offers">
        {offers.map(([id, file]) => {
          const p = data.find((x) => x.id === id)!;
          return (
            <Link href={"/product/" + id + "/"} key={id}>
              <div>
                <img src={file ? "/media/" + file : p.image} alt={p.name} />
              </div>
              <small>{p.category}</small>
              <h2>{p.name}</h2>
              <b>View pack options</b>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
