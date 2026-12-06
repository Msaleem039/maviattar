"use client";

import { useEffect, useState } from "react";
import type { CartItemType } from "../context/CartContext";
import { apiFetch } from "./clientApi";
import type { ServiceMode, SlotInput } from "./rules";
import type { QuoteResult } from "./types";

export function useQuote(cart: CartItemType[], options: { service: ServiceMode; couponCode: string; scheduled: SlotInput | null; phone: string }) {
  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const lines = cart.map((item) => ({
    productId: item.productId || item.id,
    quantity: item.quantity || 1,
    variantIds: item.variantIds ?? [],
    extraIds: item.extraIds ?? [],
  }));
  const body = JSON.stringify({ lines, service: options.service, couponCode: options.couponCode, scheduled: options.scheduled, phone: options.phone });

  useEffect(() => {
    const parsed = JSON.parse(body) as { lines: unknown[] };
    if (parsed.lines.length === 0) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      void (async () => {
        try {
          const response = await apiFetch("/api/order/quote", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body,
          });
          const data = response.ok ? await response.json() : null;
          if (!cancelled && data) setQuote(data);
        } catch {
          // The quote service can be offline. The cart total still shows from local prices.
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [body]);

  const empty = (JSON.parse(body) as { lines: unknown[] }).lines.length === 0;
  return { quote: empty ? null : quote, loading };
}
