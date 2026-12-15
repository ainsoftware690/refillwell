"use client";
import { useEffect, useState } from "react";
import {
  CommercePage,
  displayDate,
  money,
  statusLabel,
  type Order,
} from "../../cart/commerce";

type Entry = Order & { email?: string; assignee: string; revision: number };
type Event = {
  revision: number;
  status: string;
  assignee: string;
  note: string;
  created_at: number;
};
const endpoint = "/api/admin/orders";
const statuses = ["received", "reviewed", "closed"];
async function request(options?: RequestInit, query = "") {
  const response = await fetch(endpoint + query, {
    cache: "no-store",
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Unable to load orders.");
  return data;
}
function message(error: unknown) {
  return error instanceof Error ? error.message : "Please try again.";
}
function download(rows: Entry[]) {
  const cells = rows.map((r) => [
    r.id,
    r.createdAt,
    r.status,
    r.assignee,
    r.total.toFixed(2),
  ]);
  cells.unshift([
    "Reference",
    "Received UTC",
    "Status",
    "Assigned to",
    "Total USD",
  ]);
  const csv = cells
    .map((row) =>
      row
        .map((cell) => {
          const safe = /^[\s]*[=+@-]/.test(cell) ? "'" + cell : cell;
          return '"' + safe.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "refillwell-orders.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Detail({
  order,
  refresh,
}: {
  order: Entry;
  refresh: () => Promise<void>;
}) {
  const [status, setStatus] = useState(order.status);
  const [assignee, setAssignee] = useState(order.assignee);
  const [note, setNote] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    request(undefined, "?id=" + encodeURIComponent(order.id))
      .then((data) => {
        if (active) setEvents(data.events);
      })
      .catch((e) => {
        if (active) setError(message(e));
      });
    return () => {
      active = false;
    };
  }, [order.id, order.revision]);
  return (
    <section className="rounded-xl border p-5 my-4 grid gap-3">
      <h2>Order details</h2>
      <p>{order.email || "Email unavailable for this order"}</p>
      <strong className="break-all">{order.id}</strong>
      <ul>
        {order.items.map((item, i) => (
          <li key={i}>
            {item.name} {item.pack} · {item.quantity} × {money(item.unitPrice)}
          </li>
        ))}
      </ul>
      <form
        className="grid gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          setError("");
          try {
            await request({
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: order.id,
                revision: order.revision,
                previousStatus: order.status,
                status,
                assignee,
                note,
              }),
            });
            await refresh();
          } catch (e) {
            setError(message(e));
          } finally {
            setSaving(false);
          }
        }}
      >
        <label>
          Status{" "}
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {statuses
              .filter((s) => order.status !== "closed" || s === "closed")
              .map((s) => (
                <option key={s} value={s}>
                  {statusLabel(s)}
                </option>
              ))}
          </select>
        </label>
        <label>
          Assigned to{" "}
          <input
            maxLength={120}
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
          />
        </label>
        <label>
          Private staff note{" "}
          <textarea
            maxLength={2000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <button className="rw-secondary" disabled={saving}>
          Save changes
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      <h3>Staff history</h3>
      {events.map((e) => (
        <p key={e.revision}>
          {new Date(e.created_at).toLocaleString()} · {statusLabel(e.status)} ·{" "}
          {e.assignee || "Unassigned"} {e.note && "— " + e.note}
        </p>
      ))}
    </section>
  );
}
export default function OrderDesk() {
  const [orders, setOrders] = useState<Entry[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const [selected, select] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  async function refresh() {
    const data = await request();
    setOrders(data.orders);
    setReady(true);
    setError("");
  }
  const load = () =>
    refresh().catch((e) => {
      setError(message(e));
      setOrders([]);
      setReady(false);
    });
  useEffect(() => {
    void load();
  }, []);
  const rows = orders.filter(
    (o) =>
      (!status || o.status === status) &&
      (o.id + " " + o.assignee + " " + (o.email || ""))
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      (!from || o.createdAt.slice(0, 10) >= from) &&
      (!to || o.createdAt.slice(0, 10) <= to),
  );
  const current = orders.find((o) => o.id === selected);
  return (
    <CommercePage
      name="Order desk"
      description="Review customer orders, assign staff and track changes."
    >
      <nav className="rw-controls">
        <a href="/admin/">Staff access &amp; email queue</a>
        <a href="/orders/review/">Contact &amp; bulk enquiries</a>
        <a href="/support-desk/">Support chats</a>
      </nav>
      <button className="rw-textlink" onClick={load}>
        Refresh queue
      </button>
      {error && (
        <p role="alert">
          {error} <a href="/admin/">Staff sign-in</a>
        </p>
      )}
      {!ready && !error && <p role="status">Loading orders…</p>}
      {ready && (
        <>
          <div className="grid gap-3 sm:grid-cols-3 my-4">
            {statuses.map((s) => (
              <button
                key={s}
                className="rounded-xl bg-teal-50 p-4 text-left"
                onClick={() => setStatus(s)}
              >
                {statusLabel(s)}{" "}
                <strong>{orders.filter((o) => o.status === s).length}</strong>
              </button>
            ))}
          </div>
          <div className="rw-controls">
            <input
              aria-label="Search orders"
              placeholder="Reference, email or assignee"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Filter status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabel(s)}
                </option>
              ))}
            </select>
            <label>
              From (UTC){" "}
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label>
              To (UTC){" "}
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
            <button onClick={() => download(rows)}>Export CSV</button>
          </div>
          {current && (
            <Detail
              key={current.id + current.revision + current.status}
              order={current}
              refresh={refresh}
            />
          )}
          <ul>
            {rows.map((o) => (
              <li key={o.id} className="border-b py-3">
                <button
                  className="rw-textlink break-all"
                  onClick={() => select(o.id)}
                >
                  {o.id}
                </button>
                <p>
                  {displayDate(o.createdAt)} · {money(o.total)} ·{" "}
                  {statusLabel(o.status)} · {o.assignee || "Unassigned"}
                </p>
              </li>
            ))}
          </ul>
          {!rows.length && <p>No matching orders.</p>}
        </>
      )}
    </CommercePage>
  );
}
