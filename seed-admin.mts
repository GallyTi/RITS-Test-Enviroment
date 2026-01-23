// seed-admin.mts
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'admin@example.com';
    const password = await bcrypt.hash('admin123', 10);

    const admin = await prisma.profile.upsert({
        where: { email },
        update: {},
        create: {
            email,
            password,
            full_name: 'Admin User',
            role: 'admin',
        },
    });

    console.log(`Admin user created/updated: ${admin.email}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
