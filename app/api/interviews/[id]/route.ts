import { NextResponse } from "next/server";
import { deleteInterview } from "@/lib/interviews/store";

type RouteParams = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: RouteParams) {
  console.log("[api] DELETE /api/interviews/[id]");
  const { id } = await params;

  try {
    const deleted = await deleteInterview(id);
    if (!deleted) {
      return NextResponse.json(
        { ok: false, error: "Interview not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to delete the interview." },
      { status: 500 }
    );
  }
}
