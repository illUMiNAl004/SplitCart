"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Flag,
  Lock,
  MapPin,
  MessageCircle,
  PartyPopper,
  Send,
  ShieldCheck,
  Unlock,
  UserMinus,
} from "lucide-react";
import clsx from "clsx";
import { FeedbackTrigger } from "@/components/FeedbackTrigger";
import { PhoneField } from "@/components/PhoneField";
import { ReportSheet } from "@/components/ReportSheet";
import { useApp } from "@/components/useApp";
import {
  ActionBar,
  Avatar,
  Button,
  Card,
  Countdown,
  Label,
  MoneyInput,
  Page,
  ProgressBar,
  Sheet,
  StoreBadge,
  ToggleSwitch,
  spring,
} from "@/components/ui";
import { useRequireUser } from "@/components/useRequireUser";
import { formatPhone, isValidPhone, smsHref } from "@/lib/phone";
import {
  addCartMessage,
  confirmPayment,
  joinCart,
  leaveCart,
  markArrived,
  markPaymentSent,
  placeOrder,
  resetPaymentUnpaid,
  setMemberPhoneSharing,
  updateMyItems,
} from "@/lib/repo";
import { canSeeHostVenmo, canSeeMemberPhone, getPaymentState, isPaymentConfirmed } from "@/lib/safety";
import { computeShares, isExpired, isUnlocked, money, pooledTotal, progress, toFreeShipping } from "@/lib/split";
import { storeById } from "@/lib/stores";
import type { CartStatus } from "@/lib/types";
import { venmoPayUrl } from "@/lib/venmo";

const STEPS: { key: CartStatus; label: string }[] = [
  { key: "open", label: "Open" },
  { key: "ordered", label: "Ordered" },
  { key: "arrived", label: "Arrived" },
  { key: "settled", label: "Settled" },
];

const QUICK_REPLIES = ["Works for me!", "On my way", "Order #?"] as const;

