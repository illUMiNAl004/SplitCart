import { defaultPickupSpot, isPaymentConfirmed } from "./safety";
import { seedCarts } from "./seed";
import type { Area, Cart, CartMessage, FeedbackEntry, Member, SafetyReport, SupportTicket, User } from "./types";

// localStorage for now. Swap `repo` for a Supabase version with the same shape.
export interface Repo {
  loadUser(): User | null;
  saveUser(user: User | null): void;
  loadCarts(): Cart[];
  saveCarts(carts: Cart[]): void;
  loadBlocked(): string[];
  saveBlocked(ids: string[]): void;
  loadReports(): SafetyReport[];
  saveReports(reports: SafetyReport[]): void;
  loadFeedback(): FeedbackEntry[];
  saveFeedback(entries: FeedbackEntry[]): void;
  loadTickets(): SupportTicket[];
  saveTickets(tickets: SupportTicket[]): void;
}

const USER_KEY = "splitcart:user";
export const CARTS_KEY = "splitcart:carts:v4";
const BLOCKED_KEY = "splitcart:blocked:v1";
const REPORTS_KEY = "splitcart:reports:v1";
const FEEDBACK_KEY = "splitcart:feedback:v1";
const TICKETS_KEY = "splitcart:tickets:v1";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const localRepo: Repo = {
  loadUser() {
    return readJson<User | null>(USER_KEY, null);
  },
  saveUser(user) {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  },
  loadCarts() {
    const raw = localStorage.getItem(CARTS_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as Cart[];
      } catch {
        // fall through to re-seed
      }
    }
    const seeded = seedCarts();
    localStorage.setItem(CARTS_KEY, JSON.stringify(seeded));
    return seeded;
  },
  saveCarts(carts) {
    localStorage.setItem(CARTS_KEY, JSON.stringify(carts));
  },
  loadBlocked() {
    return readJson<string[]>(BLOCKED_KEY, []);
  },
  saveBlocked(ids) {
    localStorage.setItem(BLOCKED_KEY, JSON.stringify(ids));
  },
  loadReports() {
    return readJson<SafetyReport[]>(REPORTS_KEY, []);
  },
  saveReports(reports) {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
  },
  loadFeedback() {
    return readJson<FeedbackEntry[]>(FEEDBACK_KEY, []);
  },
  saveFeedback(entries) {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(entries));
  },
  loadTickets() {
    return readJson<SupportTicket[]>(TICKETS_KEY, []);
  },
  saveTickets(tickets) {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  },
};

export const repo: Repo = localRepo;

// Cart updates. Pure functions, so they work with any backend.

export type NewCartInput = {
  storeId: string;
  area: Area;
  pickupSpot?: string;
  deadline: string;
  minPeople?: number;
  itemsTotal: number;
  itemsNote?: string;
};

const uid = () => Math.random().toString(36).slice(2, 10);

const asMember = (user: User, itemsTotal: number, itemsNote?: string, isHost = false): Member => {
  const sharePhone = Boolean(user.sharePhoneByDefault && user.phone);
  return {
    userId: user.id,
    name: user.name,
    venmo: user.venmo,
    phone: user.phone,
    sharePhone,
    itemsTotal,
    itemsNote,
    paid: isHost,
    paymentState: isHost ? "confirmed" : "unpaid",
    joinedAt: new Date().toISOString(),
  };
};

export function createCart(user: User, input: NewCartInput): Cart {
  return {
    id: `c-${uid()}`,
    storeId: input.storeId,
    hostId: user.id,
    area: input.area,
    pickupSpot: input.pickupSpot?.trim() || defaultPickupSpot(input.area),
    deadline: input.deadline,
    minPeople: input.minPeople ?? 2,
    status: "open",
    members: [asMember(user, input.itemsTotal, input.itemsNote, true)],
    messages: [],
    createdAt: new Date().toISOString(),
  };
}

