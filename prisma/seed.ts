import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  // Create skills
  const skills = await Promise.all([
    prisma.skill.create({
      data: {
        name: "JavaScript",
        category: "Programming",
        description: "JavaScript programming language",
      },
    }),
    prisma.skill.create({
      data: {
        name: "React",
        category: "Frontend",
        description: "React.js library",
      },
    }),
    prisma.skill.create({
      data: {
        name: "Node.js",
        category: "Backend",
        description: "Node.js runtime",
      },
    }),
    prisma.skill.create({
      data: {
        name: "UI/UX Design",
        category: "Design",
        description: "User interface and experience design",
      },
    }),
    prisma.skill.create({
      data: {
        name: "Project Management",
        category: "Management",
        description: "Project management and coordination",
      },
    }),
  ])

  // Create sample users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@assignmentallies.com",
        supabaseId: "admin-supabase-id",
        firstName: "Admin",
        lastName: "User",
        role: "ADMIN",
        department: "Management",
        position: "System Administrator",
        salary: 80000,
        preferredCurrency: "USD",
      },
    }),
    prisma.user.create({
      data: {
        email: "john.doe@assignmentallies.com",
        supabaseId: "john-supabase-id",
        firstName: "John",
        lastName: "Doe",
        role: "MANAGER",
        department: "Development",
        position: "Senior Developer",
        hourlyRate: 75,
        birthday: new Date("1990-05-15"),
        emergencyContact: "Jane Doe",
        emergencyPhone: "+1-555-0123",
        preferredCurrency: "USD",
      },
    }),
    prisma.user.create({
      data: {
        email: "sarah.wilson@assignmentallies.com",
        supabaseId: "sarah-supabase-id",
        firstName: "Sarah",
        lastName: "Wilson",
        role: "MEMBER",
        department: "Design",
        position: "UI/UX Designer",
        hourlyRate: 60,
        birthday: new Date("1992-08-22"),
        emergencyContact: "Mike Wilson",
        emergencyPhone: "+1-555-0456",
        preferredCurrency: "USD",
      },
    }),
  ])

  // Create clients
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        name: "Acme Corp",
        email: "contact@acmecorp.com",
        company: "Acme Corporation",
        phone: "+1-555-1000",
        website: "https://acmecorp.com",
      },
    }),
    prisma.client.create({
      data: {
        name: "TechStart Inc",
        email: "hello@techstart.com",
        company: "TechStart Inc",
        phone: "+1-555-2000",
        website: "https://techstart.com",
      },
    }),
    prisma.client.create({
      data: {
        name: "Green Foods",
        email: "info@greenfoods.com",
        company: "Green Foods Ltd",
        phone: "+1-555-3000",
        website: "https://greenfoods.com",
      },
    }),
  ])

  // Create projects
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        projectId: "PRJ-001",
        name: "Website Redesign",
        description: "Complete redesign of corporate website",
        clientId: clients[0].id,
        creatorId: users[1].id,
        status: "COMPLETED",
        priority: "HIGH",
        budget: 15000,
        currency: "USD",
        paymentMode: "BANK_TRANSFER",
        startDate: new Date("2024-01-15"),
        endDate: new Date("2024-03-15"),
        completedAt: new Date("2024-03-10"),
      },
    }),
    prisma.project.create({
      data: {
        projectId: "PRJ-002",
        name: "Mobile App Development",
        description: "iOS and Android mobile application",
        clientId: clients[1].id,
        creatorId: users[1].id,
        status: "IN_PROGRESS",
        priority: "HIGH",
        budget: 25000,
        currency: "USD",
        paymentMode: "PAYPAL",
        startDate: new Date("2024-02-01"),
        deadline: new Date("2024-06-01"),
      },
    }),
    prisma.project.create({
      data: {
        projectId: "PRJ-003",
        name: "Brand Identity",
        description: "Complete brand identity package",
        clientId: clients[2].id,
        creatorId: users[2].id,
        status: "COMPLETED",
        priority: "MEDIUM",
        budget: 8000,
        currency: "USD",
        paymentMode: "WIRE_TRANSFER",
        startDate: new Date("2024-01-01"),
        endDate: new Date("2024-02-15"),
        completedAt: new Date("2024-02-12"),
      },
    }),
  ])

  // Add project members
  await Promise.all([
    prisma.projectMember.create({
      data: {
        projectId: projects[0].id,
        userId: users[1].id,
        role: "Lead Developer",
        allocation: 60,
      },
    }),
    prisma.projectMember.create({
      data: {
        projectId: projects[0].id,
        userId: users[2].id,
        role: "Designer",
        allocation: 40,
      },
    }),
    prisma.projectMember.create({
      data: {
        projectId: projects[1].id,
        userId: users[1].id,
        role: "Lead Developer",
        allocation: 70,
      },
    }),
    prisma.projectMember.create({
      data: {
        projectId: projects[1].id,
        userId: users[2].id,
        role: "UI Designer",
        allocation: 30,
      },
    }),
  ])

  // Create earnings
  await Promise.all([
    prisma.earning.create({
      data: {
        userId: users[1].id,
        projectId: projects[0].id,
        amount: 9000,
        currency: "USD",
        type: "project",
        description: "Website redesign completion",
      },
    }),
    prisma.earning.create({
      data: {
        userId: users[2].id,
        projectId: projects[0].id,
        amount: 6000,
        currency: "USD",
        type: "project",
        description: "Design work for website redesign",
      },
    }),
    prisma.earning.create({
      data: {
        userId: users[1].id,
        projectId: projects[1].id,
        amount: 12000,
        currency: "USD",
        type: "project",
        description: "Mobile app development (partial)",
      },
    }),
  ])

  // Create payments
  await Promise.all([
    prisma.payment.create({
      data: {
        projectId: projects[0].id,
        userId: users[1].id,
        amount: 9000,
        currency: "USD",
        paymentMode: "BANK_TRANSFER",
        status: "COMPLETED",
        description: "Website redesign payment",
        transactionId: "TXN-001",
        paidAt: new Date("2024-03-20"),
      },
    }),
    prisma.payment.create({
      data: {
        projectId: projects[0].id,
        userId: users[2].id,
        amount: 6000,
        currency: "USD",
        paymentMode: "BANK_TRANSFER",
        status: "COMPLETED",
        description: "Design work payment",
        transactionId: "TXN-002",
        paidAt: new Date("2024-03-20"),
      },
    }),
  ])

  // Add user skills
  await Promise.all([
    prisma.userSkill.create({
      data: {
        userId: users[1].id,
        skillId: skills[0].id, // JavaScript
        level: "EXPERT",
      },
    }),
    prisma.userSkill.create({
      data: {
        userId: users[1].id,
        skillId: skills[1].id, // React
        level: "EXPERT",
      },
    }),
    prisma.userSkill.create({
      data: {
        userId: users[1].id,
        skillId: skills[2].id, // Node.js
        level: "ADVANCED",
      },
    }),
    prisma.userSkill.create({
      data: {
        userId: users[2].id,
        skillId: skills[3].id, // UI/UX Design
        level: "EXPERT",
      },
    }),
  ])

  console.log("Database seeded successfully!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
