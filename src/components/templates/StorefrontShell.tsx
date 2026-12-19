"use client";

import { ImmersiveLayer } from "@/components/immersive/ImmersiveLayer";
import { BagToast } from "@/components/immersive/BagToast";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Menu } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/atoms/Logo";
import { SheetDrawer } from "@/components/ui/sheet";
import { LUXURY_EASE } from "@/components/motion/EditorialMotion";
import { cn } from "@/lib/utils";

export interface StorefrontShellProps {
  currentPath?: string;
  announcementBanner?: React.ReactNode;
  cartCount: number;
  onOpenCartDrawer: () => void;
  cartDrawerSlot?: React.ReactNode;
  storePaused?: boolean;
  storePausedMessage?: string;
  children: React.ReactNode;
}

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "Atelier" },
  { href: "/custom-fit", label: "Custom Fit" },
  { href: "/order-lookup", label: "Track Order" },
] as const;

const FOOTER_HOUSE_LINKS = [
  { href: "/about", label: "Brand & Growth Portfolio 2026" },
  { href: "/services", label: "Atelier Services & Bespoke" },
  { href: "/custom-fit", label: "Custom Fit & Measurements" },
  { href: "/press", label: "Press & Editorials" },
] as const;

const FOOTER_SERVICE_LINKS = [
  { href: "/order-lookup", label: "Order Status & Lookup" },
  { href: "/contact", label: "Contact Concierge" },
  { href: "/size-guide", label: "Size & Measurement Guide" },
  { href: "/cart", label: "Shopping Bag" },
] as const;

const FOOTER_POLICY_LINKS = [
  { href: "/policies/shipping", label: "Shipping & Delivery" },
  { href: "/policies/returns", label: "Returns & Fit Adjustments" },
  { href: "/policies/privacy", label: "Privacy & Client Vault" },
  { href: "/policies/terms", label: "Terms of Service" },
] as const;

function isNavLinkActive(href: string, activePath: string): boolean {
  if (!activePath) return false;
  if (href === "/") return activePath === "/";
  if (href === "/order-lookup" && activePath.startsWith("/order/")) {
    return true;
  }
  return activePath === href || activePath.startsWith(`${href}/`);
}

