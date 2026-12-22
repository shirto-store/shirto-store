"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Returns `false` during SSR and the very first client render so markup matches
 * 100% (no hydration mismatch), then resolves to the user's motion preference
 * right after mount and reacts to OS setting changes.
 */
export function useSafeReducedMotion() {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted ? Boolean(prefersReduced) : false;
}
