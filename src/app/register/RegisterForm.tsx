"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "./actions";

const fieldClass = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100";
const labelClass = "mb-2 block text-sm font-medium text-slate-700";

export function RegisterForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(registerAction, { error: null, registered: false });
  const loginUrl = next === "account" ? "/login?next=account" : "/login";

  if (state.registered) {
    return (
      <div className="mt-8 space-y-4">
        <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{state.error}</p>
        <Link href={loginUrl} className="inline-flex rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="mt-8 space-y-4">
      {next === "account" && <input type="hidden" name="next" value="account" />}
      <div>
        <label htmlFor="fullName" className={labelClass}>Full name</label>
        <input id="fullName" name="fullName" autoComplete="name" required maxLength={200} className={fieldClass} placeholder="Your full name" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="username" className={labelClass}>Username</label>
          <input id="username" name="username" autoComplete="username" required minLength={3} maxLength={50} className={fieldClass} placeholder="Choose a username" />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className={fieldClass} placeholder="you@example.com" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="password" className={labelClass}>Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} placeholder="At least 8 characters" aria-describedby="password-hint" />
        </div>
        <div>
          <label htmlFor="confirmPassword" className={labelClass}>Confirm password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} className={fieldClass} placeholder="Repeat password" />
        </div>
      </div>
      <p id="password-hint" className="text-xs leading-5 text-slate-500">Use at least 8 characters, including uppercase and lowercase letters and a number.</p>
      {state.error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}
      <button type="submit" disabled={pending} className="w-full rounded-xl bg-slate-950 px-4 py-3.5 font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Creating account..." : "Create account"}
      </button>
      <p className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href={loginUrl} className="font-semibold text-orange-700 hover:text-orange-800">Sign in</Link>
      </p>
    </form>
  );
}
