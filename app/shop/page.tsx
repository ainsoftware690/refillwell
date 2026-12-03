import { Suspense } from "react";
import ShopCatalog from "./ShopCatalog";
export const metadata = {
  title: "Shop the catalog",
  description:
    "Browse and compare products across the Refillwell health and wellness catalog.",
};
export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <main className="rw-page">
          <h1>Shop the catalog</h1>
        </main>
      }
    >
      <ShopCatalog />
    </Suspense>
  );
}
