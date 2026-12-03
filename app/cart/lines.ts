"use client";
import { useMemo } from "react";
import { getProduct, variants } from "../catalog";
import { useCart } from "../store";

export function useCartLines() {
  const cart = useCart();
  return useMemo(
    () =>
      Object.entries(cart).flatMap(([key, quantity]) => {
        const [id, rawIndex] = key.split(":");
        const product = getProduct(id);
        if (!product) return [];
        const options = variants[id] || [];
        const packIndex = options.length
          ? rawIndex === undefined
            ? 0
            : Number(rawIndex)
          : null;
        if (packIndex !== null && !options[packIndex]) return [];
        const pack = packIndex === null ? null : options[packIndex];
        return [
          {
            key,
            product,
            packIndex,
            pack: pack?.label || null,
            quantity,
            unitPrice: pack?.price ?? product.price,
          },
        ];
      }),
    [cart],
  );
}
