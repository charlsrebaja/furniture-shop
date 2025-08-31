import { NextResponse } from "next/server";
import { ensureAdminUser } from "@/lib/admin-setup";

export async function GET() {
  try {
    await ensureAdminUser();
    return NextResponse.json({
      message: "Admin user setup completed successfully",
    });
  } catch (error) {
    console.error("Error setting up admin user:", error);
    return NextResponse.json(
      { error: "Failed to setup admin user" },
      { status: 500 }
    );
  }
}
