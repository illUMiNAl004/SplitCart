"use client";

import { useState } from "react";
import { motion } from "motion/react";
import clsx from "clsx";
import { FEE_SPLIT, PRICES } from "@/lib/site";
import { RollingMoney } from "./Motion";

const MAX_ORDERS = 8;
const grow = { type: "spring", stiffness: 170, damping: 26 } as const;

function CostBar({ label, value, tone }: { label: string; value: number; tone: "alone" | "best" | "other" }) {
  const width = `${(value / (PRICES.shippingAlone * MAX_ORDERS)) * 100}%`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <span className={tone === "best" ? "font-medium text-lime" : "text-muted"}>{label}</span>
        <RollingMoney value={value} className={clsx("text-xl font-semibold", tone === "best" && "text-lime")} />
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-raised">
        <motion.div
          className={clsx(
            "h-full rounded-full transition-colors duration-300",
            tone === "alone" ? "bg-white/70" : tone === "best" ? "bg-lime" : "bg-lime-dim/50",
          )}
          initial={false}
          animate={{ width }}
          transition={grow}
        />
      </div>
    </div>
  );
}

export function PricingSection() {
  const [orders, setOrders] = useState(2);
  const perOrder = orders * PRICES.perOrder;
  const plusWins = PRICES.plusMonthly < perOrder;

  return (
    <section id="pricing" className="mt-28 scroll-mt-24 lg:mt-36">
      <h2 className="text-3xl font-semibold tracking-tight lg:text-5xl">Free for now. 99¢ later.</h2>
      <p className="mt-3 max-w-xl text-lg text-muted">
        You pay nothing during the UMass pilot. After that it&apos;s 99¢ an order, or $4 a month if you order a lot.
      </p>

      <div className="mt-10 rounded-card border border-line/60 bg-surface p-6 lg:p-10">
        <label htmlFor="orders" className="flex items-baseline justify-between gap-4 text-lg">
          <span>How many small orders do you place a month?</span>
          <span className="text-3xl font-semibold tabular-nums">{orders}</span>
        </label>
        <input
          id="orders"
          type="range"
          min={1}
          max={MAX_ORDERS}
          value={orders}
          onChange={(e) => setOrders(Number(e.target.value))}
          className="range mt-5 w-full"
          style={{ "--fill": `${((orders - 1) / (MAX_ORDERS - 1)) * 100}%` } as React.CSSProperties}
        />
        <div className="mt-9 space-y-6">
          <CostBar label="Paying shipping alone" value={orders * PRICES.shippingAlone} tone="alone" />
          <CostBar label="SplitCart, 99¢ an order" value={perOrder} tone={plusWins ? "other" : "best"} />
          <CostBar label="SplitCart Plus, $4 a month" value={PRICES.plusMonthly} tone={plusWins ? "best" : "other"} />
        </div>
        <p className="mt-7 text-sm text-muted">
          Uses Target&apos;s $5.99 shipping and assumes every cart reaches the free-shipping minimum. Plus also gets
          matched first when it&apos;s busy.
        </p>
      </div>

      <h3 className="mt-20 text-2xl font-semibold tracking-tight lg:text-3xl">So how do we make money?</h3>
      <div className="mt-8 grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="text-lg text-white/90">Right now we don&apos;t. Once the fee kicks in, this is where each 99¢ goes:</p>
          <motion.div
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.8 }}
            className="mt-6 flex h-16 gap-1 overflow-hidden rounded-2xl font-semibold"
          >
            {[
              { cents: FEE_SPLIT.costs, cls: "bg-raised text-white" },
              { cents: FEE_SPLIT.kept, cls: "bg-lime text-ink" },
            ].map((p, i) => (
              <motion.div
                data-reveal
                key={p.cents}
                style={{ flexGrow: p.cents, flexBasis: 0, originX: 0 }}
                variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { ...grow, delay: i * 0.18 } } }}
                className={`grid place-items-center ${p.cls}`}
              >
                {p.cents}¢
              </motion.div>
            ))}
          </motion.div>
          <div className="mt-3 flex justify-between gap-4 text-sm text-muted">
            <span>Card processing and running costs</span>
            <span className="text-right">Stays with SplitCart</span>
          </div>
          <p className="mt-5 text-sm text-muted">Our estimate for a five-person order.</p>
        </div>

        <dl className="space-y-7">
          <div>
            <dt className="text-lg font-medium">Stores</dt>
            <dd className="mt-1.5 text-muted">
              We don&apos;t have deals with any stores yet. The pitch to them is one $52 order instead of five tiny ones,
              for a small commission. We&apos;re guessing about $1.20 per student a month, and we&apos;ll test that with a
              few stores first.
            </dd>
          </div>
          <div>
            <dt className="text-lg font-medium">Brands</dt>
            <dd className="mt-1.5 text-muted">
              Later on, a brand could sponsor a campus-wide cart during move-in or finals.
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
