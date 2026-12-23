"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LifeBuoy, LogOut, MessageSquarePlus, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { FEEDBACK_FORM_URL } from "@/lib/feedback";
import { isValidPhone } from "@/lib/phone";
import { setMemberPhone } from "@/lib/repo";
import { FeedbackSheet } from "./FeedbackTrigger";
import { PhoneField } from "./PhoneField";
import { useApp } from "./useApp";
import { Wordmark } from "./Logo";
import { Avatar, Button, Label, Sheet, ToggleSwitch, cn } from "./ui";

export function SiteHeader() {
  const { ready, user, carts, blockedUserIds, setUser, upsertCart, unblockUser, resetDemo } = useApp();
  const router = useRouter();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [shareDefault, setShareDefault] = useState(false);

  const openMenu = () => {
    setPhone(user?.phone ?? "");
    setShareDefault(Boolean(user?.sharePhoneByDefault));
    setMenu(true);
  };

  // Update phone on carts you're in without turning on sharing where you opted out.
  const savePhone = () => {
    if (!user) return;
    const next = phone ? phone : undefined;
    const nextDefault = Boolean(next && shareDefault);
    setUser({ ...user, phone: next, sharePhoneByDefault: nextDefault });
    if (next !== user.phone) {
      carts
        .filter((c) => c.members.some((m) => m.userId === user.id))
        .forEach((c) => upsertCart(setMemberPhone(c, user.id, next)));
    }
    setMenu(false);
  };
  const phoneChanged = phone !== (user?.phone ?? "") || shareDefault !== Boolean(user?.sharePhoneByDefault);
  const phoneOk = phone === "" || isValidPhone(phone);

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      className={cn(
        "rounded-full px-4 py-2 text-[15px] text-white/70 transition-colors hover:text-white",
        path === href && "bg-raised text-white",
      )}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line/40 bg-ink/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8 lg:h-[72px]">
        <Link href={user ? "/carts" : "/"} aria-label="SplitCart home">
          <Wordmark />
        </Link>

        {ready && user && (
          <div className="flex items-center gap-2">
            <nav className="mr-1 hidden items-center gap-1 lg:flex">
              {navLink("/carts", "Browse")}
              {navLink("/safety", "Safety")}
              {navLink("/support", "Support")}
              {FEEDBACK_FORM_URL ? (
                <a
                  href={FEEDBACK_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-lime/10 px-3.5 py-1.5 text-sm font-medium text-lime transition-colors hover:bg-lime/20"
                >
                  <MessageSquarePlus size={14} /> Feedback
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setFeedbackOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-lime/10 px-3.5 py-1.5 text-sm font-medium text-lime transition-colors hover:bg-lime/20"
                >
                  <MessageSquarePlus size={14} /> Feedback
                </button>
              )}
            </nav>
            <Button
              className="hidden h-10 w-auto px-4 text-[15px] lg:inline-flex"
              onClick={() => router.push("/match")}
            >
              <Sparkles size={16} /> Find a match
            </Button>
            <button onClick={openMenu} aria-label="Account" className="ml-1">
              <Avatar name={user.name} size={36} />
            </button>
          </div>
        )}

        {ready && !user && (
          <nav className="flex items-center gap-1">
            <Link
              href="/#compare"
              className="hidden rounded-full px-3.5 py-2 text-[15px] text-white/70 hover:text-white md:block"
            >
              Compare
            </Link>
            <Link
              href="/#pricing"
              className="hidden rounded-full px-3.5 py-2 text-[15px] text-white/70 hover:text-white md:block"
            >
              Pricing
            </Link>
            <Link
              href="/#about"
              className="hidden rounded-full px-3.5 py-2 text-[15px] text-white/70 hover:text-white md:block"
            >
              About
            </Link>
            <Link
              href="/safety"
              className={cn(
                "hidden rounded-full px-3.5 py-2 text-[15px] text-white/70 hover:text-white sm:block",
                path === "/safety" && "bg-raised text-white",
              )}
            >
              Safety
            </Link>
            <Link
              href="/support"
              className={cn(
                "hidden rounded-full px-3.5 py-2 text-[15px] text-white/70 hover:text-white sm:block",
                path === "/support" && "bg-raised text-white",
              )}
            >
              Support
            </Link>
            <Button
              className="ml-2 h-10 w-auto px-4 text-[15px]"
              onClick={() => {
                if (path === "/") document.getElementById("email")?.focus();
                else router.push("/#signup");
              }}
            >
              Get started
            </Button>
          </nav>
        )}
      </div>

      {user && (
        <Sheet open={menu} onClose={() => setMenu(false)} title={user.name}>
          <p className="-mt-3 mb-6 text-muted">
            {user.email} · @{user.venmo} · {user.area}
          </p>
          <Label>Phone (optional)</Label>
          <PhoneField value={phone} onChange={setPhone} />
          <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-raised/70 px-4 py-3">
            <div>
              <div className="text-sm font-medium text-white">Auto-share phone</div>
              <div className="text-xs text-muted">{phone && shareDefault ? "On for new carts" : "Off · per-cart opt-in"}</div>
            </div>
            <ToggleSwitch
              checked={Boolean(phone && shareDefault)}
              disabled={!phone}
              onChange={setShareDefault}
              label="Auto-share phone on new carts"
            />
          </div>
          {phoneChanged && (
            <Button className="mt-3 h-12 text-base" disabled={!phoneOk} onClick={savePhone}>
              {phone ? "Save phone settings" : "Remove number"}
            </Button>
          )}
          {blockedUserIds.length > 0 && (
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-raised px-4 py-3 text-sm">
              <span className="text-muted">
                {blockedUserIds.length} blocked {blockedUserIds.length === 1 ? "student" : "students"}
              </span>
              <button
                type="button"
                onClick={() => blockedUserIds.forEach((id) => unblockUser(id))}
                className="font-medium text-lime hover:underline"
              >
                Unblock all
              </button>
            </div>
          )}
          <div className="mt-6 space-y-2.5 border-t border-line pt-5">
            <Link
              href="/safety"
              onClick={() => setMenu(false)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-raised px-6 text-base font-semibold text-white transition-colors hover:bg-line"
            >
              <ShieldCheck size={18} className="text-lime" /> Safety &amp; privacy
            </Link>
            <Link
              href="/support"
              onClick={() => setMenu(false)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-raised px-6 text-base font-semibold text-white transition-colors hover:bg-line"
            >
              <LifeBuoy size={18} className="text-lime" /> Help &amp; support
            </Link>
            {FEEDBACK_FORM_URL ? (
              <a
                href={FEEDBACK_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenu(false)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-raised px-6 text-base font-semibold text-white transition-colors hover:bg-line"
              >
                <MessageSquarePlus size={18} /> Send feedback <ExternalLink size={14} className="opacity-70" />
              </a>
            ) : (
              <Button
                variant="ghost"
                className="h-12 text-base"
                onClick={() => {
                  setMenu(false);
                  setFeedbackOpen(true);
                }}
              >
                <MessageSquarePlus size={18} /> Send feedback
              </Button>
            )}
            <Button
              variant="ghost"
              className="h-12 text-base"
              onClick={() => {
                resetDemo();
                setMenu(false);
              }}
            >
              <RotateCcw size={18} /> Reset demo carts
            </Button>
            <Button
              variant="danger"
              className="h-12 text-base"
              onClick={() => {
                setMenu(false);
                setUser(null);
                router.replace("/");
              }}
            >
              <LogOut size={18} /> Sign out
            </Button>
          </div>
        </Sheet>
      )}
      <FeedbackSheet open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </header>
  );
}
