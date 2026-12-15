"use client";

import { useSyncExternalStore } from "react";
import { getInstallSnapshot, getServerInstallSnapshot, subscribeInstall } from "@/lib/pwa";

export function useInstallState() {
  return useSyncExternalStore(subscribeInstall, getInstallSnapshot, getServerInstallSnapshot);
}
