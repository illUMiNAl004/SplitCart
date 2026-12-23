"use client";

import { Check, Minus } from "lucide-react";
import clsx from "clsx";
import { COMPARISON_ROWS, COMPETITORS, type MatrixMark } from "@/lib/site";
import { Card } from "./ui";

function Mark({ mark, highlight }: { mark: MatrixMark; highlight?: boolean }) {
  if (mark.kind === "yes") {
    return (
      <span
        className={clsx(
          "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
          highlight ? "bg-lime text-ink" : "bg-lime/15 text-lime",
        )}
      >
        <Check size={12} strokeWidth={3} /> {mark.label}
      </span>
    );
  }
  if (mark.kind === "partial") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#f5a524]/15 px-2.5 py-1 text-xs font-medium text-[#f5a524]">
        {mark.label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted">
      {mark.label === "No" ? <Minus size={14} /> : mark.label}
    </span>
  );
}

export function ComparisonSection() {
  return (
    <section id="compare" className="mt-24 scroll-mt-24">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight lg:text-4xl">Why not a group chat?</h2>
          <p className="mt-1 text-muted">Matching, fee math, and campus safety built in.</p>
        </div>
      </div>

      <Card flush className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line/70">
              <th className="px-5 py-4 text-xs font-medium uppercase tracking-[0.12em] text-muted">Capability</th>
              {COMPETITORS.map((c) => {
                const isSC = c.key === "splitcart";
                return (
                  <th
                    key={c.key}
                    className={clsx(
                      "px-4 py-4 text-center text-sm font-semibold",
                      isSC ? "bg-lime/[0.08] text-lime" : "text-white/80",
                    )}
                  >
                    {c.name}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.feature}>
                <td className="px-5 py-4 text-sm font-medium text-white">{row.feature}</td>
                {COMPETITORS.map((c) => {
                  const isSC = c.key === "splitcart";
                  return (
                    <td
                      key={c.key}
                      className={clsx("px-4 py-4 text-center", isSC && "bg-lime/[0.06]")}
                    >
                      <Mark mark={row.values[c.key]} highlight={isSC} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
