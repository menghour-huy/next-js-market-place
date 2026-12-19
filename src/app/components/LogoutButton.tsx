"use client";

import { useActionState } from "react";
import { logoutAction } from "../actions";

export function LogoutButton({ className }: { className: string }) {
  const [state, action, pending] = useActionState(logoutAction, { error: null });

  return (
    <form action={action} className="flex flex-col items-start gap-2">
      <button type="submit" disabled={pending} className={className}>
        {pending ? "Logging out..." : "Log out"}
      </button>
      {state.error && <p role="alert" className="max-w-64 text-xs text-red-700">{state.error}</p>}
    </form>
  );
}
