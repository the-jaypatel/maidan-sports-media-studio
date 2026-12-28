import { EventEmitter } from "events";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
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
  // Never expose private internal adminNotes or scorekeeper identity to public visitors
  const { adminNotes: _omit, assignedScorekeeper: _omitSk, ...safe } = f;
  void _omit;
  void _omitSk;
  return safe;
}

/**
 * Broadcasts a sanitized match update both to local in-process SSE listeners
 * and to Supabase Realtime Broadcast ("spoural-live-matches") so updates
 * propagate reliably across independent Vercel serverless instances.
 */
export function broadcastLiveMatchUpdate(f: Fixture) {
  const safe = sanitizePublicFixture(f);
  getLiveMatchBus().emit("match_update", safe);

  const admin = createSupabaseAdminClient();
  if (admin) {
    const channel = admin.channel("spoural-live-matches");
    channel
      .send({
        type: "broadcast",
        event: "match_update",
        payload: safe,
      })
      .finally(() => {
        admin.removeChannel(channel).catch(() => {});
      });
  }
}
