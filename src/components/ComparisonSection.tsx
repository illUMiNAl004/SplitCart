"use client";

import { motion } from "motion/react";
import { Check, MapPin } from "lucide-react";
import clsx from "clsx";
import { ALTERNATIVES } from "@/lib/site";
import { Avatar } from "./ui";

const CHAT = [
  { who: "Maya", text: "anyone ordering from target today??" },
  { who: "Jordan", text: "ordered last night 😭" },
  { who: "Sam", text: "what's the minimum again" },
  { who: "Maya", text: "35, i'm at like 10" },
  { who: "Priya", text: "wait i might need shampoo. tmrw?" },
  { who: "Maya", text: "nvm just paid the shipping" },
];

const CART = [
  { who: "Rose", text: "opened a Target cart", amount: "$14.50" },
  { who: "Maya", text: "matched, same area", amount: "$24.40" },
  { who: "You", text: "matched, same area", amount: "$35.90" },
];

const list = { hidden: {}, shown: { transition: { staggerChildren: 0.45 } } };
const item = {
  hidden: { opacity: 0, y: 10 },
  shown: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 28 } },
} as const;
const inView = { initial: "hidden", whileInView: "shown", viewport: { once: true, amount: 0.4 } } as const;

export function ComparisonSection() {
  return (
    <section id="compare" className="mt-28 scroll-mt-24 lg:mt-36">
      <h2 className="text-3xl font-semibold tracking-tight lg:text-5xl">Why not just use the group chat?</h2>
      <p className="mt-3 max-w-xl text-lg text-muted">
        Because it only works if someone you know wants the same store on the same day.
      </p>

      <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-14">
        <div>
          <h3 className="font-medium text-muted">The group chat</h3>
          <motion.ul {...inView} variants={list} className="mt-5 space-y-2.5">
            {CHAT.map((m) => (
              <motion.li data-reveal key={m.text} variants={item} className="flex items-end gap-2.5">
                <Avatar name={m.who} size={28} />
                <span className="rounded-2xl rounded-bl-md bg-raised px-4 py-2.5 text-white/90">{m.text}</span>
              </motion.li>
            ))}
          </motion.ul>
        </div>

        <div>
          <h3 className="font-medium text-lime">SplitCart</h3>
          <motion.ul {...inView} variants={list} className="mt-5">
            {CART.map((m) => (
              <motion.li
                data-reveal
                key={m.who}
                variants={item}
                className="flex items-center gap-3 border-b border-line/60 py-4 first:pt-0"
              >
                <Avatar name={m.who} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{m.who}</span> <span className="text-muted">{m.text}</span>
                </span>
                <span className="font-medium">{m.amount}</span>
              </motion.li>
            ))}
            <motion.li data-reveal variants={item} className="flex items-center gap-2.5 pt-5 text-lg font-medium text-lime">
              <Check size={20} strokeWidth={3} className="shrink-0" /> Free shipping, unlocked at $35
            </motion.li>
            <motion.li data-reveal variants={item} className="mt-2 flex items-center gap-2.5 text-muted">
              <MapPin size={18} className="mx-px shrink-0" /> Pickup at Berkshire DC lobby
            </motion.li>
          </motion.ul>
        </div>
      </div>

      <h3 className="mt-20 text-xl font-semibold">Everything else people try</h3>
      <dl className="mt-4">
        {ALTERNATIVES.map((a) => {
          const us = a.name === "SplitCart";
          return (
            <div
              key={a.name}
              className={clsx(
                "grid gap-x-6 gap-y-1 border-t border-line/60 py-4 sm:grid-cols-[1.1fr_1.1fr_2fr]",
                us && "text-lime",
              )}
            >
              <dt className="font-medium">{a.name}</dt>
              <dd className={us ? "" : "text-white/90"}>{a.cost}</dd>
              <dd className={us ? "text-lime/80" : "text-muted"}>{a.catch}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
