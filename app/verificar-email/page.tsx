import { VerifyEmailForm } from "@/components/auth/verify-email-form";

/** Reached after sign-up, or after logging in with an unverified e-mail. */
export default async function VerifyEmail({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const { email } = await searchParams;
  return <VerifyEmailForm email={typeof email === "string" ? email.trim() : ""} />;
}
