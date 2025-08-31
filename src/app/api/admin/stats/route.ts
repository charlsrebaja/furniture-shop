import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get stats in parallel for better performance
    const [totalProducts, totalOrders, totalCustomers, totalRevenue] =
      await Promise.all([
        db.product.count(),
        db.order.count(),
        db.user.count({ where: { role: "CUSTOMER" } }),
        db.order.aggregate({
          _sum: {
            total: true,
          },
        }),
      ]);

    return NextResponse.json({
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue: totalRevenue._sum.total || 0,
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
