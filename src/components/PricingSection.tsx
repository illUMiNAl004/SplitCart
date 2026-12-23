"use client";

import { Check, Store } from "lucide-react";
import clsx from "clsx";
import { EXTRA_STREAMS, PRICING_TIERS } from "@/lib/site";
import { Card } from "./ui";

export function PricingSection() {
  return (
    <section id="pricing" className="mt-24 scroll-mt-24">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight lg:text-4xl">Pricing &amp; business model</h2>
          <p className="mt-1 text-muted">Free for students during the UMass pilot. Here&apos;s how SplitCart sustains itself.</p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 text-xs font-semibold text-lime">
          Pilot fee: $0.00
        </span>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {PRICING_TIERS.map((tier) => (
          <Card
            key={tier.id}
            className={clsx(
              "flex flex-col justify-between gap-6 lg:p-7",
              tier.highlight && "border-lime/50 bg-gradient-to-b from-lime/[0.07] to-surface",
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-lg font-semibold">{tier.name}</span>
                <span
                  className={clsx(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                    tier.id === "order-fee" && "bg-lime/15 text-lime",
                    tier.id === "plus" && "bg-raised text-white",
                    tier.id === "partners" && "bg-[#f5a524]/15 text-[#f5a524]",
                  )}
                >
                  {tier.badge}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tracking-tight text-white">{tier.price}</span>
                <span className="text-sm text-muted">{tier.unit}</span>
              </div>

              <ul className="mt-5 space-y-2.5 text-sm text-muted">
                {tier.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    {tier.id === "partners" ? (
                      <Store size={14} className="mt-0.5 shrink-0 text-[#f5a524]" />
                    ) : (
                      <Check size={14} className="mt-0.5 shrink-0 text-lime" strokeWidth={3} />
                    )}
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="mr-1 uppercase tracking-[0.12em]">Long-term streams</span>
        {EXTRA_STREAMS.map((s) => (
          <span key={s} className="rounded-full border border-line bg-surface px-3 py-1 text-white/80">
            {s}
          </span>
        ))}
      </div>
    </section>
  );
}
