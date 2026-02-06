import { randomUUID } from "node:crypto";

import { hashPassword } from "better-auth/crypto";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const HR_USER = {
  email: "hr.manager@company.com",
  name: "Morgan Reyes",
  role: "HR_MANAGER",
  image: "https://i.pravatar.cc/300?img=68",
  password: "Password123!",
};

const EMPLOYEE_USER = {
  email: "nora.ellis@company.com",
  name: "Nora Ellis",
  role: "EMPLOYEE",
  image: "https://i.pravatar.cc/300?img=32",
  password: "Password123!",
};

const EXECUTIVES = [
  {
    firstName: "Avery",
    lastName: "Shaw",
    title: "Chief Executive Officer",
    department: "Executive",
    email: "avery.shaw@company.com",
    location: "New York, NY",
    bio: "Leads company strategy and long-term growth initiatives.",
    photoId: 11,
    reports: [
      {
        firstName: "Nora",
        lastName: "Ellis",
        title: "Senior Product Manager",
        department: "Product",
        email: "nora.ellis@company.com",
        location: "New York, NY",
      },
      {
        firstName: "Caleb",
        lastName: "Morris",
        title: "Principal Engineer",
        department: "Engineering",
        email: "caleb.morris@company.com",
        location: "Austin, TX",
      },
      {
        firstName: "Priya",
        lastName: "Nair",
        title: "Director of Operations",
        department: "Operations",
        email: "priya.nair@company.com",
        location: "Chicago, IL",
      },
      {
        firstName: "Ethan",
        lastName: "Cole",
        title: "Director of Analytics",
        department: "Data",
        email: "ethan.cole@company.com",
        location: "Seattle, WA",
      },
      {
        firstName: "Maya",
        lastName: "Bennett",
        title: "Head of Brand",
        department: "Marketing",
        email: "maya.bennett@company.com",
        location: "Boston, MA",
      },
    ],
  },
  {
    firstName: "Lena",
    lastName: "Patel",
    title: "Chief Financial Officer",
    department: "Executive",
    email: "lena.patel@company.com",
    location: "New York, NY",
    bio: "Oversees financial planning, forecasting, and capital strategy.",
    photoId: 12,
    reports: [
      {
        firstName: "Jason",
        lastName: "Wu",
        title: "Senior Finance Manager",
        department: "Finance",
        email: "jason.wu@company.com",
        location: "New York, NY",
      },
      {
        firstName: "Elena",
        lastName: "Garcia",
        title: "Controller",
        department: "Finance",
        email: "elena.garcia@company.com",
        location: "Miami, FL",
      },
      {
        firstName: "Ravi",
        lastName: "Kapoor",
        title: "FP&A Lead",
        department: "Finance",
        email: "ravi.kapoor@company.com",
        location: "Dallas, TX",
      },
      {
        firstName: "Tessa",
        lastName: "King",
        title: "Payroll Manager",
        department: "Finance",
        email: "tessa.king@company.com",
        location: "Phoenix, AZ",
      },
      {
        firstName: "Omar",
        lastName: "Hassan",
        title: "Procurement Lead",
        department: "Finance",
        email: "omar.hassan@company.com",
        location: "Denver, CO",
      },
    ],
  },
  {
    firstName: "Diego",
    lastName: "Romero",
    title: "Chief Technology Officer",
    department: "Executive",
    email: "diego.romero@company.com",
    location: "San Francisco, CA",
    bio: "Drives platform architecture, reliability, and engineering velocity.",
    photoId: 13,
    reports: [
      {
        firstName: "Hannah",
        lastName: "Brooks",
        title: "Engineering Manager",
        department: "Engineering",
        email: "hannah.brooks@company.com",
        location: "San Francisco, CA",
      },
      {
        firstName: "Noah",
        lastName: "Kim",
        title: "Staff Backend Engineer",
        department: "Engineering",
        email: "noah.kim@company.com",
        location: "Portland, OR",
      },
      {
        firstName: "Ivy",
        lastName: "Lopez",
        title: "Site Reliability Lead",
        department: "Engineering",
        email: "ivy.lopez@company.com",
        location: "Salt Lake City, UT",
      },
      {
        firstName: "Marcus",
        lastName: "Hill",
        title: "Security Architect",
        department: "Security",
        email: "marcus.hill@company.com",
        location: "Raleigh, NC",
      },
      {
        firstName: "Anika",
        lastName: "Soto",
        title: "Developer Experience Lead",
        department: "Engineering",
        email: "anika.soto@company.com",
        location: "San Diego, CA",
      },
    ],
  },
  {
    firstName: "Grace",
    lastName: "Okafor",
    title: "Chief People Officer",
    department: "Executive",
    email: "grace.okafor@company.com",
    location: "Atlanta, GA",
    bio: "Leads people strategy, talent development, and workplace culture.",
    photoId: 14,
    reports: [
      {
        firstName: "Sofia",
        lastName: "Turner",
        title: "Talent Acquisition Director",
        department: "People",
        email: "sofia.turner@company.com",
        location: "Atlanta, GA",
      },
      {
        firstName: "Liam",
        lastName: "Price",
        title: "HR Business Partner",
        department: "People",
        email: "liam.price@company.com",
        location: "Nashville, TN",
      },
      {
        firstName: "Jade",
        lastName: "Nguyen",
        title: "Learning & Development Lead",
        department: "People",
        email: "jade.nguyen@company.com",
        location: "Orlando, FL",
      },
      {
        firstName: "Victor",
        lastName: "Reed",
        title: "Compensation Analyst",
        department: "People",
        email: "victor.reed@company.com",
        location: "Charlotte, NC",
      },
      {
        firstName: "Alicia",
        lastName: "Chen",
        title: "Employee Relations Manager",
        department: "People",
        email: "alicia.chen@company.com",
        location: "Washington, DC",
      },
    ],
  },
  {
    firstName: "Malcolm",
    lastName: "Reed",
    title: "Chief Revenue Officer",
    department: "Executive",
    email: "malcolm.reed@company.com",
    location: "Los Angeles, CA",
    bio: "Owns go-to-market strategy and revenue growth across regions.",
    photoId: 15,
    reports: [
      {
        firstName: "Brandon",
        lastName: "Foster",
        title: "Regional Sales Director",
        department: "Sales",
        email: "brandon.foster@company.com",
        location: "Los Angeles, CA",
      },
      {
        firstName: "Kiara",
        lastName: "Diaz",
        title: "Enterprise Account Executive",
        department: "Sales",
        email: "kiara.diaz@company.com",
        location: "Las Vegas, NV",
      },
      {
        firstName: "Sam",
        lastName: "Whitman",
        title: "Customer Success Director",
        department: "Customer Success",
        email: "sam.whitman@company.com",
        location: "Boise, ID",
      },
      {
        firstName: "Leah",
        lastName: "Parker",
        title: "Revenue Operations Lead",
        department: "Revenue Operations",
        email: "leah.parker@company.com",
        location: "Minneapolis, MN",
      },
      {
        firstName: "Arjun",
        lastName: "Mehta",
        title: "Partnerships Manager",
        department: "Partnerships",
        email: "arjun.mehta@company.com",
        location: "Houston, TX",
      },
    ],
  },
];

