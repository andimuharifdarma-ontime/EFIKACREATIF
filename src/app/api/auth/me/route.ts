import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/rbac";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.userId,
      email: session.email,
      fullName: session.fullName,
      role: session.role,
      mustChangePassword: session.mustChangePassword,
    },
  });
}
