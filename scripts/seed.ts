import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting seed...");

  // Create default test admin user (required for testing)
  const testUserEmail = "john@doe.com";
  const testUser = await prisma.user.findUnique({
    where: { email: testUserEmail }
  });

  if (!testUser) {
    const hashedPassword = await bcrypt.hash("johndoe123", 10);
    await prisma.user.create({
      data: {
        email: testUserEmail,
        password: hashedPassword,
        name: "Test Admin",
        role: "admin"
      }
    });
    console.log("✓ Test admin user created");
  }

  // Create actual admin user
  const adminEmail = "admin@dfmdeportes.com";
  const adminUser = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  if (!adminUser) {
    const hashedPassword = await bcrypt.hash("Admin123!", 10);
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: "Administrador DFM",
        role: "admin"
      }
    });
    console.log("✓ Admin user created");
  }

  // Create 4 sports
  const deportesData = [
    { nombre: "Rugby", descripcion: "Rugby Union", icono: "Shield" },
    { nombre: "Hockey Pista", descripcion: "Hockey Indoor", icono: "Disc" },
    { nombre: "Handball", descripcion: "Balonmano", icono: "Circle" },
    { nombre: "Voley", descripcion: "Voleibol", icono: "Volleyball" }
  ];

  for (const deporteData of deportesData) {
    const existing = await prisma.deporte.findUnique({
      where: { nombre: deporteData.nombre }
    });
    if (!existing) {
      await prisma.deporte.create({ data: deporteData });
      console.log(`✓ Sport created: ${deporteData.nombre}`);
    }
  }

  console.log("Seed completed!");
}

main()
  .catch((e) => {
    console.error("Error in seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