async function upsertAuthUser({ email, name, role, image, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  const passwordHash = await hashPassword(password);

  const user =
    existing ??
    (await prisma.user.create({
      data: {
        id: randomUUID(),
        email,
        name,
        emailVerified: true,
        image,
        role,
      },
    }));

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name,
      emailVerified: true,
      image,
      role,
    },
  });

  await prisma.account.deleteMany({
    where: {
      userId: user.id,
      providerId: "credential",
    },
  });

  await prisma.account.create({
    data: {
      id: randomUUID(),
      accountId: user.id,
      providerId: "credential",
      userId: user.id,
      password: passwordHash,
    },
  });

  return user;
}

async function main() {
  const hrUser = await upsertAuthUser(HR_USER);
  const employeeUser = await upsertAuthUser(EMPLOYEE_USER);

  await prisma.directoryListing.deleteMany();

  const executiveIdsByEmail = new Map();

  for (const executive of EXECUTIVES) {
    const created = await prisma.directoryListing.create({
      data: {
        firstName: executive.firstName,
        lastName: executive.lastName,
        title: executive.title,
        department: executive.department,
        email: executive.email,
        location: executive.location,
        bio: executive.bio,
        profilePhotoUrl: `https://i.pravatar.cc/300?img=${executive.photoId}`,
        isExecutive: true,
      },
    });

    executiveIdsByEmail.set(executive.email, created.id);
  }

  let reportPhotoId = 31;
  for (const executive of EXECUTIVES) {
    const managerId = executiveIdsByEmail.get(executive.email);

    for (const report of executive.reports) {
      await prisma.directoryListing.create({
        data: {
          firstName: report.firstName,
          lastName: report.lastName,
          title: report.title,
          department: report.department,
          email: report.email,
          location: report.location,
          bio: `Works with ${executive.firstName} ${executive.lastName} to deliver strategic initiatives.`,
          profilePhotoUrl: `https://i.pravatar.cc/300?img=${reportPhotoId}`,
          managerId,
          userId: report.email === employeeUser.email ? employeeUser.id : null,
        },
      });

      reportPhotoId += 1;
    }
  }

  console.log("Seed complete.");
  console.log(`HR manager login: ${HR_USER.email} / ${HR_USER.password}`);
  console.log(`Employee login: ${EMPLOYEE_USER.email} / ${EMPLOYEE_USER.password}`);
  console.log(`HR manager user id: ${hrUser.id}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
