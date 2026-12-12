import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  ApplicationStatus,
  PrismaClient,
} from "../lib/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env and configure it."
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  await prisma.interview.deleteMany();
  await prisma.application.deleteMany();
  await prisma.company.deleteMany();

  await prisma.company.create({
    data: {
      name: "Acme Corp",
      industry: "Technology",
      applications: {
        create: [
          {
            role: "Frontend Engineer",
            status: ApplicationStatus.Offer,
            appliedDate: new Date("2026-11-02"),
            notes: "Referred by a former teammate.",
            interviews: {
              create: [
                {
                  stage: "Phone screen",
                  scheduledAt: new Date("2026-11-10T15:00Z"),
                  notes: "Recruiter call, 30 minutes.",
                },
                {
                  stage: "Technical interview",
                  scheduledAt: new Date("2026-11-18T10:00Z"),
                  notes: "React + take-home discussion.",
                },
                {
                  stage: "Final onsite",
                  scheduledAt: new Date("2026-12-01T09:30Z"),
                  notes: "Met the whole team. Went well.",
                },
              ],
            },
          },
          {
            role: "Platform Engineer",
            status: ApplicationStatus.Rejected,
            appliedDate: new Date("2026-10-20"),
            notes: "Wanted more infra experience.",
          },
        ],
      },
    },
  });

  await prisma.company.create({
    data: {
      name: "Globex Industries",
      industry: "Manufacturing",
      applications: {
        create: [
          {
            role: "Full Stack Developer",
            status: ApplicationStatus.Interviewing,
            appliedDate: new Date("2026-11-14"),
            notes: "",
            interviews: {
              create: [
                {
                  stage: "Phone screen",
                  scheduledAt: new Date("2026-11-20T16:30Z"),
                  notes: "Hiring manager, very positive.",
                },
                {
                  stage: "Take-home review",
                  scheduledAt: new Date("2026-12-08T13:00Z"),
                  notes: "",
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.company.create({
    data: {
      name: "Initech",
      industry: "Software",
      applications: {
        create: [
          {
            role: "Junior Web Developer",
            status: ApplicationStatus.Applied,
            appliedDate: new Date("2026-12-05"),
            notes: "Found on the careers page.",
          },
          {
            role: "QA Automation Intern",
            status: ApplicationStatus.Wishlist,
            appliedDate: new Date("2026-12-07"),
            notes: "Apply after finals week.",
          },
        ],
      },
    },
  });

  console.log(
    "Seed complete: 3 companies, 5 applications, 5 interviews."
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
