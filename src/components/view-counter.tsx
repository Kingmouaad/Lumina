"use client";

import { useEffect } from "react";
import { countView } from "@/actions/stories";

/** Counts from the browser, so pages loaded ahead of time and most robots are not counted. */
export function ViewCounter({ id }: { id: string }) {
  useEffect(() => {
    countView(id).catch(() => {}); // a missed view is not worth a message
  }, [id]);
  return null;
}
