"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

function getOrCreateId(storage: Storage, key: string): string {
  let val = storage.getItem(key);
  if (!val) {
    val =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    storage.setItem(key, val);
  }
  return val;
}

function detectDeviceType(): "MOBILE" | "TABLET" | "DESKTOP" {
  const w = window.innerWidth;
  if (w < 768) return "MOBILE";
  if (w < 1024) return "TABLET";
  return "DESKTOP";
}

function detectReferrerSource(): "DIRECT" | "SEARCH" | "REFERRAL" | "OTHER" {
  const ref = document.referrer;
  if (!ref) return "DIRECT";
  if (/google\.|bing\.|duckduckgo\.|yahoo\./i.test(ref)) return "SEARCH";
  try {
    if (new URL(ref).origin === window.location.origin) return "DIRECT";
    return "REFERRAL";
  } catch {
    return "OTHER";
  }
}

export function PublicVisitorTracker() {
  const pathname = usePathname();
  const enteredAtRef = useRef<number>(Date.now());

  useEffect(() => {
    enteredAtRef.current = Date.now();
    let visitorId = "";
    let sessionId = "";
    try {
      visitorId = getOrCreateId(localStorage, "maidan_vid");
      sessionId = getOrCreateId(sessionStorage, "maidan_sid");
    } catch {
      return;
    }

    const send = (type: "pageview" | "heartbeat") => {
      const durationSeconds = Math.max(
        0,
        Math.round((Date.now() - enteredAtRef.current) / 1000)
      );
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          visitorId,
          sessionId,
          path: pathname || "/",
          deviceType: detectDeviceType(),
          referrerSource: detectReferrerSource(),
          durationSeconds,
        }),
        keepalive: true,
      }).catch(() => {});
    };

    send("pageview");
    const timer = setInterval(() => send("heartbeat"), 30000);
    return () => clearInterval(timer);
  }, [pathname]);

  return null;
}
