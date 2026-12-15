"use client";

import QRCode from "qrcode";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

const noop = () => () => {};

/** The URL the QR code should open: the deployed URL if configured, else this origin. */
export function useAppUrl(): string | null {
  return useSyncExternalStore(
    noop,
    () => process.env.NEXT_PUBLIC_APP_URL || window.location.origin,
    () => null,
  );
}

export function isLocalUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  } catch {
    return false;
  }
}

export function QrCode({ value, className }: { value: string; className?: string }) {
  const [svg, setSvg] = useState<string | null>(null);
  const { t } = useI18n();

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(value, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0b0b0b", light: "#ffffff" } })
      .then((s) => {
        if (!cancelled) setSvg(s);
      })
      .catch(() => {
        if (!cancelled) setSvg(null);
      });
    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <div
      className={cn("aspect-square overflow-hidden rounded-2xl bg-white p-2 [&_svg]:size-full", className)}
      role="img"
      aria-label={t("shell.qr.label", { url: value })}
      // qrcode generates a self-contained SVG string from our own value
      dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
    />
  );
}
