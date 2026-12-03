"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../icons";
import { useCart } from "../store";

export function Wordmark() {
  return (
    <Link className="rw-brand" href="/" aria-label="Refillwell home">
      <span className="rw-mark" aria-hidden="true">
        <span />
        <span />
      </span>
      refillwell<span className="rw-period">.</span>
    </Link>
  );
}
const menu = [
  ["Products", "/products/"],
  ["Categories", "/categories/"],
  ["Offers", "/offers/"],
  ["Bulk orders", "/bulk-order/"],
  ["How it works", "/how-it-works/"],
  ["About", "/about/"],
  ["Contact", "/contact/"],
];
export function Header() {
  const path = usePathname();
  const [opened, setOpened] = useState(false);
  const navRef = useRef<HTMLButtonElement>(null);
  const cart = useCart();
  const count = Object.values(cart).reduce((sum, n) => sum + n, 0);
  useEffect(() => setOpened(false), [path]);
  function close() {
    setOpened(false);
    navRef.current?.focus();
  }
  return (
    <>
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <div className="rw-strip">
        <div className="rw-container">
          <span>U.S. catalog · Prices in USD</span>
          <span>
            <a href="/orders/">My requests</a>
            <i /> <Link href="/help/">Help center</Link>
          </span>
        </div>
      </div>
      <header className="rw-header">
        <div className="rw-container rw-mast">
          <Wordmark />
          <form className="rw-search" action="/shop/" method="get" key={path}>
            <Icon name="search" size={19} />
            <input
              type="search"
              name="q"
              autoComplete="off"
              aria-label="Search catalog"
              placeholder="Search products, categories and more"
            />
            <button type="submit">Search</button>
          </form>
          <div className="rw-actions">
            <Link href="/wishlist/" aria-label="Wishlist">
              <Icon name="heart" />
              <span>Wishlist</span>
            </Link>
            <Link
              className="rw-cart"
              href="/cart/"
              aria-label={"Bag, " + count + " items"}
            >
              <Icon name="bag" />
              <span>Bag</span>
              <b>{count}</b>
            </Link>
            <button
              className="rw-menu"
              ref={navRef}
              aria-label={opened ? "Close menu" : "Open menu"}
              aria-expanded={opened}
              onClick={() => setOpened(!opened)}
            >
              <Icon name={opened ? "x" : "menu"} />
            </button>
          </div>
        </div>
        <nav
          className={"rw-nav " + (opened ? "is-open" : "")}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
          aria-label="Main navigation"
        >
          <div className="rw-container">
            <div>
              {menu.map(([name, href]) => (
                <Link
                  href={href}
                  key={href}
                  onClick={() => setOpened(false)}
                  aria-current={
                    path.replace(/\/$/, "") === href.replace(/\/$/, "")
                      ? "page"
                      : undefined
                  }
                >
                  {name}
                </Link>
              ))}
            </div>
            <Link href="/orders/" className="rw-nav-orders">
              <Icon name="receipt" size={17} />
              My requests
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer className="rw-footer">
      <div className="rw-container">
        <div className="rw-footgrid">
          <div>
            <Wordmark />
            <p>Your health and wellness catalog.</p>
          </div>
          <div>
            <strong>Explore</strong>
            <Link href="/products/">Products</Link>
            <Link href="/shop/">Shop all products</Link>
            <Link href="/categories/">Browse categories</Link>
            <Link href="/offers/">Special offers</Link>
          </div>
          <div>
            <strong>Your lists</strong>
            <Link href="/wishlist/">Wishlist</Link>
            <Link href="/compare/">Compare products</Link>
            <Link href="/orders/">My requests</Link>
          </div>
          <div>
            <strong>Refillwell</strong>
            <Link href="/contact/">Contact us</Link>
            <Link href="/how-it-works/">How it works</Link>
            <Link href="/about/">About us</Link>
            <Link href="/reference/">Source directory</Link>
            <Link href="/bulk-order/">Bulk enquiries</Link>
            <Link href="/help/">Help center</Link>
            <Link href="/delivery-and-returns/">Delivery and returns</Link>
            <Link href="/pharmacy-checks/">Pharmacy checks</Link>
          </div>
        </div>
        <div className="rw-footnote">
          <span>© 2026 Refillwell</span>
          <span>Catalog prices in USD</span>
        </div>
      </div>
    </footer>
  );
}
