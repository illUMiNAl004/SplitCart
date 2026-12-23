"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, ChevronDown, LifeBuoy, Mail, Phone, ShieldCheck } from "lucide-react";
import clsx from "clsx";
import { FeedbackTrigger } from "@/components/FeedbackTrigger";
import { useApp } from "@/components/useApp";
import { Button, Card, Chip, Label, Page, spring } from "@/components/ui";
import { makeSupportTicket } from "@/lib/repo";
import { CAMPUS_SAFETY } from "@/lib/safety";
import { CONTACT_EMAIL, SUPPORT_FAQS, SUPPORT_REASONS } from "@/lib/site";
import { storeById } from "@/lib/stores";

export default function SupportPage() {
  const { user, carts, tickets, addTicket } = useApp();
  const [openFaq, setOpenFaq] = useState<string>(SUPPORT_FAQS[0].id);
  const [cartId, setCartId] = useState<string>("");
  const [reason, setReason] = useState<string>(SUPPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const myCarts = user ? carts.filter((c) => c.members.some((m) => m.userId === user.id)) : [];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    addTicket(
      makeSupportTicket({
        cartId: cartId || undefined,
        reason,
        details: details.trim(),
      }),
    );
    setDetails("");
    setCartId("");
    setSubmitted(true);
  };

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
          <LifeBuoy size={14} /> Support
        </div>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-5xl">Something go wrong?</h1>
        <p className="mt-2 max-w-xl text-lg text-muted">
          Quick fixes for cart issues, privacy toggles, and how to reach the team.
        </p>

        {/* Fast help strip */}
        <section className="mt-8 grid gap-3 sm:grid-cols-3">
          <Link
            href="/safety"
            className="flex items-center gap-3 rounded-card border border-line/60 bg-surface p-5 transition-colors hover:border-lime/50"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-lime/10 text-lime">
              <ShieldCheck size={18} />
            </div>
            <div>
              <div className="font-semibold text-white">Safety center</div>
              <div className="text-xs text-muted">Privacy matrix &amp; rules</div>
            </div>
          </Link>

          <a
            href={`tel:${CAMPUS_SAFETY.umassPoliceNonEmergency.replace(/\D/g, "")}`}
            className="flex items-center gap-3 rounded-card border border-line/60 bg-surface p-5 transition-colors hover:border-muted"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-raised text-lime">
              <Phone size={18} />
            </div>
            <div>
              <div className="font-semibold text-white">UMass Police</div>
              <div className="text-xs text-muted">{CAMPUS_SAFETY.umassPoliceNonEmergency}</div>
            </div>
          </a>

          <a
            href={`tel:${CAMPUS_SAFETY.emergency}`}
            className="flex items-center gap-3 rounded-card border border-danger/30 bg-danger/5 p-5 transition-colors hover:border-danger/60"
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-danger/15 text-danger">
              <Phone size={18} />
            </div>
            <div>
              <div className="font-semibold text-danger">Emergency</div>
              <div className="text-xs text-muted">Call {CAMPUS_SAFETY.emergency}</div>
            </div>
          </a>
        </section>

        {/* Troubleshooting FAQ accordion */}
        <section className="mt-12">
          <Label>Quick fixes</Label>
          <Card flush className="divide-y divide-line/60">
            {SUPPORT_FAQS.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? "" : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-white transition-colors hover:bg-raised/40"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={clsx("shrink-0 text-muted transition-transform", isOpen && "rotate-180 text-lime")}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-sm leading-relaxed text-muted">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </Card>
        </section>

        {/* Support request form */}
        <section className="mt-12">
          <Label>Report a cart issue</Label>
          <Card className="lg:p-7">
            {submitted ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl bg-lime/10 px-4 py-3 text-sm text-lime">
                  <Check size={18} className="shrink-0" />
                  <span>Saved locally in this demo build ({tickets.length} submitted).</span>
                </div>
                <p className="text-xs text-muted">
                  Production ticketing connects to our team inbox once Supabase is live.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="ghost" className="w-auto px-6" onClick={() => setSubmitted(false)}>
                    Submit another
                  </Button>
                  {CONTACT_EMAIL && (
                    <a
                      href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`SplitCart Support: ${reason}`)}`}
                      className="inline-flex h-14 items-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-ink"
                    >
                      <Mail size={16} /> Email team
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-5">
                {myCarts.length > 0 && (
                  <div>
                    <Label>Which cart? (optional)</Label>
                    <select
                      value={cartId}
                      onChange={(e) => setCartId(e.target.value)}
                      className="h-12 w-full rounded-2xl bg-raised px-4 text-sm text-white outline-none focus:ring-2 focus:ring-lime"
                    >
                      <option value="">General / not tied to a cart</option>
                      {myCarts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {storeById(c.storeId).name} · {c.pickupSpot ?? c.area} ({c.status})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <Label>Issue type</Label>
                  <div className="flex flex-wrap gap-2">
                    {SUPPORT_REASONS.map((r) => (
                      <Chip key={r} active={r === reason} onClick={() => setReason(r)}>
                        {r}
                      </Chip>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>What happened?</Label>
                  <textarea
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    rows={3}
                    placeholder="Short note so we can help quickly..."
                    className="w-full resize-none rounded-2xl bg-raised px-4 py-3 text-sm outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-lime"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button type="submit" disabled={!details.trim()} className="sm:w-auto sm:px-8">
                    Send support note
                  </Button>
                  {CONTACT_EMAIL ? (
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-white"
                    >
                      <Mail size={14} className="text-lime" /> {CONTACT_EMAIL}
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                      <Mail size={13} /> Team email launching soon · saved locally in demo
                    </span>
                  )}
                </div>
              </form>
            )}
          </Card>
        </section>

        <section className="mt-8">
          <FeedbackTrigger variant="banner" label="General feedback? Use our Google Form" />
        </section>
      </motion.div>
    </Page>
  );
}
