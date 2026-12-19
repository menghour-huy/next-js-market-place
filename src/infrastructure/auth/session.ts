import { cookies } from "next/headers";
import type { User } from "@/domain/auth/User";
import type { AuthSession } from "@/domain/auth/AuthSession";
import { ApiError, getJson } from "@/infrastructure/http/httpClient";

export const ACCESS_TOKEN_COOKIE = "marketplace_access_token";
export const REFRESH_TOKEN_COOKIE = "marketplace_refresh_token";

export async function setSessionCookies(session: AuthSession): Promise<void> {
  const cookieStore = await cookies();
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
  cookieStore.set(ACCESS_TOKEN_COOKIE, session.accessToken, options);
  if (session.refreshToken) {
    cookieStore.set(REFRESH_TOKEN_COOKIE, session.refreshToken, options);
  } else {
    cookieStore.delete(REFRESH_TOKEN_COOKIE);
  }
}

function getSubject(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch (error) {
    if (error instanceof SyntaxError) {
      return null;
    }
    throw error;
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("sub" in payload) ||
    typeof payload.sub !== "string" ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(payload.sub)
  ) {
    return null;
  }

  return payload.sub;
}

export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(ACCESS_TOKEN_COOKIE)?.value;
  if (!token) {
    return null;
  }

  // The subject selects the profile; only the API can authenticate the token.
  const subject = getSubject(token);
  if (!subject) {
    return null;
  }

  let response: unknown;
  try {
    response = await getJson(`/api/user/${subject}`, token);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return null;
    }
    throw error;
  }

  if (
    typeof response !== "object" ||
    response === null ||
    !("success" in response) ||
    response.success !== true ||
    !("data" in response) ||
    typeof response.data !== "object" ||
    response.data === null
  ) {
    throw new ApiError("The API returned an invalid user profile.");
  }

  const profile = response.data;
  if (
    !("id" in profile) ||
    typeof profile.id !== "string" ||
    profile.id.toLowerCase() !== subject.toLowerCase() ||
    !("fullName" in profile) ||
    typeof profile.fullName !== "string" ||
    !("primaryEmail" in profile) ||
    typeof profile.primaryEmail !== "string"
  ) {
    throw new ApiError("The API returned an invalid user profile.");
  }

  return { id: profile.id, name: profile.fullName, email: profile.primaryEmail };
}
