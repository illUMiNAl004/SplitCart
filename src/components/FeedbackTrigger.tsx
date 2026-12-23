"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Check, ExternalLink, MessageSquarePlus } from "lucide-react";
import { CONTACT_PREFS, FEEDBACK_FORM_URL } from "@/lib/feedback";
import { makeFeedback } from "@/lib/repo";
import { useApp } from "./useApp";
import { Button, Chip, Label, Sheet, cn } from "./ui";

function RatingRow({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`Rate ${n} out of 5`}
          className={cn(
            "grid h-11 w-11 place-items-center rounded-2xl border text-sm font-semibold transition-colors",
            value === n ? "border-lime bg-lime text-ink" : "border-line bg-raised text-white/80 hover:border-muted",
          )}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

export function FeedbackSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addFeedback } = useApp();
  const path = usePathname();
  const [ease, setEase] = useState(0);
  const [safety, setSafety] = useState(0);
  const [contactPref, setContactPref] = useState<string>(CONTACT_PREFS[2]);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const resetAndClose = () => {
    setSent(false);
    setEase(0);
    setSafety(0);
    setNote("");
    onClose();
  };

  const submit = () => {
    if (!ease || !safety) return;
    addFeedback(
      makeFeedback({
        ratingEase: ease,
        ratingSafety: safety,
        contactPref,
        note: note.trim() || undefined,
        page: path,
      }),
    );
    setSent(true);
  };

  return (
    <Sheet open={open} onClose={resetAndClose} title="Early-user feedback">
      {sent ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl bg-lime/10 px-4 py-3 text-sm text-lime">
            <Check size={18} className="shrink-0" />
            <span>Thanks! Your feedback was saved locally for this demo.</span>
          </div>
          <p className="text-sm text-muted">
            To send responses to a live Google Form, set <code className="text-white/90">NEXT_PUBLIC_FEEDBACK_FORM_URL</code>{" "}
            in <code className="text-white/90">.env.local</code>.
          </p>
          <Button onClick={resetAndClose}>Done</Button>
        </div>
      ) : (
        <div className="space-y-5">
          <p className="-mt-2 text-sm text-muted">
            Takes 30 seconds. Helps us decide what to build next before campus launch.
          </p>

          <div>
            <Label>How easy was finding or joining a cart?</Label>
            <RatingRow value={ease} onChange={setEase} />
          </div>

          <div>
            <Label>How safe did phone &amp; Venmo feel?</Label>
            <RatingRow value={safety} onChange={setSafety} />
          </div>

          <div>
            <Label>Preferred way to coordinate handoff</Label>
            <div className="flex flex-wrap gap-2">
              {CONTACT_PREFS.map((p) => (
                <Chip key={p} active={p === contactPref} onClick={() => setContactPref(p)}>
                  {p}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <Label>Anything confusing or missing? (optional)</Label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="e.g. Wish I could see pickup time sooner..."
              className="w-full resize-none rounded-2xl bg-raised px-4 py-3 text-sm outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-lime"
            />
          </div>

          <Button disabled={!ease || !safety} onClick={submit}>
            Submit feedback
          </Button>
          <p className="text-center text-xs text-muted">
            Demo mode · stored locally until <code className="text-white/80">NEXT_PUBLIC_FEEDBACK_FORM_URL</code> is set
          </p>
        </div>
      )}
    </Sheet>
  );
}

export function FeedbackTrigger({
  variant = "link",
  label = "Share feedback",
  className,
}: {
  variant?: "link" | "button" | "banner";
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  const inner =
    variant === "banner" ? (
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-lime text-ink">
            <MessageSquarePlus size={18} />
          </div>
          <div className="text-left">
            <div className="text-sm font-semibold text-white">{label}</div>
            <div className="text-xs text-muted">{FEEDBACK_FORM_URL ? "Google Form · 1 min" : "4 quick taps · 30 sec"}</div>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lime/15 px-3.5 py-1.5 text-xs font-semibold text-lime">
          {FEEDBACK_FORM_URL ? (
            <>
              Open <ExternalLink size={12} />
            </>
          ) : (
            "Rate app"
          )}
        </span>
      </div>
    ) : (
      <>
        <MessageSquarePlus size={variant === "button" ? 18 : 15} />
        <span>{label}</span>
        {FEEDBACK_FORM_URL && <ExternalLink size={13} className="opacity-70" />}
      </>
    );

  const baseCls =
    variant === "banner"
      ? "flex w-full items-center rounded-card border border-lime/30 bg-gradient-to-r from-lime/10 to-surface p-4 transition-colors hover:border-lime/70"
      : variant === "button"
        ? "inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-raised px-6 text-[17px] font-semibold text-white transition-colors hover:bg-line"
        : "inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-white";

  if (FEEDBACK_FORM_URL) {
    return (
      <a
        href={FEEDBACK_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(baseCls, className)}
      >
        {inner}
      </a>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(baseCls, className)}>
        {inner}
      </button>
      <FeedbackSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
