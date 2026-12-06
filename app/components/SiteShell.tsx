"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { BasketDock, OrderModeBar } from "./StoreOrder";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ordering = pathname.startsWith("/plat/");
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      {ordering && <OrderModeBar />}
      <div className={`flex-1 ${ordering ? "lg:pr-[22rem]" : ""}`}>
        {children}
      </div>
      {ordering && <BasketDock />}
      <Footer />
    </div>
  );
}
