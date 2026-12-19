"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { usePublicBanners } from "@/services/banners/banners.hooks";
import { useProductsInfinite } from "@/services/products/products.hooks";
import { useCollectionsInfinite } from "@/services/collections/collections.hooks";
import { usePublicPress } from "@/services/content/content.hooks";
import { useCartStore } from "@/stores/cart.store";
import { useUiStore } from "@/stores/ui.store";
import { BannerBar } from "@/components/modules/BannerBar";
import { ProductGrid } from "@/components/modules/ProductGrid";
import { RunwaySection } from "@/components/modules/RunwaySection";
import type { QuickAddPayload } from "@/components/molecules/ProductCard";
import { CollectionCard } from "@/components/molecules/CollectionCard";
import { PressCard } from "@/components/molecules/PressCard";
import { AtelierFaqSection } from "@/components/modules/AtelierFaqSection";
import {
  EditorialReveal,
  LUXURY_EASE,
  ScrollWordReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/EditorialMotion";
import {
  GsapMarquee,
  GsapParallaxFrame,
} from "@/components/motion/GsapScrollEffects";
import { cn } from "@/lib/utils";

const COMMISSION_STEPS = [
  {
    step: "0 · 1",
    title: "Select or Submit Fit",
    detail:
      "Choose a 2026 Ready-to-Wear piece or submit your bespoke measurements and event details through our Custom Fit studio.",
  },
  {
    step: "0 · 2",
    title: "50% Atelier Deposit",
    detail:
      "Reserve stock for 48 hours or initiate Made-to-Order production with a 50% direct bank transfer and instant order code.",
  },
  {
    step: "0 · 3",
    title: "Hand-Looming & Fittings",
    detail:
      "Our Abuja master cutters chalk, embroider, and finish your silhouette with milestone updates and mid-production checks.",
  },
  {
    step: "0 · 4",
    title: "White-Glove Dispatch",
    detail:
      "Delivered via Abuja White-Glove Courier or insured global DHL Express, backed by complimentary 14-day fit adjustments.",
  },
];

const MARQUEE_PILLARS = [
  "ABUJA, NIGERIA ATELIER",
  "HAND-LOOMED ASO-OKE",
  "50% BESPOKE DEPOSIT",
  "ARCHITECTURAL AGBADAS",
  "ZARI HAND EMBROIDERY",
  "ZERO THIRD-PARTY VENDORS",
  "WORLDWIDE DHL DISPATCH",
];

export function HomeContainer() {
  const { data: banners = [] } = usePublicBanners();
  const {
    data: productsData,
    isLoading: productsLoading,
    isError: productsError,
  } = useProductsInfinite({
    limit: 12,
  });
  const { data: collectionsData } = useCollectionsInfinite({ limit: 3 });
  const { data: pressItems = [] } = usePublicPress();

  const promoStrip = banners.find((b) => b.type === "promo_strip");
  const allProducts = productsData?.pages.flatMap((p) => p.items) ?? [];
  const featuredProducts = allProducts.slice(0, 6);
  const collections = collectionsData?.pages.flatMap((p) => p.items) ?? [];

  const addItem = useCartStore((s) => s.addItem);
  const favoriteProductIds = useCartStore((s) => s.favoriteProductIds);
  const toggleFavorite = useCartStore((s) => s.toggleFavorite);
  const setCartDrawerOpen = useUiStore((s) => s.setCartDrawerOpen);

  const [activeStepIndex, setActiveStepIndex] = React.useState(0);
  const [copiedCode, setCopiedCode] = React.useState(false);
  const lookbookTrackRef = React.useRef<HTMLDivElement | null>(null);

  const scrollLookbooks = (direction: "prev" | "next") => {
    const el = lookbookTrackRef.current;
    if (!el) return;
    const step = Math.min(540, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: direction === "next" ? step : -step,
      behavior: "smooth",
    });
  };

  const handleCopyPrivilegeCode = () => {
    navigator.clipboard?.writeText("FADE10").catch(() => undefined);
    setCopiedCode(true);
    toast.success("Code FADE10 copied. Apply it at checkout for 10% off.");
    window.setTimeout(() => setCopiedCode(false), 2200);
  };

  const handleAddItems = (payloads: QuickAddPayload[]) => {
    payloads.forEach((payload) =>
      addItem({
        variantId: payload.variantId,
        productId: payload.productId,
        qty: 1,
        productNameHint: payload.productName,
        productSlugHint: payload.productSlug,
        variantLabelHint: payload.variantLabel,
        imageUrlHint: payload.imageUrl,
      }),
    );
    const first = payloads[0];
    toast.success(
      payloads.length === 1 && first
        ? `Added ${first.productName} (${first.variantLabel}) to your bag.`
        : `Added ${payloads.length} pieces to your bag.`,
    );
    setCartDrawerOpen(true);
  };

  const handleQuickAdd = (payload: QuickAddPayload) => handleAddItems([payload]);

  const handleToggleFavorite = (productId: string, productName: string) => {
    const added = toggleFavorite(productId);
    toast.success(
      added
        ? `Saved ${productName} to your favorites.`
        : `Removed ${productName} from favorites.`,
    );
  };

  return (
    <div>
      {/* RUNWAY: the first screen is the product */}
      <RunwaySection
        products={allProducts}
        isLoading={productsLoading}
        onAddItems={handleAddItems}
      />

      {promoStrip && <BannerBar banner={promoStrip} />}

      <div className="border-y border-border py-4">
        <GsapMarquee
          items={MARQUEE_PILLARS}
          speed={30}
          itemClassName="text-[11px] font-medium uppercase tracking-[0.22em] text-foreground"
        />
      </div>

      {/* FEATURED PIECES */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <EditorialReveal className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="max-w-[16ch] text-4xl font-normal leading-[1.02] tracking-[-0.03em] sm:text-6xl">
              The 2026 pieces
            </h2>
            <Link
              href="/shop"
              className="group inline-flex min-h-11 items-center gap-3 text-sm font-medium"
            >
              <span className="link-draw">Shop the full collection</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(.2,1.6,.4,1)] group-hover:translate-x-1" strokeWidth={1.4} />
            </Link>
          </EditorialReveal>

          <div className="mt-12 sm:mt-16">
            <ProductGrid
              items={featuredProducts}
              isLoading={productsLoading}
              isError={productsError}
              favoriteProductIds={favoriteProductIds}
              onToggleFavorite={handleToggleFavorite}
              onQuickAdd={handleQuickAdd}
            />
          </div>
        </div>
      </section>

      {/* MANIFESTO: asymmetric split, image bleeds to the edge */}
      <section className="bg-surface">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-center px-5 py-20 sm:px-10 sm:py-28 lg:col-span-7 lg:pr-20">
            <ScrollWordReveal
              text="African fashion does not need to imitate global luxury to belong to it. Every agbada, senator set and fila is cut, embroidered and finished by hand in Abuja, then fitted to the person who will wear it."
              accentWords={["luxury", "Abuja", "hand"]}
            />
            <dl className="mt-14 grid max-w-xl grid-cols-1 border-t border-border sm:grid-cols-3">
              {[
                ["Abuja", "Cut and finished in-house"],
                ["50% deposit", "Made-to-order commissions"],
                ["48-hour hold", "On verified transfers"],
              ].map(([k, v]) => (
                <div key={k} className="border-b border-border py-5 sm:border-b-0 sm:pr-6">
                  <dt className="text-lg font-normal tracking-[-0.01em]">{k}</dt>
                  <dd className="mt-1 text-xs text-muted-foreground">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm font-medium">
              <Link href="/services" className="link-draw min-h-11 py-3">
                Atelier services
              </Link>
              <Link href="/about" className="link-draw min-h-11 py-3">
                Read the portfolio
              </Link>
            </div>
          </div>
          <div className="relative min-h-[520px] overflow-hidden lg:col-span-5 lg:min-h-[760px]">
            <GsapParallaxFrame className="absolute inset-0">
              <img
                src="/images/garments/senator-obsidian-kaftan.jpg"
                alt="Model in a black chevron-seamed kaftan standing against a sandstone wall"
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </GsapParallaxFrame>
          </div>
        </div>
      </section>

      {/* COMMISSIONING */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <EditorialReveal className="space-y-6 lg:col-span-4">
              <h2 className="text-4xl font-normal leading-[1.02] tracking-[-0.03em] sm:text-5xl">
                From the Abuja loom to your wardrobe
              </h2>
              <p className="max-w-[38ch] text-sm leading-relaxed text-muted-foreground">
                Clear milestones, transparent bank transfers and a named
                atelier contact at every stage.
              </p>
              <button
                type="button"
                onClick={handleCopyPrivilegeCode}
                className="group flex w-full max-w-sm cursor-pointer items-center justify-between border border-foreground px-5 py-4 text-left transition-colors duration-300 hover:bg-foreground hover:text-background"
              >
                <span>
                  <span className="block text-[10px] uppercase tracking-[0.16em] opacity-60">
                    First commission, 10% off ready-to-wear
                  </span>
                  <span className="mt-1 block font-mono text-sm tracking-[0.18em]">
                    FADE10
                  </span>
                </span>
                {copiedCode ? (
                  <Check className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <Copy className="h-4 w-4" strokeWidth={1.3} />
                )}
              </button>
            </EditorialReveal>

            <ol className="lg:col-span-8">
              {COMMISSION_STEPS.map((item, idx) => {
                const isActive = activeStepIndex === idx;
                return (
                  <li key={item.step} className="border-t border-border last:border-b">
                    <button
                      type="button"
                      onClick={() => setActiveStepIndex(idx)}
                      aria-expanded={isActive}
                      className="grid w-full cursor-pointer grid-cols-[3.5rem_1fr_auto] items-baseline gap-4 py-6 text-left sm:grid-cols-[5rem_1fr_auto]"
                    >
                      <span className="text-sm tabular text-muted-foreground">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className={cn("text-2xl tracking-[-0.02em] transition-colors duration-300 sm:text-3xl", isActive ? "text-foreground" : "text-foreground/55")}>
                        {item.title}
                      </span>
                      <span aria-hidden="true" className={cn("text-xl transition-transform duration-500 ease-[cubic-bezier(.2,1.6,.4,1)]", isActive && "rotate-45")}>
                        +
                      </span>
                    </button>
                    <div
                      className="grid transition-[grid-template-rows] duration-700 ease-[var(--ease-silk)]"
                      style={{ gridTemplateRows: isActive ? "1fr" : "0fr" }}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-[56ch] pb-7 pl-[4.5rem] text-sm leading-relaxed text-muted-foreground sm:pl-[6rem]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* LOOKBOOKS */}
      {collections.length > 0 && (
        <section className="border-t border-border py-20 sm:py-28">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <EditorialReveal className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="text-4xl font-normal leading-[1.02] tracking-[-0.03em] sm:text-6xl">
                Lookbooks
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollLookbooks("prev")}
                  aria-label="Scroll lookbooks left"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center transition-transform duration-500 ease-[cubic-bezier(.2,1.6,.4,1)] hover:-translate-x-1"
                >
                  <ArrowLeft className="h-5 w-5" strokeWidth={1.3} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollLookbooks("next")}
                  aria-label="Scroll lookbooks right"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center transition-transform duration-500 ease-[cubic-bezier(.2,1.6,.4,1)] hover:translate-x-1"
                >
                  <ArrowRight className="h-5 w-5" strokeWidth={1.3} />
                </button>
                <Link href="/collections" className="link-draw ml-4 min-h-11 py-3 text-sm font-medium">
                  All lookbooks
                </Link>
              </div>
            </EditorialReveal>

            <div
              ref={lookbookTrackRef}
              className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 scroll-smooth scrollbar-luxury"
            >
              {collections.map((col, idx) => (
                <motion.div
                  key={col.id}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.6,
                    delay: Math.min(idx * 0.08, 0.24),
                    ease: LUXURY_EASE,
                  }}
                  className="w-[86vw] shrink-0 snap-start sm:w-[460px] lg:w-[520px]"
                >
                  <CollectionCard {...col} className="h-full" />
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PRESS */}
      {pressItems.length > 0 && (
        <section className="bg-surface py-20 sm:py-24">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
            <EditorialReveal className="flex flex-wrap items-end justify-between gap-6">
              <h2 className="text-4xl font-normal leading-[1.02] tracking-[-0.03em] sm:text-5xl">
                In the press
              </h2>
              <Link href="/press" className="link-draw min-h-11 py-3 text-sm font-medium">
                Press archive
              </Link>
            </EditorialReveal>

            <StaggerContainer className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {pressItems.slice(0, 3).map((item) => (
                <StaggerItem key={item.id}>
                  <PressCard {...item} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      <AtelierFaqSection />
    </div>
  );
}
