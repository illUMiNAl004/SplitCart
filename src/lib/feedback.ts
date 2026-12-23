const DEFAULT_FEEDBACK_FORM_URL = "https://forms.gle/nyBKwHHpYNBWzmpG8";

// Set NEXT_PUBLIC_FEEDBACK_FORM_URL in .env.local to override this Google Form link.
export const FEEDBACK_FORM_URL =
  process.env.NEXT_PUBLIC_FEEDBACK_FORM_URL?.trim() || DEFAULT_FEEDBACK_FORM_URL;

export const CONTACT_PREFS = ["Built-in chat only", "Optional phone sharing", "Both"] as const;

export const FEEDBACK_QUESTIONS = [
  "How easy was it to find or join a cart? (1–5)",
  "How safe did you feel coordinating pickup and Venmo? (1–5)",
  "How would you prefer to coordinate handoffs? (Chat only / Optional phone / Both)",
  "Anything confusing, broken, or missing? (Short answer)",
] as const;
