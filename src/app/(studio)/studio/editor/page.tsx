"use client";

import React, { Suspense } from "react";
import { DesignEditor } from "@/components/studio/DesignEditor";

export default function StudioEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-zinc-400">
          Loading Creative Studio Editor...
        </div>
      }
    >
      <DesignEditor />
    </Suspense>
  );
}
