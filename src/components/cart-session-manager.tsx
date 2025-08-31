"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";
import { useCartStore } from "@/store/cart";

export function CartSessionManager() {
  const { data: session, status } = useSession();
  const previousUserId = useRef<string | null>(null);
  const { resetForNewUser, setUser } = useCartStore();

  useEffect(() => {
    if (status === "loading") return;

    const currentUserId = session?.user?.id || null;

    // If user changed (logged in, logged out, or switched accounts)
    if (previousUserId.current !== currentUserId) {
      // Update the user in the store
      setUser(currentUserId);

      // Reset cart for new user (this will load from DB if user is logged in)
      resetForNewUser(currentUserId);

      previousUserId.current = currentUserId;
    }
  }, [session, status, resetForNewUser, setUser]);

  return null; // This component doesn't render anything
}
