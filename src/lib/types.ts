export const AREAS = ["Southwest", "Central", "Northeast", "Orchard Hill", "Sylvan", "North", "Off-campus"] as const;
export type Area = (typeof AREAS)[number];

export type User = {
  id: string;
  name: string;
  email: string; // must be .edu
  venmo: string; // handle without @
  phone?: string; // never shared automatically unless opted in
  sharePhoneByDefault?: boolean; // defaults false; per-cart opt-in otherwise
  acceptedSafetyAt?: string;
  area: Area;
};

export type Store = {
  id: string;
  name: string;
  short: string; // badge text until we have store logos
  freeShippingAt: number; // order subtotal that unlocks free shipping
  shippingFee: number; // what one person pays alone under the threshold
  color: string; // badge background
};

export type CartStatus = "open" | "ordered" | "arrived" | "settled";

export type PaymentState = "unpaid" | "sent" | "confirmed";

export type Member = {
  userId: string;
  name: string;
  venmo: string;
  phone?: string;
  sharePhone?: boolean; // explicit per-cart consent; hidden when false or settled
  itemsTotal: number; // pre-tax subtotal of this person's items
  itemsNote?: string;
  paid: boolean; // true only when payment is confirmed by the host (host starts true)
  paymentState?: PaymentState;
  joinedAt: string;
};

export type CartMessage = {
  id: string;
  userId: string;
  name: string;
  text: string;
  createdAt: string;
};

export type Cart = {
  id: string;
  storeId: string;
  hostId: string;
  area: Area;
  pickupSpot?: string; // public campus handoff location
  deadline: string;
  minPeople: number;
  status: CartStatus;
  members: Member[]; // members[0] is the host
  messages?: CartMessage[]; // in-app coordination chat (no phone required)
  createdAt: string;
  // set by the host after checkout
  finalTax?: number;
  finalShipping?: number;
  orderRef?: string; // order # or receipt note for buyer verification
};

export type SafetyReport = {
  id: string;
  targetUserId: string;
  targetName: string;
  cartId: string;
  reason: string;
  details?: string;
  blocked: boolean;
  createdAt: string;
};

export type FeedbackEntry = {
  id: string;
  ratingEase: number;
  ratingSafety: number;
  contactPref: string;
  note?: string;
  page: string;
  createdAt: string;
};

export type SupportTicket = {
  id: string;
  cartId?: string;
  reason: string;
  details: string;
  createdAt: string;
};
