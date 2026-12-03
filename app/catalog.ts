import sourceProducts from "../catalog.json";
import sourceVariants from "../variants.json";

export type Product = {
  id: string;
  name: string;
  category: string;
  categories: string[];
  price: number;
  image: string;
  source: string;
};
export type Pack = { label: string; price: number };
export const products: Product[] = sourceProducts.map(
  ({ id, name, category, categories, price, image, source }) => ({
    id,
    name: name.trim(),
    category,
    categories,
    price,
    image,
    source,
  }),
);
export const variants: Record<string, Pack[]> = sourceVariants;
const byId = new Map(products.map((product) => [product.id, product]));
export const getProduct = (id: string) => byId.get(id);
export const categories = Array.from(
  new Set(products.flatMap((product) => product.categories)),
).sort();
export const money = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount,
  );
export const productHref = (product: Product | string) =>
  "/product/" + (typeof product === "string" ? product : product.id) + "/";
export const categoryHref = (category: string) =>
  "/shop/?category=" + encodeURIComponent(category);
export const categoryCount = (category: string) =>
  products.filter((product) => product.categories.includes(category)).length;
