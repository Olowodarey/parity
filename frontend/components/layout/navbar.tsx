"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Menu, X } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { WalletButton } from "@/components/wallet/wallet-button";
import { cn } from "@/lib/cn";

/** Real app routes — landing-page anchor links removed. */
const NAV_LINKS = [
  { label: "Markets", href: "/markets" },
  { label: "True cost", href: "/true-cost" },
  { label: "Across chains", href: "/venues" },
  { label: "Mispricing", href: "/arbitrage" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Compare", href: "/compare" },
  { label: "Methodology", href: "/methodology" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // An asset detail page (/assets/:symbol) belongs to Markets.
  const isActive = (href: string) =>
    href === "/markets"
      ? pathname === "/markets" || pathname.startsWith("/assets")
      : pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on resize to desktop.
  useEffect(() => {
    if (!open) return;
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled || open
          ? "border-b border-line bg-base/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-6">
        <Link href="/" className="rounded-md" aria-label="Parity, home">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-0.5 lg:flex">
          {pathname !== "/" && (
            <li>
              <Link
                href="/"
                className="mr-1 inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink"
              >
                <House className="size-4" aria-hidden />
                Home
              </Link>
            </li>
          )}
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-card text-ink"
                      : "text-muted hover:bg-card/60 hover:text-ink",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <WalletButton />
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="grid size-10 place-items-center rounded-lg border border-line text-ink lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-base/95 backdrop-blur-xl lg:hidden">
          <ul className="mx-auto flex w-full max-w-[1200px] flex-col gap-1 px-6 py-4">
            {pathname !== "/" && (
              <li>
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-3 text-base text-muted transition-colors hover:bg-card hover:text-ink"
                >
                  <House className="size-4" aria-hidden />
                  Home
                </Link>
              </li>
            )}
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-3 text-base transition-colors",
                      active
                        ? "bg-card text-ink"
                        : "text-muted hover:bg-card hover:text-ink",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <WalletButton className="w-full justify-center" />
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
