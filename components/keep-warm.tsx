"use client";

import { useEffect } from "react";
import { API_URL } from "@/lib/api";

// ponytail: client-side ping only keeps the backend warm while a tab is open.
// The first visitor after idle still eats the cold start — add an external cron
// (cron-job.org / GitHub Actions) hitting /api/health every 10 min to fix that.
export function KeepWarm() {
  useEffect(() => {
    const ping = () => void fetch(`${API_URL}/health`, { cache: "no-store" }).catch(() => {});
    ping();
    const id = setInterval(ping, 240_000); // Render sleeps after 15 min idle
    return () => clearInterval(id);
  }, []);

  return null;
}
