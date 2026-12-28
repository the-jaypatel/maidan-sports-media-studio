import { NextResponse } from "next/server";
import {
  createSupabaseServerClient,
  getSupabaseConfigStatus,
} from "@/lib/supabase/server";

export async function POST() {
  if (getSupabaseConfigStatus().hasClientConfig) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Ignore signOut error
    }
  }

  return NextResponse.json({ ok: true });
}
