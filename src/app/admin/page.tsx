"use client";

import { useEffect, useState } from "react";

// Decimal-like interface for Prisma Decimal values
interface DecimalLike {
  toNumber(): number;
}

interface Stats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function loadStats() {
      try {
        const res = await fetch("/api/admin/stats");
        if (!res.ok) throw new Error("Failed to fetch stats");
        const data = await res.json();

        // Convert any Decimal-like values to numbers safely
        const revenueRaw = data.totalRevenue ?? 0;
        const totalRevenue =
          revenueRaw &&
          typeof revenueRaw === "object" &&
          "toNumber" in revenueRaw
            ? (revenueRaw as DecimalLike).toNumber()
            : Number(revenueRaw || 0);

        const next: Stats = {
          totalProducts: Number(data.totalProducts ?? 0),
          totalOrders: Number(data.totalOrders ?? 0),
          totalCustomers: Number(data.totalCustomers ?? 0),
          totalRevenue,
        };

        if (mounted) setStats(next);
      } catch (err) {
        console.error("Error loading admin stats:", err);
        if (mounted) setError("Could not load stats");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadStats();
    return () => {
      mounted = false;
    };
  }, []);

  const money = (v?: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(v ?? 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-accent">Dashboard</h1>
        <p className="text-accent/70">
          Welcome to the FurnitureShop admin panel
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <span className="text-2xl">📦</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Total Products
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "—" : stats?.totalProducts ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <span className="text-2xl">🛒</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Orders</p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "—" : stats?.totalOrders ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <span className="text-2xl">👥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Total Customers
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "—" : stats?.totalCustomers ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <span className="text-2xl">💰</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? "—" : money(stats?.totalRevenue ?? 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors text-left">
            <h3 className="font-medium text-gray-900">Add Product</h3>
            <p className="text-sm text-gray-600">
              Create a new product listing
            </p>
          </button>

          <button className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors text-left">
            <h3 className="font-medium text-gray-900">Add Category</h3>
            <p className="text-sm text-gray-600">
              Create a new product category
            </p>
          </button>

          <button className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors text-left">
            <h3 className="font-medium text-gray-900">View Orders</h3>
            <p className="text-sm text-gray-600">Manage customer orders</p>
          </button>
        </div>
      </div>

      {error && <div className="mt-4 text-sm text-red-600">{error}</div>}
    </div>
  );
}
