"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE } from "@/infrastructure/auth/session";
import { ApiError, postJson } from "@/infrastructure/http/httpClient";

export async function logoutAction(): Promise<{ error: string | null }> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  if (accessToken || refreshToken) {
    try {
      await postJson(
        process.env.API_LOGOUT_PATH ?? "/api/auth/logout",
        { refreshToken: refreshToken ?? null },
        accessToken,
      );
    } catch (error) {
      if (error instanceof ApiError) {
        return { error: `Could not log out: ${error.message}` };
      }
      throw error;
    }
  }

  cookieStore.delete(ACCESS_TOKEN_COOKIE);
  cookieStore.delete(REFRESH_TOKEN_COOKIE);
  redirect("/");
}
