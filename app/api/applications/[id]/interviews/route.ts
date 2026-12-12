import { NextResponse } from "next/server";
import { getApplicationById } from "@/lib/applications/store";
import { createInterview } from "@/lib/interviews/store";
import { validateInterview } from "@/lib/interviews/validation";
import { readJsonObject, stringField } from "@/lib/http";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  console.log("[api] GET /api/applications/[id]/interviews");
  const { id } = await params;

  try {
    const application = await getApplicationById(id);
    if (!application) {
      return NextResponse.json(
        { ok: false, error: "Application not found." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { ok: true, interviews: application.interviews },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load the interviews." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  console.log("[api] POST /api/applications/[id]/interviews");
  const { id } = await params;

  const parsed = await readJsonObject(request);
  if (!parsed.ok) {
    return parsed.response;
  }

  const result = validateInterview({
    stage: stringField(parsed.fields, "stage"),
    scheduledAt: stringField(parsed.fields, "scheduledAt"),
    notes: stringField(parsed.fields, "notes"),
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, errors: result.errors },
      { status: 400 }
    );
  }

  try {
    const interview = await createInterview(id, result.data);
    if (!interview) {
      return NextResponse.json(
        { ok: false, error: "Application not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, interview }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to save the interview." },
      { status: 500 }
    );
  }
}
