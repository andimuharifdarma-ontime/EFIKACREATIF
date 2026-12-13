import { LoginPortalView } from "@/features/auth/components/LoginPortalView";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; firstLogin?: string }>;
}) {
  const { email, firstLogin } = await searchParams;
  return <LoginPortalView initialEmail={email} firstLogin={firstLogin === "1"} />;
}