export const joinCart = (cart: Cart, user: User, itemsTotal: number, itemsNote?: string): Cart =>
  cart.members.some((m) => m.userId === user.id)
    ? updateMyItems(cart, user.id, itemsTotal, itemsNote)
    : { ...cart, members: [...cart.members, asMember(user, itemsTotal, itemsNote)] };

export const updateMyItems = (cart: Cart, userId: string, itemsTotal: number, itemsNote?: string): Cart => ({
  ...cart,
  members: cart.members.map((m) => (m.userId === userId ? { ...m, itemsTotal, itemsNote } : m)),
});

export const leaveCart = (cart: Cart, userId: string): Cart => ({
  ...cart,
  members: cart.members.filter((m) => m.userId !== userId),
});

export const placeOrder = (cart: Cart, finalTax: number, finalShipping: number, orderRef?: string): Cart => ({
  ...cart,
  status: "ordered",
  finalTax,
  finalShipping,
  orderRef: orderRef?.trim() || undefined,
});

export const markArrived = (cart: Cart): Cart => ({
  ...cart,
  status: cart.members.every((m) => isPaymentConfirmed(m)) ? "settled" : "arrived",
});

// Joiner declares payment was sent; host must still confirm before settlement.
export function markPaymentSent(cart: Cart, userId: string): Cart {
  return {
    ...cart,
    members: cart.members.map((m) =>
      m.userId === userId && m.userId !== cart.hostId ? { ...m, paid: false, paymentState: "sent" } : m,
    ),
  };
}

export function resetPaymentUnpaid(cart: Cart, userId: string): Cart {
  return {
    ...cart,
    members: cart.members.map((m) =>
      m.userId === userId && m.userId !== cart.hostId ? { ...m, paid: false, paymentState: "unpaid" } : m,
    ),
  };
}

export function confirmPayment(cart: Cart, userId: string, confirmed: boolean): Cart {
  const members = cart.members.map((m) =>
    m.userId === userId ? { ...m, paid: confirmed, paymentState: confirmed ? ("confirmed" as const) : ("unpaid" as const) } : m,
  );
  const allConfirmed = members.every((m) => isPaymentConfirmed(m));
  return {
    ...cart,
    members,
    status: allConfirmed && cart.status === "arrived" ? "settled" : cart.status,
  };
}

// Keep alias for compatibility if anything imports setPaid.
export const setPaid = confirmPayment;

export const setMemberPhone = (cart: Cart, userId: string, phone: string | undefined): Cart => ({
  ...cart,
  members: cart.members.map((m) =>
    m.userId === userId ? { ...m, phone, sharePhone: phone ? m.sharePhone : false } : m,
  ),
});

export const setMemberPhoneSharing = (
  cart: Cart,
  userId: string,
  sharePhone: boolean,
  phone?: string,
): Cart => ({
  ...cart,
  members: cart.members.map((m) => {
    if (m.userId !== userId) return m;
    const nextPhone = phone !== undefined ? phone || undefined : m.phone;
    return { ...m, phone: nextPhone, sharePhone: Boolean(sharePhone && nextPhone) };
  }),
});

export function addCartMessage(cart: Cart, user: Pick<User, "id" | "name">, text: string): Cart {
  const trimmed = text.trim();
  if (!trimmed) return cart;
  const msg: CartMessage = {
    id: `m-${uid()}`,
    userId: user.id,
    name: user.name,
    text: trimmed,
    createdAt: new Date().toISOString(),
  };
  return { ...cart, messages: [...(cart.messages ?? []), msg] };
}

export function makeReport(input: Omit<SafetyReport, "id" | "createdAt">): SafetyReport {
  return { ...input, id: `r-${uid()}`, createdAt: new Date().toISOString() };
}

export function makeFeedback(input: Omit<FeedbackEntry, "id" | "createdAt">): FeedbackEntry {
  return { ...input, id: `f-${uid()}`, createdAt: new Date().toISOString() };
}

export function makeSupportTicket(input: Omit<SupportTicket, "id" | "createdAt">): SupportTicket {
  return { ...input, id: `t-${uid()}`, createdAt: new Date().toISOString() };
}
