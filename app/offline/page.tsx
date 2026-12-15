import type { Metadata } from "next";
import { OfflineView } from "@/components/app/offline-view";

export const metadata: Metadata = { title: "You're offline" };

export default function OfflinePage() {
  return <OfflineView />;
}
