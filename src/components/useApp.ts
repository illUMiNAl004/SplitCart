import { useMemo, useSyncExternalStore } from "react";
import { CARTS_KEY, repo } from "@/lib/repo";
import type { Cart, FeedbackEntry, SafetyReport, SupportTicket, User } from "@/lib/types";

type Snapshot = {
  ready: boolean;
  user: User | null;
  carts: Cart[];
  blockedUserIds: string[];
  reports: SafetyReport[];
  feedback: FeedbackEntry[];
  tickets: SupportTicket[];
};

const SERVER: Snapshot = {
  ready: false,
  user: null,
  carts: [],
  blockedUserIds: [],
  reports: [],
  feedback: [],
  tickets: [],
};
let snap: Snapshot = SERVER;
const listeners = new Set<() => void>();

const emit = (next: Partial<Snapshot>) => {
  snap = { ...snap, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getSnapshot = () => {
  if (!snap.ready) {
    snap = {
      ready: true,
      user: repo.loadUser(),
      carts: repo.loadCarts(),
      blockedUserIds: repo.loadBlocked(),
      reports: repo.loadReports(),
      feedback: repo.loadFeedback(),
      tickets: repo.loadTickets(),
    };
  }
  return snap;
};

const actions = {
  setUser(user: User | null) {
    repo.saveUser(user);
    emit({ user });
  },
  upsertCart(cart: Cart) {
    const carts = snap.carts.some((c) => c.id === cart.id)
      ? snap.carts.map((c) => (c.id === cart.id ? cart : c))
      : [cart, ...snap.carts];
    repo.saveCarts(carts);
    emit({ carts });
  },
  blockUser(userId: string) {
    if (snap.blockedUserIds.includes(userId)) return;
    const blockedUserIds = [...snap.blockedUserIds, userId];
    repo.saveBlocked(blockedUserIds);
    emit({ blockedUserIds });
  },
  unblockUser(userId: string) {
    const blockedUserIds = snap.blockedUserIds.filter((id) => id !== userId);
    repo.saveBlocked(blockedUserIds);
    emit({ blockedUserIds });
  },
  addReport(report: SafetyReport) {
    const reports = [report, ...snap.reports];
    repo.saveReports(reports);
    const next: Partial<Snapshot> = { reports };
    if (report.blocked && !snap.blockedUserIds.includes(report.targetUserId)) {
      const blockedUserIds = [...snap.blockedUserIds, report.targetUserId];
      repo.saveBlocked(blockedUserIds);
      next.blockedUserIds = blockedUserIds;
    }
    emit(next);
  },
  addFeedback(entry: FeedbackEntry) {
    const feedback = [entry, ...snap.feedback];
    repo.saveFeedback(feedback);
    emit({ feedback });
  },
  addTicket(ticket: SupportTicket) {
    const tickets = [ticket, ...snap.tickets];
    repo.saveTickets(tickets);
    emit({ tickets });
  },
  resetDemo() {
    localStorage.removeItem(CARTS_KEY);
    emit({ carts: repo.loadCarts() });
  },
};

type AppState = Snapshot & typeof actions;

// Components subscribe directly instead of through context, so each one
// hydrates from the server snapshot before reading localStorage.
export function useApp(): AppState {
  const state = useSyncExternalStore(subscribe, getSnapshot, () => SERVER);
  return useMemo(() => ({ ...state, ...actions }), [state]);
}
