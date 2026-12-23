"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, Phone } from "lucide-react";
import { FeedbackTrigger } from "@/components/FeedbackTrigger";
import { PrivacyMatrix } from "@/components/PrivacyMatrix";
import { useApp } from "@/components/useApp";
import { Card, Label, Page, spring } from "@/components/ui";
import { CAMPUS_SAFETY, PUBLIC_PICKUP_SPOTS } from "@/lib/safety";
import { AREAS } from "@/lib/types";

const NOT_YET = [
  "Checking that your .edu email is really yours",
  "Someone on our side reading reports",
  "Holding payments until pickup, so nobody has to trust a stranger's Venmo",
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

        <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-5xl">Staying safe with people you just met</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          Your number stays hidden unless you share it. A host&apos;s Venmo only shows up after they&apos;ve ordered.
          Pickup is always somewhere public.
        </p>

        {/* Interactive visibility matrix */}
        <section className="mt-12">
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <Label>Who sees what</Label>
              <h2 className="text-2xl font-semibold tracking-tight">Switch the viewer or the stage</h2>
            </div>
          </div>
          <PrivacyMatrix />
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-semibold tracking-tight">Before you pay someone</h2>
          <ul className="mt-4 text-white/90">
            {[
              "Wait for the order number. If a host asks for money before ordering, report them.",
              "Open Venmo from the cart so the name and amount are already right.",
              "Venmo Purchase Protection doesn't cover normal payments. It only applies when you mark one as a purchase, and the person receiving it pays a fee.",
            ].map((t) => (
              <li key={t} className="border-t border-line/60 py-4">
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold tracking-tight">What we haven&apos;t built yet</h2>
          <p className="mt-2 text-muted">
            This is a demo and everything stays in your browser. We want these working before anyone uses it for real:
          </p>
          <ul className="mt-4 text-white/90">
            {NOT_YET.map((t) => (
              <li key={t} className="border-t border-line/60 py-4">
                {t}
              </li>
            ))}
          </ul>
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
          <FeedbackTrigger variant="banner" label="See something unsafe? Tell us" />
        </section>
      </motion.div>
    </Page>
  );
}
