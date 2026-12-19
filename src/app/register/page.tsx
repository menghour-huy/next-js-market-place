import { Suspense } from "react";
import { AuthShell } from "../components/AuthShell";
import { RegisterForm } from "./RegisterForm";

async function RegisterFormWithDestination({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return <RegisterForm next={next} />;
}

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <AuthShell eyebrow="Join the community" title="Make yourself at home" description="Create an account to start discovering more of what you love.">
      <Suspense fallback={<p className="mt-8 text-sm text-slate-600">Loading registration...</p>}>
        <RegisterFormWithDestination searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
