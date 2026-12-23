import type { Area, Cart, Member, User } from "./types";

// Curated public, well-lit campus pickup spots per UMass area.
export const PUBLIC_PICKUP_SPOTS: Record<Area, string[]> = {
  Southwest: ["Berkshire DC Lobby", "Hampshire DC Lobby", "Southwest Service Desk"],
  Central: ["Franklin DC Lobby", "Central Service Desk", "Baker Front Entrance"],
  Northeast: ["Worcester Commons", "Northeast Service Desk"],
  "Orchard Hill": ["Orchard Hill Service Desk", "Fieldstone Lobby"],
  Sylvan: ["Sylvan Service Desk", "Cashin Lobby"],
  North: ["North Apartments Lobby", "Blue Wall"],
  "Off-campus": ["Campus Center Lobby", "Student Union", "Du Bois Library Lobby"],
};

export const defaultPickupSpot = (area: Area) => PUBLIC_PICKUP_SPOTS[area][0];

export const REPORT_REASONS = [
  "Asked to pay before checkout",
  "No-show or unconfirmed order",
  "Uncomfortable messages",
  "Suspicious account / scam",
  "Other",
] as const;

export const SAFETY_TIPS = [
  {
    title: "Meet in public campus spots",
    detail: "Use dining commons lobbies, service desks, or the Campus Center — never private dorm rooms.",
  },
  {
    title: "Phone sharing is optional",
    detail: "Coordinate pickup in the built-in cart chat first. Only share your number per cart if you want to.",
  },
  {
    title: "Verify before you Venmo",
    detail: "Wait until checkout is confirmed, double-check the handle and order ref, and consider Venmo Purchase Protection.",
  },
] as const;

export const CAMPUS_SAFETY = {
  emergency: "911",
  umassPoliceNonEmergency: "(413) 545-2121",
};

export const getPaymentState = (m: Pick<Member, "paid" | "paymentState">): "unpaid" | "sent" | "confirmed" =>
  m.paymentState ?? (m.paid ? "confirmed" : "unpaid");

export const isPaymentConfirmed = (m: Pick<Member, "paid" | "paymentState">) => getPaymentState(m) === "confirmed";

/**
 * Single source of truth for phone number visibility:
 * - viewer must be an active member of the cart
 * - cart must not be settled (data minimization once handoff completes)
 * - member must have explicitly opted in to share their phone in this cart
 */
export function canSeeMemberPhone(
  viewer: Pick<User, "id"> | null,
  member: Member,
  cart: Pick<Cart, "status" | "members">,
  blockedUserIds: string[] = [],
) {
  if (!viewer) return false;
  if (cart.status === "settled") return false;
  if (blockedUserIds.includes(member.userId)) return false;
  const viewerInCart = cart.members.some((m) => m.userId === viewer.id);
  if (!viewerInCart) return false;
  return Boolean(member.sharePhone && member.phone);
}

/**
 * Host's Venmo handle is only shown to active cart members once the host
 * has actually placed the order (ordered / arrived), never to browsers on
 * open carts and never after settlement.
 */
export function canSeeHostVenmo(viewer: Pick<User, "id"> | null, cart: Pick<Cart, "status" | "members">) {
  if (!viewer) return false;
  if (cart.status === "open" || cart.status === "settled") return false;
  return cart.members.some((m) => m.userId === viewer.id);
}
