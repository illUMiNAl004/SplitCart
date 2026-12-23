export const SITE_TAGLINE = "Save together, deliver together.";

// Public contact, plus optional SplitCart socials. Unset socials are left out.
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "tsaria@umass.edu";

export const SOCIALS = [
  { key: "instagram", label: "Instagram", url: process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim() || "" },
  { key: "tiktok", label: "TikTok", url: process.env.NEXT_PUBLIC_TIKTOK_URL?.trim() || "" },
  { key: "linkedin", label: "LinkedIn", url: process.env.NEXT_PUBLIC_LINKEDIN_URL?.trim() || "" },
] as const;

// Roles match the final pitch. First name + last initial for privacy.
type Teammate = { name: string; role: string; note: string; links?: { label: string; url: string }[] };

export const TEAM: Teammate[] = [
  { name: "Naysa A.", role: "Growth", note: "Campus launch & outreach" },
  { name: "Tuan N.", role: "Engineering", note: "Builds the web app" },
  { name: "Niharika E.", role: "Strategy", note: "Market & business model" },
  {
    name: "Tanishq S.",
    role: "Product",
    note: "UX & matching flow",
    links: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/tanishq-s" },
      { label: "GitHub", url: "https://github.com/illUMiNAl004" },
    ],
  },
];

// Pricing from the business plan. Everything is $0 during the pilot.
export const PRICES = {
  perOrder: 0.99,
  plusMonthly: 4,
  shippingAlone: 5.99, // Target, under $35
};

// Plan p. 6: a five-person order brings in $4.95 and costs about $3.15 to run.
export const FEE_SPLIT = { costs: 63, kept: 36 }; // cents of each 99

export const ALTERNATIVES = [
  { name: "Pay the shipping", cost: "$5.99", catch: "On a $10 order, that's more than half the price again." },
  { name: "Pad the cart", cost: "$25", catch: "What you'd have to add to a $10 Target order to reach $35." },
  { name: "Get a membership", cost: "A yearly or monthly bill", catch: "Worth it if you order from that one store all the time." },
  { name: "DoorDash group order", cost: "A split bill", catch: "Works for food, with people you already know." },
  { name: "Ask the group chat", cost: "Free", catch: "You find the people, do the math and chase the Venmos." },
  { name: "SplitCart", cost: "Free in the pilot, then 99¢", catch: "You might wait a few hours for a match." },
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
    q: "Someone didn't pay, or sent the wrong amount",
    a: "Leave them as unpaid until the exact amount shows up in your Venmo, and message them in the cart chat. If they go quiet, report them from the cart page. Venmo Purchase Protection doesn't cover a normal payment between two people, so hosts should only order once they're comfortable with the group.",
  },
  {
    id: "wrong-total",
    q: "The order got cancelled, or something was out of stock",
    a: "Before checkout, anyone can edit their items or leave and the shares update on their own. After checkout, the host should post the new total in the cart chat and send back any difference on Venmo.",
  },
  {
    id: "no-show",
    q: "Nobody showed up, or the package is late",
    a: "Pick a new time in the cart chat and keep it at the same public spot. If someone stops answering, report them from the cart and tell us below. If you ever feel unsafe, leave and call UMass Police.",
  },
  {
    id: "privacy",
    q: "I want to hide my number or leave a cart",
    a: "Turn off phone sharing inside the cart whenever you want. You can leave any time before the host orders. Numbers and Venmo handles disappear once a cart is settled.",
  },
] as const;
