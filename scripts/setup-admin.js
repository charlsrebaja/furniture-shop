#!/usr/bin/env node

import { ensureAdminUser } from "../src/lib/admin-setup";

async function main() {
  console.log("Setting up admin user...");
  await ensureAdminUser();
  console.log("Admin user setup complete!");
  process.exit(0);
}

main().catch((error) => {
  console.error("Error setting up admin user:", error);
  process.exit(1);
});
