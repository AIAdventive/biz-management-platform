require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // --- Create Demo Company ---
  let company = await prisma.company.findFirst({
    where: { name: 'Demo Corp' },
  });

  if (!company) {
    company = await prisma.company.create({
      data: {
        name: 'Demo Corp',
        plan: 'PRO',
        settings: {
          create: {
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
  let user = await prisma.user.findUnique({
    where: { email: 'demo@example.com' },
  });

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
  const existingMember = await prisma.companyMember.findUnique({
    where: {
      userId_companyId: {
        userId: user.id,
        companyId: company.id,
      },
    },
  });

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

  // --- Create a Client ---
  let client = await prisma.client.findFirst({
    where: { name: 'Acme Inc.', companyId: company.id },
  });

  if (!client) {
    client = await prisma.client.create({
      data: {
        name: 'Acme Inc.',
        email: 'contact@acme.com',
        companyId: company.id,
        createdById: user.id,
      },
    });
    console.log('Created client:', client.name);
  } else {
    console.log('Found existing client:', client.name);
  }

  // --- Create a Project ---
  let project = await prisma.project.findFirst({
    where: { name: 'Website Redesign', companyId: company.id },
  });

  if (!project) {
    project = await prisma.project.create({
      data: {
        name: 'Website Redesign',
        status: 'ACTIVE',
        clientId: client.id,
        companyId: company.id,
        createdById: user.id,
        budget: 5000,
      },
    });
    console.log('Created project:', project.name);
  } else {
    console.log('Found existing project:', project.name);
  }

  // --- Create a Time Entry ---
  const today = new Date();
  let timeEntry = await prisma.timeEntry.findFirst({
    where: { projectId: project.id, userId: user.id },
  });

  if (!timeEntry) {
    await prisma.timeEntry.create({
      data: {
        hours: 5.5,
        date: today,
        userId: user.id,
        projectId: project.id,
        description: 'Initial design mockups',
      },
    });
    console.log('Created time entry.');
  } else {
    console.log('Time entry already exists.');
  }

  // --- Create an Invoice ---
  let invoice = await prisma.invoice.findFirst({
    where: { clientId: client.id, status: 'PAID' },
  });

  if (!invoice) {
    await prisma.invoice.create({
      data: {
        invoiceNumber: 'INV-001',
        amount: 2500,
        dueDate: new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        status: 'PAID',
        clientId: client.id,
        companyId: company.id,
        createdById: user.id,
      },
    });
    console.log('Created paid invoice.');
  }

  // --- Create a Pending Invoice ---
   invoice = await prisma.invoice.findFirst({
    where: { clientId: client.id, status: 'SENT' },
  });
  if (!invoice) {
    await prisma.invoice.create({
      data: {
        invoiceNumber: 'INV-002',
        amount: 1500,
        dueDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago (overdue)
        status: 'SENT',
        clientId: client.id,
        companyId: company.id,
        createdById: user.id,
      },
    });
    console.log('Created pending invoice.');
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
