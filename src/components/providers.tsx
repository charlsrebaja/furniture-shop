"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "@/components/ui/toaster";
import { CartSessionManager } from "@/components/cart-session-manager";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSessionManager />
      {children}
      <Toaster />
    </SessionProvider>
  );
}
