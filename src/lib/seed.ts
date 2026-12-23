import type { Cart, CartMessage, Member } from "./types";

const inHours = (h: number) => new Date(Date.now() + h * 3_600_000).toISOString();
const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

// 555-01xx numbers are reserved for fiction
const PHONES: Record<string, string> = {
  "u-rose": "4135550101",
  "u-maya": "4135550102",
  "u-alex": "4135550103",
  "u-jordan": "4135550104",
  "u-sam": "4135550106",
  "u-nina": "4135550107",
  "u-dev": "4135550108",
};

const m = (
  userId: string,
  name: string,
  venmo: string,
  itemsTotal: number,
  itemsNote?: string,
  sharePhone = false,
): Member => ({
  userId,
  name,
  venmo,
  phone: PHONES[userId],
  sharePhone: Boolean(sharePhone && PHONES[userId]),
  itemsTotal,
  itemsNote,
  paid: false,
  paymentState: "unpaid",
  joinedAt: ago(1),
});

const msg = (id: string, userId: string, name: string, text: string, hoursAgo: number): CartMessage => ({
  id,
  userId,
  name,
  text,
  createdAt: ago(hoursAgo),
});

// Demo carts. Rose and Alex are the personas from our deck.
export function seedCarts(): Cart[] {
  const carts: Cart[] = [
    {
      id: "c-target-sw",
      storeId: "target",
      hostId: "u-rose",
      area: "Southwest",
      pickupSpot: "Berkshire DC Lobby",
      deadline: inHours(3),
      minPeople: 2,
      status: "open",
      members: [
        m("u-rose", "Rose", "rose-umass", 14.5, "Command strips + desk lamp", true),
        m("u-maya", "Maya", "maya-k", 9.9, "Shampoo", false),
      ],
      messages: [
        msg("msg-1", "u-rose", "Rose", "I'll share the order # right after checkout. Berkshire DC lobby work for pickup?", 1.2),
        msg("msg-2", "u-maya", "Maya", "Yep, sounds great! Keeping my phone private for now and using chat here.", 0.8),
      ],
      createdAt: ago(2),
    },
    {
      id: "c-hm-central",
      storeId: "hm",
      hostId: "u-alex",
      area: "Central",
      pickupSpot: "Franklin DC Lobby",
      deadline: inHours(6),
      minPeople: 2,
      status: "open",
      members: [
        m("u-alex", "Alex", "alex-j", 24.99, "Basic tees x2", true),
        m("u-jordan", "Jordan", "jordanlee", 9.99, "Beanie", false),
        m("u-priya", "Priya", "priya-s", 5.99, "Socks pack", false),
      ],
      messages: [
        msg("msg-3", "u-alex", "Alex", "Planning to order tonight once we hit $50. Pickup at Franklin DC lobby.", 2),
      ],
      createdAt: ago(3),
    },
    {
      id: "c-sephora-sylvan",
      storeId: "sephora",
      hostId: "u-sam",
      area: "Sylvan",
      pickupSpot: "Sylvan Service Desk",
      deadline: inHours(0.75),
      minPeople: 2,
      status: "open",
      members: [
        m("u-sam", "Sam", "samwise", 32, "Moisturizer", true),
        m("u-nina", "Nina", "nina-r", 22, "Lip balm + cleanser", false),
      ],
      messages: [
        msg("msg-4", "u-sam", "Sam", "Ordering in under an hour! I can meet at the Sylvan service desk.", 0.5),
      ],
      createdAt: ago(5),
    },
    {
      id: "c-uniqlo-oh",
      storeId: "uniqlo",
      hostId: "u-dev",
      area: "Orchard Hill",
      pickupSpot: "Orchard Hill Service Desk",
      deadline: inHours(26),
      minPeople: 3,
      status: "open",
      members: [m("u-dev", "Dev", "dev-p", 49.9, "Ultra light down vest", false)],
      messages: [],
      createdAt: ago(1),
    },
  ];
  // hosts pay up front, so they start as confirmed
  return carts.map((c) => ({
    ...c,
    members: c.members.map((x, i) => (i === 0 ? { ...x, paid: true, paymentState: "confirmed" as const } : x)),
  }));
}
