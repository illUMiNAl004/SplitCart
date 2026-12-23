"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, CheckCircle2, Clock, Lock, MapPin, Phone, ShieldCheck, Wallet } from "lucide-react";
import { FeedbackTrigger } from "@/components/FeedbackTrigger";
import { PrivacyMatrix } from "@/components/PrivacyMatrix";
import { useApp } from "@/components/useApp";
import { Card, Label, Page, spring } from "@/components/ui";
import { CAMPUS_SAFETY, PUBLIC_PICKUP_SPOTS } from "@/lib/safety";
import { AREAS } from "@/lib/types";

const STATS = [
  { icon: Lock, value: "Private", label: "Phone default" },
  { icon: Wallet, value: "Locked", label: "Venmo till checkout" },
  { icon: MapPin, value: "Public", label: "Campus lobbies only" },
];

const BUILT_NOW = [
  "Built-in cart chat",
  "Per-cart phone toggle",
  "Venmo locked till checkout",
  "Order # + 2-way confirm",
  "Public campus pickup spots",
  "Report, block & host remove",
];

const NEXT_SUPABASE = [
  "Real .edu email OTP auth",
  "Server-enforced RLS tables",
  "Moderation queue + rate limits",
  "Receipt upload / escrow option",
  "Relay SMS proxy",
];

export default function SafetyPage() {
  const { user } = useApp();
  return (
    <Page className="pb-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={spring}
        className="mx-auto max-w-4xl"
      >
        <Link
          href={user ? "/carts" : "/"}
          className="-ml-2 mt-4 inline-flex items-center gap-1.5 rounded-full p-2 text-muted hover:text-white lg:mt-8"
        >
          <ArrowLeft size={20} /> Back
        </Link>

        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-lime/10 px-3 py-1 text-xs font-medium text-lime">
          <ShieldCheck size={14} /> Trust &amp; Safety
        </div>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-5xl">Safe by default.</h1>
        <p className="mt-2 max-w-xl text-lg text-muted">No forced phone sharing. No blind Venmo payments.</p>

        {/* 3 bold status stats */}
        <section className="mt-8 grid gap-3 sm:grid-cols-3">
          {STATS.map((s) => {
            const Icon = s.icon;
            return (
              <Card key={s.label} className="flex items-center gap-4 lg:p-6">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime/10 text-lime">
                  <Icon size={20} />
                </div>
                <div>
                  <div className="text-2xl font-semibold tracking-tight text-white">{s.value}</div>
                  <div className="text-xs text-muted">{s.label}</div>
                </div>
              </Card>
            );
          })}
        </section>

        {/* Interactive visibility matrix */}
        <section className="mt-12">
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <Label>Who sees what</Label>
              <h2 className="text-2xl font-semibold tracking-tight">Try switching viewer &amp; stage</h2>
            </div>
          </div>
          <PrivacyMatrix />
        </section>

        {/* Demo vs Supabase tags */}
        <section className="mt-12 grid gap-4 md:grid-cols-2">
          <Card className="border-lime/30 lg:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-lime">
              <CheckCircle2 size={16} /> Live in this MVP
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {BUILT_NOW.map((item) => (
                <span key={item} className="rounded-full bg-lime/10 px-3 py-1.5 text-xs font-medium text-white">
                  {item}
                </span>
              ))}
            </div>
          </Card>

          <Card className="lg:p-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-muted">
              <Clock size={16} /> Next · Supabase backend
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {NEXT_SUPABASE.map((item) => (
                <span key={item} className="rounded-full border border-line bg-raised/60 px-3 py-1.5 text-xs text-muted">
                  {item}
                </span>
              ))}
            </div>
          </Card>
        </section>

        {/* Pickup spots chips */}
        <section className="mt-12">
          <Label>Public UMass pickup spots</Label>
          <Card className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AREAS.map((a) => (
              <div key={a}>
                <div className="text-sm font-semibold text-white">{a}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PUBLIC_PICKUP_SPOTS[a].map((spot) => (
                    <span key={spot} className="rounded-full bg-raised px-2.5 py-1 text-[11px] text-muted">
                      {spot}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </Card>
        </section>

        {/* Campus emergency tap-to-call */}
        <section className="mt-10">
          <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-raised text-lime">
                <Phone size={18} />
              </div>
              <div className="font-semibold text-white">Need help right now?</div>
            </div>
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <a
                href={`tel:${CAMPUS_SAFETY.umassPoliceNonEmergency.replace(/\D/g, "")}`}
                className="rounded-full bg-raised px-4 py-2 text-white transition-colors hover:bg-line"
              >
                UMass Police {CAMPUS_SAFETY.umassPoliceNonEmergency}
              </a>
              <a
                href={`tel:${CAMPUS_SAFETY.emergency}`}
                className="rounded-full bg-danger/15 px-4 py-2 text-danger transition-colors hover:bg-danger/25"
              >
                Emergency {CAMPUS_SAFETY.emergency}
              </a>
            </div>
          </Card>
        </section>

        <section className="mt-8">
          <FeedbackTrigger variant="banner" label="Spot a safety gap? Tell us" />
        </section>
      </motion.div>
    </Page>
  );
}
