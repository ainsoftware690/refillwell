"use client";
import { useMemo, useSyncExternalStore } from "react";
const CART = "rw-cart",
  WISH = "rw-saved",
  COMPARE = "rw-compare";
const memory = new Map<string, string>();
function read(key: string, empty: string) {
  if (typeof window === "undefined") return empty;
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? empty;
  } catch {
    return memory.get(key) ?? empty;
  }
}
function write(key: string, value: unknown) {
  const serialized = JSON.stringify(value);
  memory.set(key, serialized);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {}
  window.dispatchEvent(new Event("rw-store"));
}
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener("rw-store", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("rw-store", listener);
  };
}
function strings(raw: string): string[] {
  try {
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list)
      ? list.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}
function quantities(raw: string): Record<string, number> {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(
      Object.entries(value).filter(
        ([id, n]) =>
          /^\d+(?::\d+)?$/.test(id) && Number.isSafeInteger(n) && n > 0,
      ),
    );
  } catch {
    return {};
  }
}
function useValue<T>(key: string, empty: string, parse: (raw: string) => T): T {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(key, empty),
    () => empty,
  );
  return useMemo(() => parse(raw), [raw, parse]);
}
export function useCart() {
  return useValue(CART, "{}", quantities);
}
export function useWishlist() {
  return useValue(WISH, "[]", strings);
}
export function useCompare() {
  return useValue(COMPARE, "[]", strings);
}
export function changeCart(key: string, delta: number) {
  if (!/^\d+(?::\d+)?$/.test(key) || !Number.isSafeInteger(delta)) return;
  const cart = quantities(read(CART, "{}"));
  const next = Math.min(99, (cart[key] || 0) + delta);
  if (next > 0) cart[key] = next;
  else delete cart[key];
  write(CART, cart);
}
export function clearCart() {
  write(CART, {});
}
function toggle(key: string, id: string) {
  const current = strings(read(key, "[]"));
  write(
    key,
    current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id],
  );
}
export function toggleWishlist(id: string) {
  toggle(WISH, id);
}
export function toggleCompare(id: string) {
  toggle(COMPARE, id);
}
