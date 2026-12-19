import Link from "next/link";
import type { ReactNode } from "react";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5f2] px-4 py-8 text-slate-900 sm:px-6 sm:py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white bg-white shadow-[0_24px_80px_rgba(15,23,42,0.10)] lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -left-20 top-28 h-64 w-64 rounded-full bg-orange-500/30 blur-3xl" />
          <div className="absolute -bottom-16 right-0 h-72 w-72 rounded-full bg-rose-500/25 blur-3xl" />
          <Link href="/" className="relative flex w-fit items-center gap-3 text-lg font-bold">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500">M</span>
            MarketHub
          </Link>
          <div className="relative py-20">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-orange-300">A better kind of marketplace</p>
            <h2 className="mt-5 text-4xl font-black leading-tight tracking-tight">Good things are waiting to be discovered.</h2>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">Find your next favorite thing, connect with independent sellers, and make every discovery yours.</p>
          </div>
          <p className="relative text-xs text-slate-400">Made for curious shoppers and creative sellers.</p>
        </aside>
        <section className="px-6 py-8 sm:px-12 sm:py-12">
          <Link href="/" className="text-sm font-semibold text-slate-500 transition hover:text-orange-700">
            &larr; Back to MarketHub
          </Link>
          <div className="mt-9">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-700">{eyebrow}</p>
            <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
          </div>
          {children}
        </section>
      </div>
    </main>
  );
}
