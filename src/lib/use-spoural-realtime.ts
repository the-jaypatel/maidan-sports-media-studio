"use client";

import { useEffect, useRef, useState } from "react";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { OfficialLeaderboardSnapshot } from "@/lib/official-spoural-sync";
import type { Fixture } from "@/types";

export type RealtimeConnectionState =
  | "LIVE"
  | "CONNECTING"
  | "POLLING_FALLBACK"
  | "DELAYED";

/**
 * Subscribes to Supabase Realtime Broadcast ("spoural-live-matches") for
 * cross-instance serverless live score/status updates, with automatic
 * polling fallback when Realtime disconnects or is unavailable.
 */
export function useLiveMatchRealtime(
  onMatchUpdate: (fixture: Fixture) => void,
  onPollRefresh?: () => Promise<void> | void,
  pollIntervalMs = 15000
): RealtimeConnectionState {
  const [connState, setConnState] = useState<RealtimeConnectionState>(() =>
    isSupabaseConfigured() ? "CONNECTING" : "POLLING_FALLBACK"
  );
  const updateRef = useRef(onMatchUpdate);
  const pollRef = useRef(onPollRefresh);

  useEffect(() => {
    updateRef.current = onMatchUpdate;
  }, [onMatchUpdate]);

  useEffect(() => {
    pollRef.current = onPollRefresh;
  }, [onPollRefresh]);

  useEffect(() => {
    let active = true;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const startPollingFallback = () => {
      if (pollTimer || !pollRef.current) return;
      pollTimer = setInterval(() => {
        if (active && pollRef.current) {
          Promise.resolve(pollRef.current()).catch(() => {});
        }
      }, pollIntervalMs);
    };

    const stopPollingFallback = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    if (!isSupabaseConfigured()) {
      startPollingFallback();
      return () => {
        active = false;
        stopPollingFallback();
      };
    }

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("spoural-live-matches")
      .on("broadcast", { event: "match_update" }, ({ payload }) => {
        if (active && payload) {
          updateRef.current(payload as Fixture);
        }
      })
      .subscribe((status) => {
        if (!active) return;
        if (status === "SUBSCRIBED") {
          setConnState("LIVE");
          stopPollingFallback();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setConnState("POLLING_FALLBACK");
          startPollingFallback();
        } else if (status === "CLOSED") {
          setConnState("DELAYED");
          startPollingFallback();
        }
      });

    return () => {
      active = false;
      stopPollingFallback();
      supabase.removeChannel(channel).catch(() => {});
    };
  }, [pollIntervalMs]);

  return connState;
}

/**
 * Subscribes to Supabase Realtime Broadcast ("spoural-official-leaderboard")
 * with automatic 30s polling fallback when Realtime is disconnected.
 */
export function useLeaderboardRealtime(
  onSnapshot: (snapshot: OfficialLeaderboardSnapshot) => void,
  onPollRefresh?: () => Promise<void> | void,
  pollIntervalMs = 30000
): RealtimeConnectionState {
  const [connState, setConnState] = useState<RealtimeConnectionState>(() =>
    isSupabaseConfigured() ? "CONNECTING" : "POLLING_FALLBACK"
  );
  const updateRef = useRef(onSnapshot);
  const pollRef = useRef(onPollRefresh);

  useEffect(() => {
    updateRef.current = onSnapshot;
  }, [onSnapshot]);

  useEffect(() => {
    pollRef.current = onPollRefresh;
  }, [onPollRefresh]);

  useEffect(() => {
    let active = true;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const startPolling = () => {
      if (pollTimer || !pollRef.current) return;
      pollTimer = setInterval(() => {
        if (active && pollRef.current) {
          Promise.resolve(pollRef.current()).catch(() => {});
        }
      }, pollIntervalMs);
    };

    const stopPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    if (!isSupabaseConfigured()) {
      startPolling();
      return () => {
        active = false;
        stopPolling();
      };
    }

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("spoural-official-leaderboard")
      .on("broadcast", { event: "update" }, ({ payload }) => {
        if (active && payload) {
          updateRef.current(payload as OfficialLeaderboardSnapshot);
        }
      })
      .subscribe((status) => {
        if (!active) return;
        if (status === "SUBSCRIBED") {
          setConnState("LIVE");
          stopPolling();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setConnState("POLLING_FALLBACK");
          startPolling();
        } else if (status === "CLOSED") {
          setConnState("DELAYED");
          startPolling();
        }
      });

    return () => {
      active = false;
      stopPolling();
      supabase.removeChannel(channel).catch(() => {});
    };
  }, [pollIntervalMs]);

  return connState;
}
