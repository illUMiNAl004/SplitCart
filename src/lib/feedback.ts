const DEFAULT_FEEDBACK_FORM_URL = "https://forms.gle/nyBKwHHpYNBWzmpG8";

// Same form, long URL. Opens with the last question ("Anything confusing,
// broken, or missing?") already filled in, so people only press Submit.
const PREFILL_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdO_fJG8TACu3FCZiaPP2T_WtdXZRZ13GgUmiKRjMZXQTfwiA/viewform";
export const supportFormUrl = (note: string) =>
  `${PREFILL_FORM_URL}?usp=pp_url&entry.1482051650=${encodeURIComponent(note)}`;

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
