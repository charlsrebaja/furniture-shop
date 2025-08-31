import { db } from "@/lib/db";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";

export async function ensureAdminUser() {
  try {
    const adminEmail = "admin@gmail.com";
    const adminPassword = "admin123";

    // Check if admin user already exists
    const existingAdmin = await db.user.findUnique({
      where: { email: adminEmail },
    });

    if (existingAdmin) {
      // Update admin user if it exists but ensure it has the correct role and password
      if (existingAdmin.role !== Role.ADMIN || !existingAdmin.password) {
        const hashedPassword = await bcrypt.hash(adminPassword, 12);

        await db.user.update({
          where: { email: adminEmail },
          data: {
            role: Role.ADMIN,
            password: hashedPassword,
          },
        });

        console.log("Admin user updated with correct credentials");
      } else {
        console.log("Admin user already exists with correct credentials");
      }
    } else {
      // Create admin user if it doesn't exist
      const hashedPassword = await bcrypt.hash(adminPassword, 12);

      await db.user.create({
        data: {
          email: adminEmail,
          name: "Admin User",
          password: hashedPassword,
          role: Role.ADMIN,
        },
      });

      console.log("Admin user created successfully");
    }
  } catch (error) {
    console.error("Error ensuring admin user exists:", error);
  }
}
