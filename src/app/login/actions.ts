"use server";

import { redirect } from "next/navigation";
import { LoginValidationError } from "@/application/auth/LoginUser";
import { container } from "@/di/container";
import { ApiError } from "@/infrastructure/http/httpClient";
import { AuthResponseFormatError } from "@/infrastructure/mappers/auth/authMapper";
import { setSessionCookies } from "@/infrastructure/auth/session";

export async function loginAction(
  _previousState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const identifier = formData.get("identifier");
  const password = formData.get("password");

  if (typeof identifier !== "string" || typeof password !== "string") {
    return { error: "Enter your email or username and password." };
  }

  try {
    const session = await container.loginUser.execute(identifier, password);
    await setSessionCookies(session);
  } catch (error) {
    if (error instanceof LoginValidationError || error instanceof ApiError) {
      return { error: error.message };
    }

    if (error instanceof AuthResponseFormatError) {
      return {
        error: "The login API response does not match the expected format.",
      };
    }

    throw error;
  }

  redirect(formData.get("next") === "account" ? "/account" : "/");
}
