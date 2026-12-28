import { NextResponse } from "next/server";
import { getSupabaseConfigStatus } from "@/lib/supabase/server";

export async function GET() {
  const status = getSupabaseConfigStatus();
  return NextResponse.json(status);
}
