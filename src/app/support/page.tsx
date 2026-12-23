"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ChevronDown } from "lucide-react";
import clsx from "clsx";
import { useApp } from "@/components/useApp";
import { Button, Card, Chip, Label, Page, spring } from "@/components/ui";
import { supportFormUrl } from "@/lib/feedback";
import { makeSupportTicket } from "@/lib/repo";
import { CAMPUS_SAFETY } from "@/lib/safety";
import { CONTACT_EMAIL, SUPPORT_FAQS, SUPPORT_REASONS } from "@/lib/site";
import { storeById } from "@/lib/stores";

export default function SupportPage() {
  const { user, carts, addTicket } = useApp();
  const [openFaq, setOpenFaq] = useState<string>(SUPPORT_FAQS[0].id);
  const [cartId, setCartId] = useState<string>("");
  const [reason, setReason] = useState<string>(SUPPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const myCarts = user ? carts.filter((c) => c.members.some((m) => m.userId === user.id)) : [];

  const cart = myCarts.find((c) => c.id === cartId);
  const note = [`Support: ${reason}`, cart && `${storeById(cart.storeId).name} cart (${cart.id})`, details.trim()]
    .filter(Boolean)
    .join(" | ") // the form field is a single line
    .replace(/\s+/g, " ");
  const canSend = details.trim().length > 0;

  const onSend = () => {
    addTicket(makeSupportTicket({ cartId: cartId || undefined, reason, details: details.trim() }));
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

        <h1 className="mt-4 text-4xl font-semibold tracking-tight lg:text-5xl">Something go wrong?</h1>
        <p className="mt-3 max-w-xl text-lg text-muted">Most cart problems have a quick fix. If yours doesn&apos;t, write to us.</p>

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
          <Label>Write to us</Label>
          <Card className="lg:p-7">
            {submitted ? (
              <div className="space-y-4">
                <div className="text-xl font-semibold">Now press Submit on the form</div>
                <p className="text-muted">
                  It opened in a new tab with your message filled in. You can skip the other questions. Rather email?{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("SplitCart help")}&body=${encodeURIComponent(note)}`}
                    className="text-white underline underline-offset-4"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={supportFormUrl(note)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-14 items-center rounded-full bg-raised px-6 text-[17px] font-semibold transition-colors hover:bg-line"
                  >
                    Open it again
                  </a>
                  <Button
                    variant="ghost"
                    className="w-auto bg-transparent"
                    onClick={() => {
                      setDetails("");
                      setCartId("");
                      setSubmitted(false);
                    }}
                  >
                    Write another
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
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
                    aria-label="What happened?"
                    maxLength={1200}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    rows={3}
                    placeholder="What store, what happened, and how to reach you"
                    className="w-full resize-none rounded-2xl bg-raised px-4 py-3 text-sm outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-lime"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <a
                    href={canSend ? supportFormUrl(note) : undefined}
                    aria-disabled={!canSend}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={canSend ? onSend : undefined}
                    className={clsx(
                      "inline-flex h-14 w-full items-center justify-center rounded-full bg-lime px-8 text-[17px] font-semibold text-ink transition sm:w-auto",
                      canSend ? "hover:bg-[#d6f86d]" : "cursor-not-allowed opacity-40",
                    )}
                  >
                    Send to the team
                  </a>
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-sm text-muted hover:text-white">
                    or email {CONTACT_EMAIL}
                  </a>
                </div>
              </div>
            )}
          </Card>
        </section>

        <p className="mt-10 text-muted">
          In danger, or just feel unsafe? Call{" "}
          <a href={`tel:${CAMPUS_SAFETY.emergency}`} className="text-white underline underline-offset-4">
            {CAMPUS_SAFETY.emergency}
          </a>{" "}
          or UMass Police at{" "}
          <a
            href={`tel:${CAMPUS_SAFETY.umassPoliceNonEmergency.replace(/\D/g, "")}`}
            className="text-white underline underline-offset-4"
          >
            {CAMPUS_SAFETY.umassPoliceNonEmergency}
          </a>
          .{" "}
          <Link href="/safety" className="text-white underline underline-offset-4">
            How we keep carts safe
          </Link>
        </p>
      </motion.div>
    </Page>
  );
}
