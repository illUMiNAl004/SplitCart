"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check, Eye, Lock } from "lucide-react";
import clsx from "clsx";
import { Card, spring } from "./ui";

type Stage = "open" | "ordered" | "arrived" | "settled";
type Viewer = "browser" | "member";

const STAGES: { key: Stage; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "ordered", label: "Ordered" },
  { key: "arrived", label: "Arrived" },
  { key: "settled", label: "Settled" },
];

type Cell = { state: "yes" | "optin" | "no"; text: string };

const MATRIX: { label: string; get: (viewer: Viewer, stage: Stage) => Cell }[] = [
  {
    label: "Pickup spot",
    get: () => ({ state: "yes", text: "Public lobby" }),
  },
  {
    label: "Cart chat",
    get: (v) => (v === "member" ? { state: "yes", text: "Active" } : { state: "no", text: "Locked" }),
  },
  {
    label: "Phone numbers",
    get: (v, s) => {
      if (v === "browser") return { state: "no", text: "Hidden" };
      if (s === "settled") return { state: "no", text: "Auto-hidden" };
      return { state: "optin", text: "Opt-in only" };
    },
  },
  {
    label: "Host @venmo",
    get: (v, s) => {
      if (v === "browser") return { state: "no", text: "Hidden" };
      if (s === "open") return { state: "no", text: "Locked" };
      if (s === "settled") return { state: "no", text: "Auto-hidden" };
      return { state: "yes", text: "Unlocked" };
    },
  },
  {
    label: "Order # ref",
    get: (v, s) => {
      if (v === "browser") return { state: "no", text: "Hidden" };
      if (s === "open") return { state: "no", text: "After checkout" };
      return { state: "yes", text: "Visible" };
    },
  },
];

export function PrivacyMatrix() {
  const [viewer, setViewer] = useState<Viewer>("member");
  const [stage, setStage] = useState<Stage>("open");

  return (
    <Card className="lg:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Viewer switch */}
        <div className="inline-flex rounded-full bg-raised p-1">
          {(["browser", "member"] as const).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setViewer(v)}
              className="relative rounded-full px-4 py-1.5 text-sm font-medium"
            >
              {viewer === v && (
                <motion.span layoutId="viewer-pill" transition={spring} className="absolute inset-0 rounded-full bg-lime" />
              )}
              <span className={clsx("relative", viewer === v ? "text-ink" : "text-muted hover:text-white")}>
                {v === "browser" ? "Non-member" : "Cart member"}
              </span>
            </button>
          ))}
        </div>

        {/* Stage pills */}
        <div className="flex flex-wrap gap-1.5">
          {STAGES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setStage(s.key)}
              className={clsx(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                stage === s.key
                  ? "border-lime bg-lime/15 text-lime"
                  : "border-line bg-transparent text-muted hover:border-muted hover:text-white",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 divide-y divide-line/60 overflow-hidden rounded-2xl border border-line/70">
        {MATRIX.map((row) => {
          const cell = row.get(viewer, stage);
          return (
            <div key={row.label} className="flex items-center justify-between gap-4 bg-raised/40 px-4 py-3.5">
              <span className="text-sm font-medium text-white">{row.label}</span>
              <motion.span
                key={`${viewer}-${stage}-${row.label}`}
                initial={{ opacity: 0.4, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.15 }}
                className={clsx(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                  cell.state === "yes" && "bg-lime/15 text-lime",
                  cell.state === "optin" && "bg-[#f5a524]/15 text-[#f5a524]",
                  cell.state === "no" && "bg-raised text-muted",
                )}
              >
                {cell.state === "yes" && <Check size={12} strokeWidth={3} />}
                {cell.state === "optin" && <Eye size={12} />}
                {cell.state === "no" && <Lock size={11} />}
                {cell.text}
              </motion.span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
