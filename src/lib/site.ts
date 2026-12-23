export const SITE_TAGLINE = "Save together, deliver together.";

// Optional public contact & social env vars. When unset, UI shows clean "Soon" states
// with no dead links or exposed personal addresses.
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "";

export const SOCIALS = [
  { key: "instagram", label: "Instagram", url: process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() || "" },
  { key: "tiktok", label: "TikTok", url: process.env.NEXT_PUBLIC_TIKTOK_URL?.trim() || "" },
  { key: "linkedin", label: "LinkedIn", url: process.env.NEXT_PUBLIC_LINKEDIN_URL?.trim() || "" },
] as const;

// From Business Plan p. 9 (first name + last initial for privacy; no equity shown publicly).
export const TEAM = [
  { name: "Naysa A.", role: "Growth", note: "Campus launch & outreach" },
  { name: "Tuan N.", role: "Engineering", note: "Builds the web app" },
  { name: "Niharika E.", role: "Strategy", note: "Market & business model" },
  { name: "Tanishq S.", role: "Product", note: "UX & matching flow" },
] as const;

export const ADVISORS = "UMass CS 420 staff & Isenberg Entrepreneurship mentors";

// Exact comparison matrix from Business Plan p. 5.
export type MatrixMark = { kind: "yes" | "partial" | "no"; label: string };

export const COMPETITORS = [
  { key: "splitcart", name: "SplitCart" },
  { key: "delivery", name: "DoorDash / Uber Eats" },
  { key: "groupchat", name: "Group Chats" },
  { key: "social", name: "Social Posts" },
  { key: "dining", name: "Dining Cards" },
] as const;

export const COMPARISON_ROWS: {
  feature: string;
  values: Record<(typeof COMPETITORS)[number]["key"], MatrixMark>;
}[] = [
  {
    feature: "Automated peer matching",
    values: {
      splitcart: { kind: "yes", label: "Yes" },
      delivery: { kind: "no", label: "No" },
      groupchat: { kind: "no", label: "No" },
      social: { kind: "partial", label: "Manual" },
      dining: { kind: "no", label: "No" },
    },
  },
  {
    feature: "Upfront fee splitting",
    values: {
      splitcart: { kind: "yes", label: "Yes" },
      delivery: { kind: "partial", label: "Group orders" },
      groupchat: { kind: "no", label: "Venmo math" },
      social: { kind: "no", label: "No" },
      dining: { kind: "no", label: "No" },
    },
  },
  {
    feature: "Campus zone drops",
    values: {
      splitcart: { kind: "yes", label: "Yes" },
      delivery: { kind: "no", label: "No" },
      groupchat: { kind: "no", label: "No" },
      social: { kind: "no", label: "No" },
      dining: { kind: "yes", label: "Yes" },
    },
  },
  {
    feature: ".edu community safety",
    values: {
      splitcart: { kind: "yes", label: "Yes" },
      delivery: { kind: "partial", label: "Maybe" },
      groupchat: { kind: "no", label: "No" },
      social: { kind: "no", label: "No" },
      dining: { kind: "yes", label: "Yes" },
    },
  },
];

// Business model from Business Plan pp. 6, 10–11.
export const PRICING_TIERS = [
  {
    id: "order-fee",
    badge: "Free in pilot",
    name: "Pay-per-order",
    price: "$0.99",
    unit: "/ order",
    highlight: false,
    points: ["$0 platform fee during UMass pilot", "Still saves $5.00 (83%) on $5.99 shipping", "Per non-subscriber order"],
  },
  {
    id: "plus",
    badge: "Planned",
    name: "SplitCart Plus",
    price: "$4",
    unit: "/ month",
    highlight: true,
    points: ["$0 order fees on every split", "Priority matching in busy windows", "Best for 5+ orders / month"],
  },
  {
    id: "partners",
    badge: "Proposed",
    name: "Store tie-ups",
    price: "$1.20",
    unit: "/ user / mo est.",
    highlight: false,
    points: ["Proposed retailer commissions", "Direct per-student checkout & refunds", "Subject to signed agreements"],
  },
] as const;

export const EXTRA_STREAMS = [
  "Brand-sponsored pools",
  "University Green Contracts",
  "Optional sustainability round-ups",
] as const;

export const SUPPORT_REASONS = [
  "Unpaid / Venmo issue",
  "Cancelled or wrong total",
  "No-show / missing package",
  "Privacy or account",
  "Other",
] as const;

export const SUPPORT_FAQS = [
  {
    id: "unpaid",
    q: "Someone didn't pay or sent the wrong amount",
    a: "Keep the order marked Unpaid / Sent until the exact Venmo amount lands. Use cart chat first, or flag & block the member from the cart page. During the pilot, Venmo Purchase Protection covers eligible disputes.",
  },
  {
    id: "wrong-total",
    q: "Order cancelled, out of stock, or wrong receipt",
    a: "While a cart is open, anyone can edit items or leave and shares recalculate automatically. After checkout, message the group with the receipt update. Under proposed retailer partnerships, stores handle refunds directly.",
  },
  {
    id: "no-show",
    q: "No-show or package hasn't arrived",
    a: "Check cart chat for a new pickup time at the public lobby spot. If a host or joiner stops responding, submit a report below. If you ever feel unsafe, leave the area and call UMass Police.",
  },
  {
    id: "privacy",
    q: "I want to hide my phone number or leave a cart",
    a: "Flip the phone toggle off anytime inside the cart — or turn off Auto-share in your account menu. Numbers and Venmo handles auto-hide once a cart is settled.",
  },
] as const;
