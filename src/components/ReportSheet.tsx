"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { makeReport } from "@/lib/repo";
import { CAMPUS_SAFETY, REPORT_REASONS } from "@/lib/safety";
import { useApp } from "./useApp";
import { Button, Chip, Label, Sheet } from "./ui";

export function ReportSheet({
  open,
  onClose,
  cartId,
  targetUserId,
  targetName,
}: {
  open: boolean;
  onClose: () => void;
  cartId: string;
  targetUserId: string;
  targetName: string;
}) {
  const { addReport } = useApp();
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  const resetAndClose = () => {
    setSubmitted(false);
    setReason(REPORT_REASONS[0]);
    setDetails("");
    setAlsoBlock(true);
    onClose();
  };

  const submit = () => {
    addReport(
      makeReport({
        cartId,
        targetUserId,
        targetName,
        reason,
        details: details.trim() || undefined,
        blocked: alsoBlock,
      }),
    );
    setSubmitted(true);
  };

  return (
    <Sheet open={open} onClose={resetAndClose} title={`Report ${targetName}`}>
      {submitted ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl bg-raised px-4 py-3 text-sm text-white/90">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-lime" />
            <div>
              <div className="font-medium">Report recorded{alsoBlock ? ` · ${targetName} blocked` : ""}</div>
              <p className="mt-1 text-muted">
                {alsoBlock
                  ? `${targetName} won't appear in your future matches or open carts, and their phone number is hidden.`
                  : "We saved this report locally in demo mode."}
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            Demo build: reports stay in your browser until moderation backend is wired up. If you feel unsafe right now,
            call UMass Police at <span className="text-white/90">{CAMPUS_SAFETY.umassPoliceNonEmergency}</span> or{" "}
            <span className="text-white/90">{CAMPUS_SAFETY.emergency}</span>.
          </p>
          <Button onClick={resetAndClose}>Done</Button>
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <Label>What happened?</Label>
            <div className="flex flex-wrap gap-2">
              {REPORT_REASONS.map((r) => (
                <Chip key={r} active={r === reason} onClick={() => setReason(r)}>
                  {r}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <Label>Details (optional)</Label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              placeholder="Share what happened so we can review it."
              className="w-full resize-none rounded-2xl bg-raised px-4 py-3 text-sm outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-lime"
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line/80 bg-raised/50 p-3.5 text-sm">
            <input
              type="checkbox"
              checked={alsoBlock}
              onChange={(e) => setAlsoBlock(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#c9f24b]"
            />
            <span>
              <span className="font-medium text-white">Also block {targetName}</span>
              <span className="block text-xs text-muted">
                Hides their phone number and excludes them from your matches and browse feed.
              </span>
            </span>
          </label>

          <div className="flex gap-2">
            <Button variant="ghost" className="w-auto px-6" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button onClick={submit}>Submit report</Button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
