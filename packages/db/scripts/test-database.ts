import "dotenv/config";
import { prisma } from "../src/client";

async function testDatabase() {
  try {
    const email = "demo@example.com";
    const authUid = "demo-auth-uid";

    const user = await prisma.user.upsert({
      where: {
        email_authUid: { email, authUid },
      },
      update: {
        profile: {
          upsert: {
            create: { name: "Demo User" },
            update: { name: "Demo User" },
          },
        },
      },
      create: {
        email,
        authUid,
        username: "demo",
        profile: {
          create: { name: "Demo User" },
        },
      },
    });

    const users = await prisma.user.findMany();

    console.log("Database connection successful.");
    console.log("Test user:", user);
    console.log(`Found ${users.length} user(s).`);
  } catch (error) {
    console.error("Database test failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

void testDatabase();
