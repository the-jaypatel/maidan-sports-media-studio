import { EventEmitter } from "events";
import type { Fixture } from "@/types";

declare global {
  var __maidanLiveMatchBus: EventEmitter | undefined;
}

export function getLiveMatchBus(): EventEmitter {
  if (!globalThis.__maidanLiveMatchBus) {
    globalThis.__maidanLiveMatchBus = new EventEmitter();
    globalThis.__maidanLiveMatchBus.setMaxListeners(300);
  }
  return globalThis.__maidanLiveMatchBus;
}

export function sanitizePublicFixture(f: Fixture): Fixture {
  // Never expose private internal adminNotes to public visitors
  const { adminNotes: _omit, assignedScorekeeper: _omitSk, ...safe } = f;
  return safe;
}

export function broadcastLiveMatchUpdate(f: Fixture) {
  getLiveMatchBus().emit("match_update", sanitizePublicFixture(f));
}
