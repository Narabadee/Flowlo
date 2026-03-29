import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🚀 Testing Supabase connection...");
  try {
    const start = Date.now();
    const count = await prisma.notification.count();
    const duration = Date.now() - start;
    
    console.log("✅ SUCCESS!");
    console.log(`📡 Connected to: ${process.env.DATABASE_URL?.split('@')[1]}`);
    console.log(`📊 Notification count: ${count}`);
    console.log(`⏱️ Query took: ${duration}ms`);
  } catch (e) {
    console.error("❌ CONNECTION FAILED!");
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
