import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const url = process.env.DATABASE_URL ?? "file:./dev.db";
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("admin1234", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@helpdesk.local" },
    update: {},
    create: {
      name: "Admin",
      email: "admin@helpdesk.local",
      password,
      role: "ADMIN",
    },
  });

  console.log("Admin user ready:", admin.email);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
