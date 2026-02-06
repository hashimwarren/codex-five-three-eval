import { redirect } from "next/navigation";

import { SignInForm } from "@/components/auth/sign-in-form";
import { getServerSession } from "@/lib/session";

export default async function SignInPage() {
  const session = await getServerSession();
  if (session) {
    redirect("/directory");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center px-6">
      <SignInForm />
    </main>
  );
}
