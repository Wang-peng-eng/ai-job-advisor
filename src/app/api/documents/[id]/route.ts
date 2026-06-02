import { NextResponse } from "next/server";
import { removeDocument } from "@/lib/store";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  removeDocument(id);
  return NextResponse.json({ success: true });
}
