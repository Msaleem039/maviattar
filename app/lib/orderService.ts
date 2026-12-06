"use client";

import { useEffect, useState } from "react";
import { ORDER_SERVICE_KEY } from "../components/OrderTypeDialog";
import type { ServiceMode } from "./rules";

const EVENT = "mh-order-service";

export function writeOrderService(service: ServiceMode) {
  sessionStorage.setItem(ORDER_SERVICE_KEY, service);
  window.dispatchEvent(new Event(EVENT));
}

export function useOrderService() {
  const [service, setService] = useState<ServiceMode>("delivery");

  useEffect(() => {
    const read = () => {
      const stored = sessionStorage.getItem(ORDER_SERVICE_KEY);
      if (stored === "pickup" || stored === "delivery") queueMicrotask(() => setService(stored));
    };
    read();
    window.addEventListener(EVENT, read);
    return () => window.removeEventListener(EVENT, read);
  }, []);

  return { service, choose: writeOrderService };
}
