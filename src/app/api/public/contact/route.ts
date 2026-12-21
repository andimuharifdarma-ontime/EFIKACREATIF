import { NextResponse } from "next/server";
import { getPublicStudioContact } from "@/lib/db/studio-contact";

export const dynamic = "force-dynamic";

export async function GET() {
  const contact = await getPublicStudioContact();
  return NextResponse.json(contact, {
    headers: { "Cache-Control": "no-store" },
  });
}
