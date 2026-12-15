"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "../icons";
import "./commerce.css";

export type RequestItem = {
  productId: string;
  name: string;
  pack: string | null;
  quantity: number;
  unitPrice: number;
};
export type Order = {
  id: string;
  status: string;
  createdAt: string;
  items: RequestItem[];
  total: number;
};
export type Enquiry = {
  email?: string;
  id: string;
  status: string;
  createdAt: string;
  productId: string;
  name: string;
  quantity: number;
};
export type RequestList = {
  orders: Order[];
  enquiries: Enquiry[];
  contacts?: {
    id: string;
    email: string;
    topic: string;
    message: string;
    status: string;
    createdAt: string;
  }[];
  canReview?: boolean;
};
export const money = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount,
  );
export function displayDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
export function statusLabel(value: string) {
  const labels: Record<string, string> = {
    submitted: "Submitted",
    pending: "Awaiting review",
    received: "Received",
    reviewed: "Reviewed",
    closed: "Closed",
  };
  return labels[value] || value.replaceAll("_", " ");
}
export function CommercePage({
  name,
  description,
  children,
}: {
  name: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <main className="rw-commerce">
      <nav aria-label="Breadcrumb" className="rw-crumb">
        <Link href="/">Home</Link>
        <Icon name="chev" size={12} />
        <span>{name}</span>
      </nav>
      <div className="rw-heading">
        <h1>{name}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </main>
  );
}
export function EmptyState({
  title,
  text,
  action = "Browse catalog",
  href = "/shop/",
}: {
  title: string;
  text: string;
  action?: string;
  href?: string;
}) {
  return (
    <section className="rw-state">
      <div className="rw-preview-icon">
        <Icon name="bag" size={25} />
      </div>
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="rw-btn" href={href}>
        {action}
      </Link>
    </section>
  );
}
export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    cache: "no-store",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result)
    throw new Error(
      result?.error ||
        "We couldn’t reach the request service. Please try again.",
    );
  return result as T;
}
export function useSubmit<T>(key: string) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const active = useRef(false);
  async function submit(
    endpoint: string,
    payload: Record<string, unknown>,
    done: (data: T) => void,
  ) {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    setError("");
    try {
      const snapshot = JSON.stringify(payload);
      let token: { snapshot: string; requestId: string } | null = null;
      try {
        token = JSON.parse(sessionStorage.getItem(key) || "null");
      } catch {}
      if (token?.snapshot !== snapshot) {
        token = { snapshot, requestId: crypto.randomUUID() };
        sessionStorage.setItem(key, JSON.stringify(token));
      }
      await api<RequestList>("/api/requests");
      const data = await api<T>(endpoint, {
        method: "POST",
        body: JSON.stringify({ ...payload, requestId: token.requestId }),
      });
      done(data);
      sessionStorage.removeItem(key);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "We couldn’t submit the request. Please try again.",
      );
    } finally {
      active.current = false;
      setBusy(false);
    }
  }
  return { busy, error, submit };
}
export function useRequests(endpoint = "/api/requests") {
  const [data, setData] = useState<RequestList | null>(null),
    [error, setError] = useState(""),
    [version, setVersion] = useState(0);
  useEffect(() => {
    let current = true;
    setError("");
    api<RequestList>(endpoint)
      .then((value) => {
        if (current) setData(value);
      })
      .catch((e) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [endpoint, version]);
  return { data, error, reload: () => setVersion((v) => v + 1) };
}
export function RequestItems({ order }: { order: Order }) {
  return (
    <table className="rw-table">
      <thead>
        <tr>
          <th>Product and pack</th>
          <th>Qty</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>
        {order.items.map((item, i) => (
          <tr key={i}>
            <td>
              {item.name}
              {item.pack && <span>{item.pack}</span>}
            </td>
            <td>{item.quantity}</td>
            <td>{money(item.quantity * item.unitPrice)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
