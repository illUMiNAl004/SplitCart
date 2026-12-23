"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Lock, MapPin, ShieldCheck, Unlock } from "lucide-react";
import { Card, ToggleSwitch, spring } from "./ui";

const VENMO_STEPS = [
  { key: "open", label: "Open", unlocked: false, display: "@••••••••", status: "Hidden until checkout" },
  { key: "ordered", label: "Ordered", unlocked: true, display: "@rose-umass", status: "Order #9042 posted" },
  { key: "settled", label: "Settled", unlocked: false, display: "@••••••••", status: "Auto-hidden after pickup" },
] as const;

const SPOTS = ["Berkshire DC", "Franklin Lobby", "Campus Center"] as const;

export function SafetyShowcase() {
  const [shareDemo, setShareDemo] = useState(false);
  const [venmoIdx, setVenmoIdx] = useState(0);
  const [spotIdx, setSpotIdx] = useState(0);

  const step = VENMO_STEPS[venmoIdx];

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      {/* 1. Interactive phone mask toggle */}
      <Card className="flex flex-col justify-between gap-5 lg:p-6">
        <div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-2.5 py-1 text-xs font-medium text-lime">
              {shareDemo ? <Unlock size={12} /> : <Lock size={12} />}
              {shareDemo ? "Shared" : "Private"}
            </span>
            <ToggleSwitch checked={shareDemo} onChange={setShareDemo} label="Preview phone sharing toggle" />
          </div>
          <div className="mt-4 rounded-2xl border border-line/70 bg-raised/70 px-4 py-3">
            <div className="text-[11px] uppercase tracking-[0.12em] text-muted">Your number</div>
            <AnimatePresence mode="wait">
              <motion.div
                key={shareDemo ? "shown" : "masked"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className={`mt-1 text-lg font-semibold tracking-tight ${shareDemo ? "text-white" : "text-muted"}`}
              >
                {shareDemo ? "(413) 555-0142" : "(413) •••-••••"}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div>
          <div className="text-lg font-semibold">Phones stay private</div>
          <div className="mt-1 text-sm text-muted">Use cart chat. Opt in per cart.</div>
        </div>
      </Card>

      {/* 2. Interactive Venmo lock stages */}
      <Card className="flex flex-col justify-between gap-5 lg:p-6">
        <div>
          <div className="flex gap-1.5 rounded-full bg-raised p-1">
            {VENMO_STEPS.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setVenmoIdx(i)}
                className="relative flex-1 rounded-full py-1 text-xs font-medium transition-colors"
              >
                {venmoIdx === i && (
                  <motion.span
                    layoutId="venmo-pill"
                    transition={spring}
                    className="absolute inset-0 rounded-full bg-lime"
                  />
                )}
                <span className={`relative ${venmoIdx === i ? "text-ink" : "text-muted hover:text-white"}`}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-line/70 bg-raised/70 px-4 py-3">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.12em] text-muted">
              <span>Host Venmo</span>
              {step.unlocked ? (
                <Check size={13} className="text-lime" strokeWidth={3} />
              ) : (
                <Lock size={12} className="text-muted" />
              )}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={step.key}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="mt-1 flex items-baseline justify-between gap-2"
              >
                <span className={`text-lg font-semibold ${step.unlocked ? "text-lime" : "text-muted"}`}>
                  {step.display}
                </span>
                <span className="truncate text-xs text-muted">{step.status}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div>
          <div className="text-lg font-semibold">Venmo locks till checkout</div>
          <div className="mt-1 text-sm text-muted">Order # first. Both confirm.</div>
        </div>
      </Card>

      {/* 3. Public campus pickup spots */}
      <Card className="flex flex-col justify-between gap-5 lg:p-6">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-2.5 py-1 text-xs font-medium text-lime">
            <ShieldCheck size={12} /> Verified lobbies
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {SPOTS.map((spot, i) => (
              <button
                key={spot}
                type="button"
                onClick={() => setSpotIdx(i)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  spotIdx === i
                    ? "border-lime bg-lime text-ink"
                    : "border-line bg-raised text-white/80 hover:border-muted"
                }`}
              >
                <MapPin size={11} /> {spot}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-muted">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
            </span>
            Well-lit · public · no dorm rooms
          </div>
        </div>
        <div>
          <div className="text-lg font-semibold">Safe pickup + block</div>
          <div className="mt-1 text-sm text-muted">Flag &amp; block in one tap.</div>
        </div>
      </Card>
    </div>
  );
}
