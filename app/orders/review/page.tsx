"use client";
import { useState } from "react";
import Link from "next/link";
import {
  api,
  CommercePage,
  displayDate,
  money,
  RequestItems,
  statusLabel,
  useRequests,
} from "../../cart/commerce";

export default function Review() {
  const { data, error, reload } = useRequests("/api/review"),
    [pending, setPending] = useState(""),
    [failure, setFailure] = useState(""),
    [filter, setFilter] = useState("open");
  async function update(id: string, status: string) {
    if (pending) return;
    setPending(id);
    setFailure("");
    try {
      await api("/api/review", {
        method: "PATCH",
        body: JSON.stringify({ id, status }),
      });
      reload();
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "Unable to update status.");
    } finally {
      setPending("");
    }
  }
  const records = data
    ? [
        ...data.orders.map((order) => ({
          id: order.id,
          order,
          enquiry: null,
          status: order.status,
          createdAt: order.createdAt,
        })),
        ...data.enquiries.map((enquiry) => ({
          id: enquiry.id,
          order: null,
          enquiry,
          status: enquiry.status,
          createdAt: enquiry.createdAt,
        })),
      ]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .filter((item) => filter === "all" || item.status !== "closed")
    : [];
  return (
    <CommercePage
      name="Request review"
      description="Review order requests and bulk enquiries, then update their status."
    >
      <Link href="/orders/" className="rw-textlink">
        Back to My requests
      </Link>
      {error && (
        <p className="rw-alert" role="alert">
          {error}
        </p>
      )}
      {!data && !error && <p role="status">Loading review queue…</p>}
      {data && (
        <>
          <div className="rw-controls">
            {["open", "all"].map((f) => (
              <button
                key={f}
                className="rw-secondary"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "All requests" : "Open requests"}
              </button>
            ))}
          </div>
          {failure && (
            <p role="alert" className="rw-alert">
              {failure}
            </p>
          )}
          {!!data.contacts?.length && (
            <section>
              <h2>Contact inbox</h2>
              {data.contacts
                .filter((c) => filter === "all" || c.status !== "closed")
                .map((c) => (
                  <article className="rw-history" key={c.id}>
                    <h3>{c.topic}</h3>
                    <p>
                      {displayDate(c.createdAt)} · {statusLabel(c.status)} ·{" "}
                      {c.id}
                    </p>
                    <p
                      style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {c.message}
                    </p>
                    <a
                      className="rw-textlink"
                      href={
                        "mailto:" +
                        encodeURIComponent(c.email) +
                        "?subject=" +
                        encodeURIComponent("Refillwell enquiry " + c.id)
                      }
                    >
                      Reply to {c.email}
                    </a>
                    {c.status !== "closed" && (
                      <button
                        className="rw-secondary"
                        disabled={!!pending}
                        onClick={() => update(c.id, "closed")}
                      >
                        Close message
                      </button>
                    )}
                  </article>
                ))}
            </section>
          )}
          {!records.length &&
            !data.contacts?.some(
              (c) => filter === "all" || c.status !== "closed",
            ) && (
              <p className="rw-state">There are no requests in this queue.</p>
            )}
          {records.map((item) => (
            <article className="rw-history" key={item.id}>
              <div className="rw-history-head">
                <div>
                  <h2>
                    {item.order ? "Order request" : "Bulk enquiry"} {item.id}
                  </h2>
                  <p>
                    {displayDate(item.createdAt)}
                    {item.order ? " · " + money(item.order.total) : ""}
                  </p>
                </div>
                <span className="rw-status">{statusLabel(item.status)}</span>
              </div>
              {item.order ? (
                <RequestItems order={item.order} />
              ) : (
                <p className="rw-desc">
                  {item.enquiry.email} · {item.enquiry.name} · Quantity requested:{" "}
                  {item.enquiry.quantity}
                </p>
              )}
              {item.status !== "closed" && (
                <div className="rw-review-actions">
                  {item.status !== "reviewed" && (
                    <button
                      className="rw-secondary"
                      disabled={!!pending}
                      onClick={() => update(item.id, "reviewed")}
                    >
                      Mark reviewed
                    </button>
                  )}
                  <button
                    className="rw-btn"
                    disabled={!!pending}
                    onClick={() => update(item.id, "closed")}
                  >
                    Close request
                  </button>
                </div>
              )}
            </article>
          ))}
        </>
      )}
    </CommercePage>
  );
}