export function StorefrontShell({
  currentPath,
  announcementBanner,
  cartCount,
  onOpenCartDrawer,
  cartDrawerSlot,
  storePaused = false,
  storePausedMessage,
  children,
}: StorefrontShellProps) {
  const pathname = usePathname();
  const activePath = currentPath ?? pathname ?? "";
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:px-4 focus:py-2 focus:text-xs focus:uppercase focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <ImmersiveLayer />
      <BagToast />
      {announcementBanner}

      {storePaused && (
        <div
          role="status"
          className="border-b border-warning/40 bg-warning px-4 py-2 text-center text-xs font-medium text-warning-foreground"
        >
          {storePausedMessage ||
            "Orders are temporarily paused while our Abuja atelier fulfills current bespoke commissions."}
        </div>
      )}

      <header
        className={cn(
          "sticky top-0 z-40 border-b bg-background/95 backdrop-blur-sm transition-[border-color] duration-300",
          isScrolled ? "border-border" : "border-border/60",
        )}
      >
        <div
          className={cn(
            "mx-auto flex items-center gap-8 px-5 sm:px-10",
            "h-[88px]",
          )}
        >
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="-ml-2 inline-flex h-11 w-11 cursor-pointer items-center justify-center text-foreground lg:hidden"
          >
            <Menu className="h-5 w-5" strokeWidth={1.4} />
          </button>
          <Link
            href="/"
            aria-label="Fadé Exclusives home"
            aria-current={activePath === "/" ? "page" : undefined}
            className="mr-auto lg:mr-0"
          >
            <Logo variant="editorial" markClassName="h-7" />
          </Link>

          <nav
            aria-label="Primary storefront navigation"
            className="ml-auto hidden items-center gap-8 lg:flex"
          >
            {NAV_LINKS.map((item) => {
              const isActive = isNavLinkActive(item.href, activePath);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className="nav-link py-3 text-[13px] font-semibold tracking-[-0.005em] text-foreground"
                  data-active={isActive || undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenCartDrawer}
            data-testid="open-cart-button"
            aria-label={`Open shopping bag (${cartCount} items)`}
            className="group relative -mr-2 inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 px-2 text-foreground"
          >
            <svg
              width="22"
              height="24"
              viewBox="0 0 24 26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              aria-hidden="true"
              className="transition-transform duration-500 ease-[cubic-bezier(.2,1.6,.4,1)] group-hover:-translate-y-0.5 group-active:scale-90"
            >
              <path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2" />
            </svg>
            <motion.span
              key={cartCount}
              initial={{ scale: cartCount > 0 ? 1.9 : 1, y: cartCount > 0 ? -3 : 0 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 520, damping: 14 }}
              data-testid="cart-badge-count"
              className="text-[11px] font-semibold tabular"
            >
              {cartCount}
            </motion.span>
          </button>
        </div>
      </header>

      <SheetDrawer
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        side="left"
        title="FADÉ EXCLUSIVES"
        subtitle="African Luxury Fashion House"
      >
        <nav aria-label="Mobile navigation" className="flex flex-col space-y-1.5">
          {NAV_LINKS.map((item) => {
            const isActive = isNavLinkActive(item.href, activePath);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex min-h-[48px] items-center justify-between border-b border-border/60 px-3 text-xs tracking-[0.01em] transition-colors",
                  isActive
                    ? "border-l-2 border-l-accent bg-surface font-bold text-accent"
                    : "font-semibold text-foreground hover:text-accent",
                )}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span className="h-1.5 w-1.5 bg-accent" aria-hidden="true" />
                )}
              </Link>
            );
          })}
          {(() => {
            const isContactActive = isNavLinkActive("/contact", activePath);
            return (
              <Link
                href="/contact"
                aria-current={isContactActive ? "page" : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex min-h-[48px] items-center justify-between border-b border-border/60 px-3 text-xs tracking-[0.01em] transition-colors",
                  isContactActive
                    ? "border-l-2 border-l-accent bg-surface font-bold text-accent"
                    : "font-semibold text-foreground hover:text-accent",
                )}
              >
                <span>Contact Atelier</span>
                {isContactActive && (
                  <span className="h-1.5 w-1.5 bg-accent" aria-hidden="true" />
                )}
              </Link>
            );
          })()}
        </nav>
      </SheetDrawer>

      {cartDrawerSlot}

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border bg-obsidian text-obsidian-foreground">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
            <div className="space-y-4 md:col-span-1">
              <Link
                href="/"
                aria-current={activePath === "/" ? "page" : undefined}
                className="inline-block"
              >
                <Logo variant="editorial" className="text-obsidian-foreground" />
              </Link>
              <p className="text-xs leading-relaxed text-obsidian-foreground/75">
                African luxury. Contemporary expression. Ready-to-wear, made-to-order,
                and bespoke occasionwear tailored in our Abuja, Nigeria atelier.
              </p>
            </div>

            <div>
              <h2 className="text-[11px] font-medium tracking-[0.01em] text-obsidian-foreground/55">
                The House
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FOOTER_HOUSE_LINKS.map((link) => {
                  const isActive = isNavLinkActive(link.href, activePath);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "inline-flex items-center gap-2 transition-colors",
                          isActive
                            ? "font-semibold text-obsidian-foreground underline decoration-1 underline-offset-4"
                            : "text-obsidian-foreground/75 hover:text-obsidian-foreground",
                        )}
                      >
                        {isActive && (
                          <span
                            className="inline-block h-1.5 w-1.5 bg-accent"
                            aria-hidden="true"
                          />
                        )}
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] font-medium tracking-[0.01em] text-obsidian-foreground/55">
                Client Services
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FOOTER_SERVICE_LINKS.map((link) => {
                  const isActive = isNavLinkActive(link.href, activePath);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "inline-flex items-center gap-2 transition-colors",
                          isActive
                            ? "font-semibold text-obsidian-foreground underline decoration-1 underline-offset-4"
                            : "text-obsidian-foreground/75 hover:text-obsidian-foreground",
                        )}
                      >
                        {isActive && (
                          <span
                            className="inline-block h-1.5 w-1.5 bg-accent"
                            aria-hidden="true"
                          />
                        )}
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div>
              <h2 className="text-[11px] font-medium tracking-[0.01em] text-obsidian-foreground/55">
                Legal &amp; Policies
              </h2>
              <ul className="mt-4 space-y-2.5 text-xs">
                {FOOTER_POLICY_LINKS.map((link) => {
                  const isActive = isNavLinkActive(link.href, activePath);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "inline-flex items-center gap-2 transition-colors",
                          isActive
                            ? "font-semibold text-obsidian-foreground underline decoration-1 underline-offset-4"
                            : "text-obsidian-foreground/75 hover:text-obsidian-foreground",
                        )}
                      >
                        {isActive && (
                          <span
                            className="inline-block h-1.5 w-1.5 bg-accent"
                            aria-hidden="true"
                          />
                        )}
                        <span>{link.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-obsidian-foreground/15 pt-8 text-[11px] text-obsidian-foreground/60 sm:flex-row">
            <p>
              © {new Date().getFullYear()} Fadé Exclusive Fashion House Ltd. All
              rights reserved.
            </p>
            <p className="tracking-[0.01em]">
              ABUJA • LONDON • GLOBAL DIASPORA
            </p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {isScrolled && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll back to top"
            className="fixed bottom-6 right-6 z-40 inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-foreground bg-background text-foreground transition-colors duration-300 hover:bg-foreground hover:text-background"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
