import "./globals.css";
import type { ReactNode } from "react";
import SupportChat from "./components/SupportChat";
import { Header, Footer } from "./components/Shell";
export const metadata = {
  title: {
    default: "Refillwell | Everyday health & wellness",
    template: "%s | Refillwell",
  },
  description:
    "Browse health and wellness products, compare pack sizes and manage your catalog requests with Refillwell.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-US">
      <body>
        <Header />
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <Footer />
        <SupportChat />
      </body>
    </html>
  );
}
