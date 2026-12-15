"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Next.js (Cache Components) keeps visited routes mounted but hidden with
 * React <Activity>. Transient UI like dialogs should not still be open when
 * the user comes back, so run `close` when this component is hidden.
 */
export function useCloseOnHide(close: () => void) {
  const ref = useRef(close);
  useEffect(() => {
    ref.current = close;
  });
  useLayoutEffect(() => () => ref.current(), []);
}
