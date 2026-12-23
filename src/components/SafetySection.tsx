"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Lock } from "lucide-react";
import clsx from "clsx";
import { Avatar, ToggleSwitch, spring } from "./ui";

// Mirrors canSeeMemberPhone / canSeeHostVenmo in lib/safety.ts.
const STAGES = [
  { label: "Browsing", note: "You're looking at Rose's cart but haven't joined.", phone: false, venmo: false },
  { label: "Joined", note: "You're in the cart. You talk in the cart chat.", phone: true, venmo: false },
  { label: "Ordered", note: "Rose paid the store and posted the order number. Now you pay her back.", phone: true, venmo: true },
  { label: "Settled", note: "Everyone has their stuff. Contact details disappear.", phone: false, venmo: false },
] as const;

const RULES = [
  { t: "You pay after they order", d: "The host pays the store and posts the order number. Only then does their Venmo show up. Both people confirm the payment." },
  { t: "Lobbies, not dorm rooms", d: "Every cart has a public pickup spot, like a dining commons or a service desk." },
  { t: "Block and they're gone", d: "One tap hides your messages and number from them and keeps you out of each other's matches." },
];

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex h-14 items-center justify-between gap-4 border-t border-line/60">
      <span className="text-muted">{label}</span>
      <span className="relative overflow-hidden text-right">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value ?? "hidden"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={spring}
            className={clsx("flex items-center justify-end gap-2 font-medium", !value && "text-muted")}
          >
            {value ?? (
              <>
                <Lock size={14} /> Hidden
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  );
}

export function SafetySection() {
  const [i, setI] = useState(0);
  const [shares, setShares] = useState(false);
  const stage = STAGES[i];

  return (
    <section id="safety" className="mt-28 scroll-mt-24 lg:mt-36">
      <h2 className="max-w-3xl text-3xl font-semibold tracking-tight lg:text-5xl">
        You&apos;re splitting with strangers. Here&apos;s what they see.
      </h2>
      <p className="mt-3 max-w-xl text-lg text-muted">
        Rose is hosting a Target cart. Step through it and watch what other students can see about her.
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="rounded-card border border-line/60 bg-surface p-5 sm:p-7">
          <div role="group" aria-label="Cart stage" className="flex rounded-full bg-raised p-1">
            {STAGES.map((s, k) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={k === i}
                onClick={() => setI(k)}
                className="relative flex-1 rounded-full py-2.5 text-sm font-medium"
              >
                {k === i && (
                  <motion.span layoutId="stage-pill" transition={spring} className="absolute inset-0 rounded-full bg-lime" />
                )}
                <span className={clsx("relative transition-colors", k === i ? "text-ink" : "text-white/70")}>{s.label}</span>
              </button>
            ))}
          </div>
          <p className="mt-5 min-h-12 text-white/90" aria-live="polite">
            {stage.note}
          </p>

          <div className="mt-4 flex items-center gap-3 pb-5">
            <Avatar name="Rose" size={48} />
            <div>
              <div className="text-xl font-semibold">Rose</div>
              <div className="text-muted">Southwest</div>
            </div>
          </div>
          <Field label="Phone" value={stage.phone && shares ? "(413) 555-0101" : null} />
          <Field label="Venmo" value={stage.venmo ? "@rose-umass" : null} />
          <Field label="Pickup" value="Berkshire DC lobby" />
          <div className="flex items-center justify-between gap-4 border-t border-line/60 pt-5">
            <span className="text-sm text-muted">Rose shares her number with this cart. It&apos;s off unless she turns it on.</span>
            <ToggleSwitch checked={shares} onChange={setShares} label="Rose shares her number with this cart" />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-8">
          <dl className="space-y-7">
            {RULES.map((r) => (
              <div key={r.t}>
                <dt className="text-lg font-medium">{r.t}</dt>
                <dd className="mt-1.5 text-muted">{r.d}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-line/60 pt-6 text-sm text-muted">
            This version is a demo, so we don&apos;t verify .edu emails yet. That has to work before real orders do.{" "}
            <Link href="/safety" className="text-white underline underline-offset-4 hover:text-lime">
              More on safety
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
