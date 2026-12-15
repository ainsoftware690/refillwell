"use client";
import { useEffect, useState } from "react";
import { CommercePage, api } from "../cart/commerce";
type Job = { ref: string; event: string; recipient: string };
export default function Staff() {
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    const result = await api<{ pending: Job[] }>("/api/admin/mail");
    setJobs(result.pending);
  }
  useEffect(() => {
    void load().catch(() => setJobs(null));
  }, []);
  async function action(path: string, body: object) {
    setBusy(true);
    setError("");
    try {
      await api(path, { method: "POST", body: JSON.stringify(body) });
      if ("logout" in body) location.replace("/admin/");
      else await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <CommercePage name="Staff workspace">
      {error && (
        <p role="alert" className="rw-alert">
          {error}
        </p>
      )}
      {jobs === null ? (
        <form
          className="rw-form rw-card"
          onSubmit={(e) => {
            e.preventDefault();
            void action("/api/staff", {
              secret: new FormData(e.currentTarget).get("secret"),
            });
          }}
        >
          <label>
            Staff access key
            <input
              required
              name="secret"
              type="password"
              autoComplete="current-password"
            />
          </label>
          <button className="rw-btn" disabled={busy}>
            Sign in
          </button>
        </form>
      ) : (
        <>
          <nav className="rw-controls">
            <a className="rw-btn" href="/admin/orders/">
              Orders
            </a>
            <a className="rw-secondary" href="/orders/review/">
              Messages &amp; bulk enquiries
            </a>
            <a className="rw-secondary" href="/support-desk/">
              Chats
            </a>
            <button
              disabled={busy}
              onClick={() => action("/api/staff", { logout: true })}
            >
              Sign out
            </button>
          </nav>
          <h2>Pending email</h2>
          <p>Showing up to 100 emails awaiting provider acceptance.</p>
          {!jobs.length && <p>No pending messages.</p>}
          {jobs.map((job) => (
            <article
              className="rw-history"
              key={job.ref + job.event + job.recipient}
            >
              {job.event} · {job.ref} · {job.recipient}{" "}
              <button
                className="rw-textlink"
                disabled={busy}
                onClick={() => action("/api/admin/mail", { ref: job.ref })}
              >
                Retry pending emails for this ticket
              </button>
            </article>
          ))}
        </>
      )}
    </CommercePage>
  );
}
