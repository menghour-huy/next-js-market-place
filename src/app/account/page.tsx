import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/infrastructure/auth/session";
import { LogoutButton } from "../components/LogoutButton";

async function AccountDetails() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=account");
  }

  return (
    <>
      <h1 className="mt-8 text-3xl font-black text-slate-900">Your account</h1>
      <p className="mt-4 text-slate-700">Signed in as {user.name}</p>
      <p className="mt-1 text-sm text-slate-500">{user.email}</p>
      <div className="mt-8">
        <LogoutButton className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60" />
      </div>
    </>
  );
}

export default function AccountPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5f2] px-6 py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10">
        <Link href="/" className="text-sm font-semibold text-orange-700 hover:text-orange-800">
          &larr; Back to MarketHub
        </Link>
        <Suspense fallback={<p className="mt-8 text-sm text-slate-600">Loading account...</p>}>
          <AccountDetails />
        </Suspense>
      </section>
    </main>
  );
}
