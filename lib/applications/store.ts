import { Prisma } from "../generated/prisma/client";
import { prisma } from "../prisma";
import {
  serializeInterview,
  type Interview,
  type InterviewRow,
} from "../interviews/store";
import type { ApplicationData, ApplicationStatus } from "./validation";

export type ApplicationCompany = {
  id: string;
  name: string;
  industry: string | null;
};

export type Application = {
  id: string;
  company: ApplicationCompany;
  role: string;
  status: ApplicationStatus;
  appliedDate: string;
  notes: string;
  createdAt: string;
  interviews: Interview[];
};

type ApplicationRow = {
  id: string;
  role: string;
  status: ApplicationStatus;
  appliedDate: Date;
  notes: string;
  createdAt: Date;
  company: {
    id: string;
    name: string;
    industry: string | null;
  };
  interviews: InterviewRow[];
};

const applicationInclude = {
  company: true,
  interviews: { orderBy: { scheduledAt: "asc" as const } },
};

function toIsoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function toSerializable(application: ApplicationRow): Application {
  return {
    id: application.id,
    company: {
      id: application.company.id,
      name: application.company.name,
      industry: application.company.industry,
    },
    role: application.role,
    status: application.status,
    appliedDate: toIsoDate(application.appliedDate),
    notes: application.notes,
    createdAt: application.createdAt.toISOString(),
    interviews: application.interviews.map(serializeInterview),
  };
}

function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025"
  );
}

async function findOrCreateCompany(name: string) {
  const existing = await prisma.company.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });
  if (existing) {
    return existing;
  }
  return prisma.company.create({ data: { name } });
}

export async function createApplication(
  data: ApplicationData
): Promise<Application> {
  const company = await findOrCreateCompany(data.company);
  const created = await prisma.application.create({
    data: {
      companyId: company.id,
      role: data.role,
      status: data.status,
      appliedDate: new Date(`${data.appliedDate}T00:00:00Z`),
      notes: data.notes,
    },
    include: applicationInclude,
  });
  return toSerializable(created);
}

export async function getAllApplications(): Promise<Application[]> {
  const applications = await prisma.application.findMany({
    include: applicationInclude,
    orderBy: { createdAt: "desc" },
  });
  return applications.map(toSerializable);
}

export async function getApplicationById(
  id: string
): Promise<Application | undefined> {
  const application = await prisma.application.findUnique({
    where: { id },
    include: applicationInclude,
  });
  return application ? toSerializable(application) : undefined;
}

export async function updateApplication(
  id: string,
  data: ApplicationData
): Promise<Application | undefined> {
  const company = await findOrCreateCompany(data.company);
  try {
    const updated = await prisma.application.update({
      where: { id },
      data: {
        companyId: company.id,
        role: data.role,
        status: data.status,
        appliedDate: new Date(`${data.appliedDate}T00:00:00Z`),
        notes: data.notes,
      },
      include: applicationInclude,
    });
    return toSerializable(updated);
  } catch (error) {
    if (isRecordNotFound(error)) {
      return undefined;
    }
    throw error;
  }
}

export async function deleteApplication(id: string): Promise<boolean> {
  try {
    await prisma.application.delete({ where: { id } });
    return true;
  } catch (error) {
    if (isRecordNotFound(error)) {
      return false;
    }
    throw error;
  }
}
