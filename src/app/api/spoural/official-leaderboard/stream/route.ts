import {
  ensureLeaderboardBackgroundPoller,
  getLeaderboardBus,
  getOfficialSpouralLeaderboard,
  type OfficialLeaderboardSnapshot,
} from "@/lib/official-spoural-sync";

export const dynamic = "force-dynamic";

export async function GET() {
  ensureLeaderboardBackgroundPoller();
  const encoder = new TextEncoder();
  const bus = getLeaderboardBus();

  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream({
    async start(controller) {
      function sendEvent(event: string, data: OfficialLeaderboardSnapshot) {
        try {
          controller.enqueue(
            encoder.encode(
              `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
            )
          );
        } catch {
          // stream closed
        }
      }

      const initial = await getOfficialSpouralLeaderboard(false);
      sendEvent("update", initial);

      const onUpdate = (snap: OfficialLeaderboardSnapshot) =>
        sendEvent("update", snap);
      const onStatus = (snap: OfficialLeaderboardSnapshot) =>
        sendEvent("status", snap);
      const onHeartbeat = (snap: OfficialLeaderboardSnapshot) =>
        sendEvent("status", snap);

      bus.on("update", onUpdate);
      bus.on("status", onStatus);
      bus.on("heartbeat", onHeartbeat);

      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          // stream closed
        }
      }, 20000);

      cleanup = () => {
        clearInterval(keepAlive);
        bus.off("update", onUpdate);
        bus.off("status", onStatus);
        bus.off("heartbeat", onHeartbeat);
      };
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
