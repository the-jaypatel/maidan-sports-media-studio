import { getLiveMatchBus } from "@/lib/live-match-bus";
import type { Fixture } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const encoder = new TextEncoder();
  const bus = getLiveMatchBus();
  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const onMatchUpdate = (fixture: Fixture) => {
        try {
          controller.enqueue(
            encoder.encode(
              `event: match_update\ndata: ${JSON.stringify(fixture)}\n\n`
            )
          );
        } catch {
          // stream closed
        }
      };

      bus.on("match_update", onMatchUpdate);
      try {
        controller.enqueue(encoder.encode(": connected\n\n"));
      } catch {
        // ignore
      }

      const keepAlive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          // ignore
        }
      }, 20000);

      cleanup = () => {
        clearInterval(keepAlive);
        bus.off("match_update", onMatchUpdate);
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
