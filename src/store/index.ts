/**
 * Zustand Store
 *
 * Why Zustand?
 * - Minimal boilerplate compared to Redux (no actions/reducers/dispatch ceremony)
 * - Built-in support for async actions — just use async/await inside set()
 * - Tiny bundle footprint (~1KB gzipped)
 * - No Provider wrapper needed; works outside React tree too
 * - Perfect for small–medium apps like this admin dashboard
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
  token: string;
}

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  image: string;
  company: { name: string; department: string };
  username: string;
  age: number;
  address: { city: string; state: string; country: string };
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

// ─── Auth Store ───────────────────────────────────────────────────────────────

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      loading: false,
      error: null,

      login: async (username: string, password: string) => {
        set({ loading: true, error: null });
        try {
          const res = await fetch("https://dummyjson.com/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password, expiresInMins: 60 }),
          });

          if (!res.ok) throw new Error("Invalid credentials");

          const data: AuthUser = await res.json();

          // Store token in Zustand state (persisted to localStorage via middleware)
          set({ user: data, token: data.token, loading: false, error: null });
          return true;
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Login failed";
          set({ loading: false, error: message });
          return false;
        }
      },

      logout: () => {
        set({ user: null, token: null, error: null });
      },
    }),
    {
      name: "auth-storage", // localStorage key
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
);

// ─── Users Store ──────────────────────────────────────────────────────────────

interface UsersState {
  users: User[];
  total: number;
  singleUser: User | null;
  loading: boolean;
  error: string | null;
  /**
   * Caching strategy: store fetched pages/searches by a cache key
   * so we avoid redundant API calls for the same query.
   * Cache key format: "limit-skip-query"
   */
  cache: Record<string, { users: User[]; total: number }>;
  fetchUsers: (limit: number, skip: number, query?: string) => Promise<void>;
  fetchUserById: (id: number) => Promise<void>;
}

export const useUsersStore = create<UsersState>((set, get) => ({
  users: [],
  total: 0,
  singleUser: null,
  loading: false,
  error: null,
  cache: {},

  fetchUsers: async (limit: number, skip: number, query = "") => {
    // Check cache first — avoids repeat API calls for the same parameters
    const cacheKey = `${limit}-${skip}-${query}`;
    const cached = get().cache[cacheKey];
    if (cached) {
      set({ users: cached.users, total: cached.total });
      return;
    }

    set({ loading: true, error: null });
    try {
      const url = query
        ? `https://dummyjson.com/users/search?q=${query}&limit=${limit}&skip=${skip}`
        : `https://dummyjson.com/users?limit=${limit}&skip=${skip}`;

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch users");
      const data = await res.json();

      // Store in cache
      const newCache = {
        ...get().cache,
        [cacheKey]: { users: data.users, total: data.total },
      };

      set({
        users: data.users,
        total: data.total,
        loading: false,
        cache: newCache,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error fetching users";
      set({ loading: false, error: message });
    }
  },

  fetchUserById: async (id: number) => {
    set({ loading: true, error: null, singleUser: null });
    try {
      const res = await fetch(`https://dummyjson.com/users/${id}`);
      if (!res.ok) throw new Error("User not found");
      const data: User = await res.json();
      set({ singleUser: data, loading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error fetching user";
      set({ loading: false, error: message });
    }
  },
}));

// ─── Products Store ───────────────────────────────────────────────────────────

interface ProductsState {
  products: Product[];
  total: number;
  singleProduct: Product | null;
  categories: string[];
  loading: boolean;
  error: string | null;
  /**
   * Caching strategy: cache by "limit-skip-query-category" key
   * Benefits: reduces API calls, improves perceived performance,
   * keeps pagination snappy when navigating back and forth.
   */
  cache: Record<string, { products: Product[]; total: number }>;
  fetchProducts: (
    limit: number,
    skip: number,
    query?: string,
    category?: string
  ) => Promise<void>;
  fetchProductById: (id: number) => Promise<void>;
  fetchCategories: () => Promise<void>;
}

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  total: 0,
  singleProduct: null,
  categories: [],
  loading: false,
  error: null,
  cache: {},

  fetchProducts: async (
    limit: number,
    skip: number,
    query = "",
    category = ""
  ) => {
    const cacheKey = `${limit}-${skip}-${query}-${category}`;
    const cached = get().cache[cacheKey];
    if (cached) {
      set({ products: cached.products, total: cached.total });
      return;
    }

    set({ loading: true, error: null });
    try {
      let url = "";
      if (query) {
        url = `https://dummyjson.com/products/search?q=${query}&limit=${limit}&skip=${skip}`;
      } else if (category) {
        url = `https://dummyjson.com/products/category/${category}?limit=${limit}&skip=${skip}`;
      } else {
        url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch products");
      const data = await res.json();

      const newCache = {
        ...get().cache,
        [cacheKey]: { products: data.products, total: data.total },
      };

      set({
        products: data.products,
        total: data.total,
        loading: false,
        cache: newCache,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error fetching products";
      set({ loading: false, error: message });
    }
  },

  fetchProductById: async (id: number) => {
    set({ loading: true, error: null, singleProduct: null });
    try {
      const res = await fetch(`https://dummyjson.com/products/${id}`);
      if (!res.ok) throw new Error("Product not found");
      const data: Product = await res.json();
      set({ singleProduct: data, loading: false });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error fetching product";
      set({ loading: false, error: message });
    }
  },

  fetchCategories: async () => {
    // Only fetch once
    if (get().categories.length > 0) return;
    try {
      const res = await fetch("https://dummyjson.com/products/categories");
      if (!res.ok) throw new Error("Failed to fetch categories");
      const data = await res.json();
      // API returns array of objects {slug, name, url} — extract slug for filtering
      const cats = data.map((c: { slug: string }) => c.slug);
      set({ categories: cats });
    } catch {
      // silently fail — categories are optional filter
    }
  },
}));
