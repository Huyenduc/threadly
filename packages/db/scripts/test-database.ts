import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function testDatabase() {
  try {
    const email = "demo@example.com";
    const firebaseUid = "demo-firebase-uid";

    const user = await prisma.user.upsert({
      where: {
        firebaseUid,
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
        firebaseUid,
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
