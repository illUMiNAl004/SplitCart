"use client";

import { useEffect } from "react";
import { MotionConfig, motion, useSpring, useTransform } from "motion/react";
import { money } from "@/lib/split";

// Respects the "reduce motion" setting everywhere.
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

// A dollar amount that rolls to its next value.
export function RollingMoney({ value, className }: { value: number; className?: string }) {
  const spring = useSpring(value, { stiffness: 140, damping: 26 });
  const text = useTransform(spring, (v) => money(Math.max(0, v)));
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <motion.span className={className}>{text}</motion.span>;
}
