import { db } from "../src/lib/db.js";

async function verifyAdminUser() {
  try {
    const adminUser = await db.user.findUnique({
      where: { email: "admin@gmail.com" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        password: true,
      },
    });

    if (adminUser) {
      console.log("Admin user found:");
      console.log("- Email:", adminUser.email);
      console.log("- Name:", adminUser.name);
      console.log("- Role:", adminUser.role);
      console.log("- Has password:", !!adminUser.password);
    } else {
      console.log("Admin user not found!");
    }
  } catch (error) {
    console.error("Error verifying admin user:", error);
  } finally {
    await db.$disconnect();
  }
}

verifyAdminUser();
