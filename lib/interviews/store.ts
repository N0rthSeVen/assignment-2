import { Prisma } from "../generated/prisma/client";
import { prisma } from "../prisma";
import { parseScheduledAt } from "./validation";
import type { InterviewData } from "./validation";

export type Interview = {
  id: string;
  applicationId: string;
  stage: string;
  scheduledAt: string;
  notes: string;
  createdAt: string;
};

export type InterviewRow = {
  id: string;
  applicationId: string;
  stage: string;
  scheduledAt: Date;
  notes: string;
  createdAt: Date;
};

export function serializeInterview(interview: InterviewRow): Interview {
  return {
    id: interview.id,
    applicationId: interview.applicationId,
    stage: interview.stage,
    scheduledAt: interview.scheduledAt.toISOString(),
    notes: interview.notes,
    createdAt: interview.createdAt.toISOString(),
  };
}

function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025"
  );
}

async function applicationExists(id: string): Promise<boolean> {
  const count = await prisma.application.count({ where: { id } });
  return count > 0;
}

export async function createInterview(
  applicationId: string,
  data: InterviewData
): Promise<Interview | undefined> {
  if (!(await applicationExists(applicationId))) {
    return undefined;
  }
  try {
    const created = await prisma.interview.create({
      data: {
        applicationId,
        stage: data.stage,
        scheduledAt: parseScheduledAt(data.scheduledAt),
        notes: data.notes,
      },
    });
    return serializeInterview(created);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return undefined;
    }
    throw error;
  }
}

export async function deleteInterview(id: string): Promise<boolean> {
  try {
    await prisma.interview.delete({ where: { id } });
    return true;
  } catch (error) {
    if (isRecordNotFound(error)) {
      return false;
    }
    throw error;
  }
}
