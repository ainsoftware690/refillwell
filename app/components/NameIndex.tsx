"use client";
import { useState } from "react";
import Link from "next/link";
import { products, productHref } from "../catalog";
const entries = products.slice().sort((a, b) => a.name.localeCompare(b.name));
const letters = [...new Set(entries.map((p) => p.name[0].toUpperCase()))];
export default function NameIndex() {
  const [letter, select] = useState("");
  const matches = entries.filter((p) => p.name[0].toUpperCase() === letter);
  return (
    <section id="name-index" className="rw-home-section rw-nameindex">
      <div className="rw-titlebar">
        <h2>Find a product A–Z</h2>
      </div>
      <p>Choose the first letter of the product name.</p>
      <div className="rw-letters">
        {letters.map((l) => (
          <button
            key={l}
            onClick={() => select(letter === l ? "" : l)}
            aria-pressed={letter === l}
            aria-controls="name-matches"
          >
            {l}
          </button>
        ))}
      </div>
      <div id="name-matches">
        {letter && (
          <>
            <p role="status">
              {matches.length} {matches.length === 1 ? "listing" : "listings"}{" "}
              under {letter}
            </p>
            <ul>
              {matches.map((p) => (
                <li key={p.id}>
                  <Link href={productHref(p)}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
