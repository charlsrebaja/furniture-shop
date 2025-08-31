import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
  name: string;
  price: number;
  image?: string;
  variantName?: string;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  isLoading: boolean;
  currentUserId: string | null;
  addItem: (
    item: Omit<CartItem, "id" | "name" | "price" | "image" | "variantName">
  ) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  loadCart: () => Promise<void>;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  setIsOpen: (isOpen: boolean) => void;
  setUser: (userId: string | null) => void;
  resetForNewUser: (userId: string | null) => Promise<void>;
}

// API helper functions
const apiRequest = async (url: string, options?: RequestInit) => {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ error: "Unknown error" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
};

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      isLoading: false,
      currentUserId: null,

      addItem: async (item) => {
        set({ isLoading: true });
        try {
          const cartData = await apiRequest("/api/cart", {
            method: "POST",
            body: JSON.stringify(item),
          });
          set({ items: cartData.items, isLoading: false });
        } catch (error) {
          console.error("Error adding item to cart:", error);
          set({ isLoading: false });
          throw error;
        }
      },

      removeItem: async (id) => {
        set({ isLoading: true });
        try {
          const cartData = await apiRequest(`/api/cart/${id}`, {
            method: "DELETE",
          });
          set({ items: cartData.items, isLoading: false });
        } catch (error) {
          console.error("Error removing item from cart:", error);
          set({ isLoading: false });
          throw error;
        }
      },

      updateQuantity: async (id, quantity) => {
        set({ isLoading: true });
        try {
          const cartData = await apiRequest(`/api/cart/${id}`, {
            method: "PUT",
            body: JSON.stringify({ quantity }),
          });
          set({ items: cartData.items, isLoading: false });
        } catch (error) {
          console.error("Error updating cart item:", error);
          set({ isLoading: false });
          throw error;
        }
      },

      clearCart: async () => {
        set({ isLoading: true });
        try {
          await apiRequest("/api/cart", {
            method: "DELETE",
          });
          set({ items: [], isLoading: false });
        } catch (error) {
          console.error("Error clearing cart:", error);
          set({ isLoading: false });
          throw error;
        }
      },

      loadCart: async () => {
        set({ isLoading: true });
        try {
          const cartData = await apiRequest("/api/cart");
          set({ items: cartData.items, isLoading: false });
        } catch (error) {
          console.error("Error loading cart:", error);
          set({ items: [], isLoading: false });
          throw error;
        }
      },

      getTotalItems: () => {
        const { items } = get();
        return items.reduce((total, item) => total + item.quantity, 0);
      },

      getTotalPrice: () => {
        const { items } = get();
        return items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },

      setIsOpen: (isOpen) => set({ isOpen }),

      setUser: (userId) => set({ currentUserId: userId }),

      resetForNewUser: async (userId) => {
        // Clear local state immediately
        set({ items: [], currentUserId: userId, isLoading: true });

        // Load user's cart from database if logged in
        if (userId) {
          try {
            await get().loadCart();
          } catch (error) {
            console.error("Error loading cart for new user:", error);
            set({ isLoading: false });
          }
        } else {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: "furniture-shop-cart",
      // Only persist basic UI state, not cart items (they come from DB)
      partialize: (state) => ({
        isOpen: state.isOpen,
        currentUserId: state.currentUserId,
      }),
    }
  )
);
