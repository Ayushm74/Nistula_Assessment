import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { properties } from "../src/mockData.js";

const prisma = new PrismaClient();

async function main() {
  for (const property of properties) {
    await prisma.property.upsert({
      where: { id: property.id },
      update: property,
      create: property
    });
  }

  await prisma.admin.upsert({
    where: { email: "admin@nistula.life" },
    update: {},
    create: {
      name: "Nistula Manager",
      email: "admin@nistula.life",
      passwordHash: await bcrypt.hash("Nistula@123", 10),
      role: "owner"
    }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
