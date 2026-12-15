"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "../icons";
import {
  CommercePage,
  displayDate,
  EmptyState,
  money,
  RequestItems,
  statusLabel,
  useRequests,
} from "../cart/commerce";

export default function Orders() {
  const { data, error, reload } = useRequests(),
    [tab, setTab] = useState<"orders" | "enquiries">("orders"),
    [ref, setRef] = useState("");
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const enquiry = query.get("enquiry"),
      order = query.get("confirmed");
    if (enquiry) {
      setTab("enquiries");
      setRef(enquiry);
    } else if (order) setRef(order);
  }, []);
  const current = data ? (tab === "orders" ? data.orders : data.enquiries) : [],
    confirmed = current.find((item) => item.id === ref);
  return (
    <CommercePage
      name="My requests"
      description="View the products you requested, quantities and current review status."
    >
      {confirmed && (
        <div className="rw-note" role="status">
          <Icon name="check" />
          <span>
            <strong>
              {tab === "orders"
                ? "Order request received"
                : "Bulk enquiry received"}
            </strong>
            <br />
            Your reference is {confirmed.id}.
          </span>
        </div>
      )}
      <div className="rw-controls">
        <button
          aria-pressed={tab === "orders"}
          className="rw-secondary"
          onClick={() => setTab("orders")}
        >
          Order requests{data && " (" + data.orders.length + ")"}
        </button>
        <button
          aria-pressed={tab === "enquiries"}
          className="rw-secondary"
          onClick={() => setTab("enquiries")}
        >
          Bulk enquiries{data && " (" + data.enquiries.length + ")"}
        </button>
        {data?.canReview && <Link className="rw-textlink" href="/admin/orders/">Open order desk</Link>}
        {data?.canReview && (
          <Link className="rw-textlink" href="/orders/review/">
            Open review queue
          </Link>
        )}
        <button className="rw-count rw-textlink" onClick={reload}>
          Refresh status
        </button>
      </div>
      {error && (
        <p role="alert" className="rw-alert">
          {error}{" "}
          <button className="rw-textlink" onClick={reload}>
            Try again
          </button>
        </p>
      )}
      {!data && !error && <p role="status">Loading requests…</p>}
      {data && current.length === 0 && (
        <EmptyState
          title={
            tab === "orders" ? "No order requests yet" : "No bulk enquiries yet"
          }
          text={
            tab === "orders"
              ? "Your submitted requests will appear here."
              : "Send a quantity enquiry to create your first request."
          }
          href={tab === "orders" ? "/shop/" : "/bulk-order/"}
          action={tab === "orders" ? "Browse catalog" : "New bulk enquiry"}
        />
      )}
      {data &&
        tab === "orders" &&
        data.orders.map((order) => (
          <article className="rw-history" key={order.id}>
            <div className="rw-history-head">
              <div>
                <h2>Order {order.id}</h2>
                <p>
                  {displayDate(order.createdAt)} ·{" "}
                  {order.items.reduce((n, i) => n + i.quantity, 0)} items ·{" "}
                  {money(order.total)}
                </p>
              </div>
              <span className="rw-status">{statusLabel(order.status)}</span>
            </div>
            <details open={order.id === ref || undefined}>
              <summary>View items</summary>
              <RequestItems order={order} />
            </details>
          </article>
        ))}
      {data &&
        tab === "enquiries" &&
        data.enquiries.map((item) => (
          <article className="rw-history" key={item.id}>
            <div className="rw-history-head">
              <div>
                <h2>{item.name}</h2>
                <p>
                  {displayDate(item.createdAt)} · Ref. {item.id}
                </p>
              </div>
              <span className="rw-status">{statusLabel(item.status)}</span>
            </div>
            <p className="rw-desc" style={{ marginTop: 12 }}>
              Quantity requested: {item.quantity}
            </p>
          </article>
        ))}
    </CommercePage>
  );
}
