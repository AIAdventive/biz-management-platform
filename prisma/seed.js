require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // --- Create Demo Company ---
  // First, check if the company already exists
  let company = await prisma.company.findFirst({
    where: { name: 'Demo Corp' },
  });

  // If it doesn't exist, create it
  if (!company) {
    company = await prisma.company.create({
      data: {
        name: 'Demo Corp',
        plan: 'PRO',
        settings: {
          create: { // Use 'create' for the nested relation
            timezone: 'UTC',
            currency: 'USD',
          },
        },
      },
    });
    console.log('Created new company:', company.name);
  } else {
    console.log('Found existing company:', company.name);
  }

  // --- Create Demo User ---
  // First, check if the user already exists
  let user = await prisma.user.findUnique({
    where: { email: 'demo@example.com' },
  });

  // If it doesn't exist, create it
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: 'demo@example.com',
        name: 'Demo User',
        role: 'ADMIN',
      },
    });
    console.log('Created new user:', user.email);
  } else {
    console.log('Found existing user:', user.email);
  }

  // --- Link User to Company ---
  // Check if the link already exists
  const existingMember = await prisma.companyMember.findUnique({
    where: {
      userId_companyId: {
        userId: user.id,
        companyId: company.id,
      },
    },
  });

  // If the link doesn't exist, create it
  if (!existingMember) {
    await prisma.companyMember.create({
      data: {
        userId: user.id,
        companyId: company.id,
        role: 'OWNER',
      },
    });
    console.log('Linked user to company.');
  } else {
    console.log('User is already linked to company.');
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });