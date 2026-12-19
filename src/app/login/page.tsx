import { Suspense } from "react";
import { AuthShell } from "../components/AuthShell";
import { LoginForm } from "./LoginForm";

async function LoginFormWithDestination({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return <LoginForm next={next} />;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell eyebrow="Welcome back" title="Sign in to your account" description="Your next great find is just a sign-in away.">
      <Suspense fallback={<p className="mt-8 text-sm text-slate-600">Loading sign in...</p>}>
        <LoginFormWithDestination searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