function Stepper({ status }: { status: CartStatus }) {
  const at = STEPS.findIndex((s) => s.key === status);
  return (
    <div className="flex items-center">
      {STEPS.map((s, i) => (
        <div key={s.key} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <motion.div
              animate={{ scale: i === at ? 1.15 : 1 }}
              className={clsx(
                "grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold",
                i <= at ? "bg-lime text-ink" : "bg-raised text-muted",
              )}
            >
              {i < at ? <Check size={13} strokeWidth={3.5} /> : i + 1}
            </motion.div>
            <span className={clsx("text-xs", i <= at ? "text-white" : "text-muted")}>{s.label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className="mx-1.5 mb-5 h-0.5 flex-1 overflow-hidden rounded bg-raised">
              <motion.div className="h-full bg-lime" initial={false} animate={{ width: i < at ? "100%" : "0%" }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const Row = ({ label, value, strong }: { label: string; value: string; strong?: boolean }) => (
  <div className={clsx("flex justify-between", strong ? "pt-3 text-lg font-semibold" : "text-muted")}>
    <span>{label}</span>
    <span className={strong ? "text-white" : ""}>{value}</span>
  </div>
);

function fmtMsgTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export default function CartDetail() {
  const { ready, user } = useRequireUser();
  const { carts, blockedUserIds, upsertCart, setUser } = useApp();
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [sheet, setSheet] = useState<null | "join" | "order">(null);
  const [reportTarget, setReportTarget] = useState<null | { userId: string; name: string }>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [tax, setTax] = useState("");
  const [shipping, setShipping] = useState("0");
  const [orderRef, setOrderRef] = useState("");
  const [myPhone, setMyPhone] = useState("");
  const [chatText, setChatText] = useState("");
  const [copied, setCopied] = useState(false);

  const cart = carts.find((c) => c.id === id);
  if (!ready || !user) return null;
  if (!cart)
    return (
      <main className="mx-auto max-w-md px-5 pt-20 text-center text-muted">
        This cart doesn&apos;t exist anymore.
        <Button variant="ghost" className="mt-6" onClick={() => router.replace("/carts")}>
          Back to carts
        </Button>
      </main>
    );

  const store = storeById(cart.storeId);
  const shares = computeShares(cart, store);
  const me = cart.members.find((m) => m.userId === user.id);
  const myShare = shares.find((s) => s.member.userId === user.id);
  const host = cart.members.find((m) => m.userId === cart.hostId)!;
  const isHost = user.id === cart.hostId;
  const left = toFreeShipping(cart, store);
  const expired = isExpired(cart);
  const unlocked = isUnlocked(cart, store);
  const needPeople = Math.max(0, cart.minPeople - cart.members.length);
  const pending = cart.members.filter((m) => !isPaymentConfirmed(m)).length;
  const awaitingConfirm = cart.members.filter((m) => getPaymentState(m) === "sent").length;
  const waiting = cart.status === "open" && !expired && cart.members.length < cart.minPeople;
  const others = cart.members.filter((m) => m.userId !== user.id);
  const visibleOtherPhones = others.flatMap((m) =>
    canSeeMemberPhone(user, m, cart, blockedUserIds) && m.phone ? [m.phone] : [],
  );
  const showHostVenmo = canSeeHostVenmo(user, cart);
  const blockedInCart = others.some((m) => blockedUserIds.includes(m.userId));
  const messages = (cart.messages ?? []).filter((msg) => !blockedUserIds.includes(msg.userId));
  const myPaymentState = me ? getPaymentState(me) : "unpaid";

  const savedPhone = me?.phone ?? user.phone;
  const isSharingPhone = Boolean(me?.sharePhone && me.phone);

  const togglePhoneShare = (next: boolean) => {
    if (!next) {
      upsertCart(setMemberPhoneSharing(cart, user.id, false));
      return;
    }
    const digits = savedPhone || myPhone;
    if (!isValidPhone(digits)) return;
    if (!user.phone) setUser({ ...user, phone: digits, sharePhoneByDefault: false });
    upsertCart(setMemberPhoneSharing(cart, user.id, true, digits));
    setMyPhone("");
  };

  const sendChat = (text = chatText) => {
    if (!text.trim()) return;
    upsertCart(addCartMessage(cart, user, text));
    setChatText("");
  };

  const copyNumbers = async () => {
    try {
      await navigator.clipboard.writeText(visibleOtherPhones.map(formatPhone).join(", "));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked, numbers are still on screen
    }
  };

  const typed = parseFloat(amount) || 0;
  const preview = me ? updateMyItems(cart, user.id, typed) : joinCart(cart, user, typed);
  const previewShare = computeShares(preview, store).find((s) => s.member.userId === user.id);

  const openJoin = () => {
    setAmount(me ? String(me.itemsTotal) : "");
    setNote(me?.itemsNote ?? "");
    setSheet("join");
  };

  const confirmJoin = () => {
    const value = Math.round(typed * 100) / 100;
    upsertCart(
      me
        ? updateMyItems(cart, user.id, value, note.trim() || undefined)
        : joinCart(cart, user, value, note.trim() || undefined),
    );
    setSheet(null);
  };

  const confirmOrder = () => {
    upsertCart(placeOrder(cart, parseFloat(tax) || 0, parseFloat(shipping) || 0, orderRef));
    setSheet(null);
  };

  let action: React.ReactNode = null;
  if (cart.status === "open") {
    if (isHost) {
      action = (
        <>
          <Button disabled={!unlocked} onClick={() => setSheet("order")}>
            {unlocked
              ? "Place the order"
              : left > 0
                ? `${money(left)} more to unlock`
                : `Needs ${needPeople} more ${needPeople === 1 ? "person" : "people"}`}
          </Button>
          <Button variant="ghost" className="mt-2 h-12 text-base" onClick={openJoin}>
            Edit my items
          </Button>
        </>
      );
    } else if (me) {
      action = (
        <div className="flex gap-2">
          <Button variant="ghost" onClick={openJoin}>
            Edit my items
          </Button>
          <Button variant="danger" className="w-auto" onClick={() => upsertCart(leaveCart(cart, user.id))}>
            Leave
          </Button>
        </div>
      );
    } else if (!expired) {
      action = <Button onClick={openJoin}>Join this cart</Button>;
    }
  } else if (me && !isHost && myPaymentState !== "confirmed" && myShare && showHostVenmo) {
    const owed = myShare.total - myShare.fee;
    const payUrl = venmoPayUrl(
      host.venmo,
      owed,
      `SplitCart · ${store.name}${cart.orderRef ? ` · ${cart.orderRef}` : ""}`,
    );

    action =
      myPaymentState === "sent" ? (
        <div className="space-y-2">
          <div className="rounded-2xl border border-[#f5a524]/40 bg-[#f5a524]/10 px-4 py-3 text-center text-sm font-medium text-[#f5a524]">
            Sent · waiting for {host.name}
          </div>
          <div className="flex gap-2">
            <a
              href={payUrl}
              target="_blank"
              rel="noreferrer"
              className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-raised px-4 text-sm font-semibold text-white transition-colors hover:bg-line"
            >
              Venmo <ExternalLink size={14} />
            </a>
            <Button
              variant="ghost"
              className="h-12 w-auto px-5 text-sm"
              onClick={() => upsertCart(resetPaymentUnpaid(cart, user.id))}
            >
              Undo
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-lime/25 bg-lime/10 px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-lime">
              <ShieldCheck size={14} />
              {cart.orderRef ? `Verified: ${cart.orderRef}` : "Check order # first"}
            </span>
            <span className="text-muted">Purchase Protection</span>
          </div>
          <motion.a
            whileTap={{ scale: 0.97 }}
            href={payUrl}
            target="_blank"
            rel="noreferrer"
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-lime px-6 text-[17px] font-semibold text-ink"
          >
            Pay {host.name} {money(owed)} <ExternalLink size={17} />
          </motion.a>
          <Button
            variant="ghost"
            className="mt-2 h-12 text-base"
            onClick={() => upsertCart(markPaymentSent(cart, user.id))}
          >
            I sent payment
          </Button>
        </>
      );
  } else if (isHost && cart.status === "ordered") {
    action = <Button onClick={() => upsertCart(markArrived(cart))}>Package arrived</Button>;
  }

  return (
    <Page>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={spring}>
        <button
          onClick={() => router.push("/carts")}
          className="-ml-2 mt-4 flex items-center gap-1.5 rounded-full p-2 text-muted hover:text-white lg:mt-8"
          aria-label="Back"
        >
          <ArrowLeft size={20} /> <span className="hidden lg:inline">All carts</span>
        </button>

        {blockedInCart && (
          <div className="mt-3 flex items-center gap-2.5 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-white">
            <Flag size={16} className="shrink-0 text-danger" />
            <span>Blocked member hidden.</span>
          </div>
        )}

        <div className="lg:mt-4 lg:grid lg:grid-cols-[1fr_400px] lg:items-start lg:gap-14">
          <div>
            <header className="mt-2 flex items-center gap-4">
              <StoreBadge store={store} size={56} />
              <div className="min-w-0 flex-1">
                <h1 className="text-3xl font-semibold tracking-tight lg:text-5xl">{store.name}</h1>
                <div className="text-muted">Hosted by {isHost ? "you" : host.name}</div>
              </div>
              {cart.status === "open" && <Countdown deadline={cart.deadline} />}
            </header>

            {/* Scannable privacy status strip */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-raised px-3 py-1 text-xs font-medium text-white">
                <MapPin size={12} className="text-lime" /> {cart.pickupSpot ?? cart.area}
              </span>
              <span
                className={clsx(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
                  isSharingPhone && cart.status !== "settled" ? "bg-lime/15 text-lime" : "bg-raised text-muted",
                )}
              >
                {isSharingPhone && cart.status !== "settled" ? <Unlock size={11} /> : <Lock size={11} />}
                {cart.status === "settled"
                  ? "Contacts hidden"
                  : isSharingPhone
                    ? "Phone shared"
                    : "Phone private"}
              </span>
              <span
                className={clsx(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
                  showHostVenmo ? "bg-lime/15 text-lime" : "bg-raised text-muted",
                )}
              >
                {showHostVenmo ? <ShieldCheck size={12} /> : <Lock size={11} />}
                {showHostVenmo
                  ? "Venmo unlocked"
                  : cart.status === "settled"
                    ? "Venmo hidden"
                    : "Venmo locked"}
              </span>
            </div>

            <Card className="mt-6">
              <div className="flex items-end justify-between">
                <div>
                  <motion.div
                    key={pooledTotal(cart)}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    className="text-5xl font-semibold tracking-tight"
                  >
                    {money(pooledTotal(cart))}
                  </motion.div>
                  <div className="mt-1 text-muted">of {money(store.freeShippingAt)} for free shipping</div>
                </div>
                <div className="text-right text-sm text-muted">
                  <span className="text-lg font-semibold text-white">{cart.members.length}</span> / {cart.minPeople}+
                  people
                </div>
              </div>
              <div className="mt-5">
                <ProgressBar value={progress(cart, store)} tall />
              </div>
              <div className="mt-3 text-sm">
                {left === 0 ? (
                  <span className="font-medium text-lime">
                    Free shipping unlocked. Everyone saves {money(store.shippingFee)}.
                  </span>
                ) : expired ? (
                  <span className="text-muted">Closed before reaching the minimum.</span>
                ) : (
                  <span className="text-muted">
                    <span className="font-semibold text-white">{money(left)}</span> to go
                  </span>
                )}
              </div>
              {waiting && (
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-lime/10 px-4 py-3 text-sm text-lime">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-lime" />
                  </span>
                  Waiting for a {store.name} match…
                </div>
              )}
            </Card>

            <div className="mt-6 px-1">
              <Stepper status={cart.status} />
            </div>

            <section className="mt-8">
              <Label>In this cart</Label>
              <Card flush className="divide-y divide-line/60">
                <AnimatePresence initial={false}>
                  {shares.map((s) => {
                    const pState = getPaymentState(s.member);
                    const isBlocked = blockedUserIds.includes(s.member.userId);
                    return (
                      <motion.div
                        key={s.member.userId}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-3 px-5 py-4"
                      >
                        <Avatar name={isBlocked ? "?" : s.member.name} size={36} />
                        <div className="min-w-0 flex-1">
                          <div className="font-medium">
                            {s.member.userId === user.id ? "You" : isBlocked ? "Blocked student" : s.member.name}
                            {s.isHost && (
                              <span className="ml-2 rounded-full bg-lime/15 px-2 py-0.5 text-xs text-lime">Host</span>
                            )}
                          </div>
                          {s.member.itemsNote && !isBlocked && (
                            <div className="truncate text-sm text-muted">{s.member.itemsNote}</div>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="font-semibold">{money(cart.status === "open" ? s.items : s.total)}</div>
                          {cart.status === "open" && isHost && !s.isHost && (
                            <button
                              type="button"
                              onClick={() => upsertCart(leaveCart(cart, s.member.userId))}
                              className="inline-flex items-center gap-1 rounded-full bg-raised px-2.5 py-0.5 text-[11px] text-muted transition-colors hover:text-danger"
                            >
                              <UserMinus size={10} /> Remove
                            </button>
                          )}
                          {cart.status !== "open" && !s.isHost && (
                            <button
                              disabled={!isHost}
                              onClick={() =>
                                upsertCart(confirmPayment(cart, s.member.userId, pState !== "confirmed"))
                              }
                              className={clsx(
                                "rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-opacity",
                                pState === "confirmed" && "bg-lime/15 text-lime",
                                pState === "sent" && "bg-[#f5a524]/15 text-[#f5a524]",
                                pState === "unpaid" && "bg-raised text-muted",
                                isHost && "hover:opacity-80",
                              )}
                            >
                              {pState === "confirmed"
                                ? "Confirmed"
                                : pState === "sent"
                                  ? isHost
                                    ? "Confirm?"
                                    : "Sent"
                                  : isHost
                                    ? "Mark paid"
                                    : "Unpaid"}
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </Card>
              {isHost && cart.status !== "open" && cart.status !== "settled" && (
                <p className="mt-2 px-1 text-xs text-muted">
                  {pending === 0
                    ? "All payments confirmed."
                    : awaitingConfirm > 0
                      ? `${awaitingConfirm} marked sent — tap "Confirm?"`
                      : `${pending} unpaid.`}
                </p>
              )}
            </section>
          </div>

          <aside className="lg:sticky lg:top-28">
            {!me && cart.status === "open" && !expired && (
              <section className="mt-8 lg:mt-0">
                <Label>Join this cart</Label>
                <Card className="space-y-4 lg:p-6">
                  <div className="text-2xl font-semibold tracking-tight">
                    Skip <span className="text-lime">{money(store.shippingFee)}</span> shipping
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between rounded-2xl bg-raised/70 px-3.5 py-2.5">
                      <span className="text-muted">Host Venmo</span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-muted">
                        <Lock size={12} /> @••••••
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-raised/70 px-3.5 py-2.5">
                      <span className="text-muted">Your phone</span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-lime">
                        <ShieldCheck size={13} /> Private
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-raised/70 px-3.5 py-2.5">
                      <span className="text-muted">Pickup</span>
                      <span className="font-medium text-white">{cart.pickupSpot ?? cart.area}</span>
                    </div>
                  </div>
                </Card>
              </section>
            )}

            {myShare && (
              <section className="mt-8 lg:mt-0">
                <Label>Your share</Label>
                <Card className="space-y-1.5">
                  <Row label="Items" value={money(myShare.items)} />
                  <Row label="Shipping" value={myShare.shipping === 0 ? "Free" : money(myShare.shipping)} />
                  <Row label="Tax" value={cart.finalTax === undefined ? "After checkout" : money(myShare.tax)} />
                  <Row
                    label={isHost ? "Your part" : `You pay ${host.name}`}
                    value={money(myShare.total - myShare.fee)}
                    strong
                  />
                  {!isHost && (
                    <div className="mt-2 flex items-center justify-between border-t border-line pt-3 text-xs">
                      <span className="text-muted">Venmo</span>
                      {showHostVenmo ? (
                        <span className="font-semibold text-lime">@{host.venmo}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-muted">
                          <Lock size={11} /> {cart.status === "settled" ? "Hidden" : "@•••••• (locked)"}
                        </span>
                      )}
                    </div>
                  )}
                  {cart.orderRef && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted">Order #</span>
                      <span className="font-medium text-white">{cart.orderRef}</span>
                    </div>
                  )}
                  {myShare.saved > 0 && (
                    <div className="pt-2 text-sm font-medium text-lime">Save {money(myShare.saved)} vs alone</div>
                  )}
                </Card>
              </section>
            )}

            {me && (
              <section className="mt-6">
                <Label>Cart chat</Label>
                <Card className="space-y-3">
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {messages.length === 0 ? (
                      <p className="text-xs text-muted">Meet at {cart.pickupSpot ?? cart.area}. No phone needed.</p>
                    ) : (
                      messages.map((msg) => {
                        const mine = msg.userId === user.id;
                        return (
                          <div
                            key={msg.id}
                            className={clsx(
                              "rounded-2xl px-3.5 py-2 text-sm",
                              mine ? "ml-6 bg-lime/15 text-white" : "mr-6 bg-raised text-white/90",
                            )}
                          >
                            <div className="mb-0.5 flex items-center justify-between gap-2 text-[11px] text-muted">
                              <span className="font-medium text-white/80">{mine ? "You" : msg.name}</span>
                              <span>{fmtMsgTime(msg.createdAt)}</span>
                            </div>
                            <p className="break-words">{msg.text}</p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {cart.status !== "settled" && (
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_REPLIES.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => sendChat(q)}
                          className="rounded-full border border-line bg-raised/60 px-2.5 py-1 text-[11px] text-white/80 transition-colors hover:border-lime hover:text-lime"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendChat();
                    }}
                    className="flex gap-2 border-t border-line pt-3"
                  >
                    <input
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="Message…"
                      className="h-10 min-w-0 flex-1 rounded-full bg-raised px-4 text-sm outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-lime"
                    />
                    <button
                      type="submit"
                      disabled={!chatText.trim()}
                      aria-label="Send message"
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lime text-ink transition-opacity disabled:opacity-40"
                    >
                      <Send size={15} />
                    </button>
                  </form>
                </Card>
              </section>
            )}

            {me && (
              <section className="mt-6">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-xs font-medium uppercase tracking-[0.12em] text-muted">Contacts</div>
                  <div className="flex items-center gap-3 text-xs font-medium">
                    <Link href="/safety" className="text-lime hover:underline">
                      Safety
                    </Link>
                    <Link href="/support" className="text-muted hover:text-white">
                      Need help?
                    </Link>
                  </div>
                </div>
                <Card className="space-y-4">
                  {cart.status === "settled" ? (
                    <div className="flex items-center gap-2.5 rounded-2xl bg-raised/70 px-3.5 py-3 text-xs text-muted">
                      <Lock size={14} className="shrink-0 text-lime" />
                      Numbers &amp; Venmo auto-hidden.
                    </div>
                  ) : (
                    <>
                      {others.length > 0 && (
                        <div className="space-y-3">
                          {others.map((m) => {
                            const isBlocked = blockedUserIds.includes(m.userId);
                            const showPhone = canSeeMemberPhone(user, m, cart, blockedUserIds) && m.phone;
                            return (
                              <div key={m.userId} className="flex items-center gap-3">
                                <Avatar name={isBlocked ? "?" : m.name} size={34} />
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-medium">
                                    {isBlocked ? "Blocked" : m.name}
                                    {m.userId === cart.hostId && (
                                      <span className="ml-1.5 rounded-full bg-lime/15 px-2 py-0.5 text-[10px] text-lime">
                                        Host
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-muted">
                                    {isBlocked ? (
                                      "Hidden"
                                    ) : showPhone ? (
                                      formatPhone(m.phone!)
                                    ) : (
                                      <span className="inline-flex items-center gap-1">
                                        <Lock size={10} /> Private
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {showPhone && m.phone && (
                                    <a
                                      href={smsHref(
                                        m.phone,
                                        `Hey ${m.name}, it's ${user.name} from our SplitCart ${store.name} cart!`,
                                      )}
                                      className="flex items-center gap-1 rounded-full bg-raised px-3 py-1.5 text-xs font-medium transition-colors hover:bg-line"
                                    >
                                      <MessageCircle size={13} /> Text
                                    </a>
                                  )}
                                  {!isBlocked && (
                                    <button
                                      type="button"
                                      onClick={() => setReportTarget({ userId: m.userId, name: m.name })}
                                      aria-label={`Report or block ${m.name}`}
                                      title={`Report or block ${m.name}`}
                                      className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-danger"
                                    >
                                      <Flag size={13} />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {visibleOtherPhones.length > 1 && (
                        <button onClick={copyNumbers} className="text-xs font-medium text-lime hover:underline">
                          {copied ? "Copied" : "Copy shared numbers"}
                        </button>
                      )}

                      {/* Live masked/unmasked toggle */}
                      <div className="rounded-2xl border border-line/70 bg-raised/60 p-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-[11px] uppercase tracking-[0.12em] text-muted">Your number</div>
                            <div
                              className={clsx(
                                "mt-0.5 truncate text-sm font-semibold",
                                isSharingPhone ? "text-lime" : "text-muted",
                              )}
                            >
                              {isSharingPhone && me?.phone
                                ? formatPhone(me.phone)
                                : savedPhone
                                  ? "(•••) •••-••••"
                                  : "Not added"}
                            </div>
                          </div>
                          {savedPhone && (
                            <ToggleSwitch
                              checked={isSharingPhone}
                              onChange={togglePhoneShare}
                              label="Share my phone in this cart"
                            />
                          )}
                        </div>
                        {!savedPhone && (
                          <div className="mt-3">
                            <PhoneField value={myPhone} onChange={setMyPhone} className="h-11" />
                            <Button
                              className="mt-2 h-10 text-xs"
                              disabled={!isValidPhone(myPhone)}
                              onClick={() => togglePhoneShare(true)}
                            >
                              Share in this cart only
                            </Button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </Card>
              </section>
            )}

            {cart.status === "settled" && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={spring}
                className="mt-8 space-y-5"
              >
                <div className="flex flex-col items-center gap-2 text-center">
                  <PartyPopper className="text-lime" size={32} />
                  <div className="text-xl font-semibold">All settled</div>
                  <div className="text-muted">Saved {money(store.shippingFee * cart.members.length)} together.</div>
                </div>
                <FeedbackTrigger variant="banner" label="How was this split?" />
              </motion.div>
            )}

            {action && <ActionBar>{action}</ActionBar>}
          </aside>
        </div>

        <Sheet
          open={sheet === "join"}
          onClose={() => setSheet(null)}
          title={me ? "Edit your items" : `Join ${store.name}`}
        >
          <Label>Your items total</Label>
          <MoneyInput value={amount} onChange={setAmount} autoFocus />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What are you getting? (or link)"
            className="mt-2 h-12 w-full rounded-2xl bg-raised px-5 outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-lime"
          />
          <div className="mt-4">
            <ProgressBar value={progress(preview, store)} />
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-muted">
                {money(pooledTotal(preview))} / {money(store.freeShippingAt)}
              </span>
              {previewShare && previewShare.saved > 0 && typed > 0 && (
                <span className="font-medium text-lime">Save {money(previewShare.saved)}</span>
              )}
            </div>
          </div>
          <Button className="mt-6" disabled={typed <= 0} onClick={confirmJoin}>
            {me ? "Save" : `Join for ${money(typed)} + tax`}
          </Button>
          {!isHost && (
            <div className="mt-3 flex items-center justify-center gap-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1">
                <Lock size={11} className="text-lime" /> Phone private
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={11} className="text-lime" /> Venmo after checkout
              </span>
            </div>
          )}
        </Sheet>

        <Sheet open={sheet === "order"} onClose={() => setSheet(null)} title="Place the order">
          <div className="mb-5 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-2xl bg-raised/70 px-2 py-2.5 text-white/90">1. Checkout</div>
            <div className="rounded-2xl bg-raised/70 px-2 py-2.5 text-white/90">2. Add order #</div>
            <div className="rounded-2xl bg-lime/10 px-2 py-2.5 text-lime">3. Venmo unlocks</div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Tax</Label>
              <MoneyInput value={tax} onChange={setTax} autoFocus />
            </div>
            <div>
              <Label>Shipping</Label>
              <MoneyInput value={shipping} onChange={setShipping} />
            </div>
          </div>
          <div className="mt-4">
            <Label>Order # (recommended)</Label>
            <input
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              placeholder="Target #9042 · Thu"
              className="h-12 w-full rounded-2xl bg-raised px-5 text-sm outline-none placeholder:text-muted/60 focus:ring-2 focus:ring-lime"
            />
          </div>
          <Button className="mt-6" onClick={confirmOrder}>
            I placed the order
          </Button>
        </Sheet>

        {reportTarget && (
          <ReportSheet
            open={true}
            onClose={() => setReportTarget(null)}
            cartId={cart.id}
            targetUserId={reportTarget.userId}
            targetName={reportTarget.name}
          />
        )}
      </motion.div>
    </Page>
  );
}
