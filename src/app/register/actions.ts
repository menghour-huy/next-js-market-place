"use server";

import { redirect } from "next/navigation";
import { RegistrationValidationError } from "@/application/auth/RegisterUser";
import { LoginValidationError } from "@/application/auth/LoginUser";
import { container } from "@/di/container";
import { setSessionCookies } from "@/infrastructure/auth/session";
import { ApiError } from "@/infrastructure/http/httpClient";
import { AuthResponseFormatError } from "@/infrastructure/mappers/auth/authMapper";

export type RegistrationState = { error: string | null; registered: boolean };

export async function registerAction(
  _previousState: RegistrationState,
  formData: FormData,
): Promise<RegistrationState> {
  const fullName = formData.get("fullName");
  const username = formData.get("username");
  const email = formData.get("email");
  const password = formData.get("password");
  const confirmPassword = formData.get("confirmPassword");

  if (
    typeof fullName !== "string" || typeof username !== "string" ||
    typeof email !== "string" || typeof password !== "string" ||
    typeof confirmPassword !== "string"
  ) {
    return { error: "Complete all fields.", registered: false };
  }

  try {
    await container.registerUser.execute({ fullName, username, email, password, confirmPassword });
  } catch (error) {
    if (error instanceof RegistrationValidationError || error instanceof ApiError) {
      return { error: error.message, registered: false };
    }
    throw error;
  }

  try {
    const session = await container.loginUser.execute(email, password);
    await setSessionCookies(session);
  } catch (error) {
    if (error instanceof ApiError || error instanceof LoginValidationError || error instanceof AuthResponseFormatError) {
      console.error("[register] Account created, but automatic sign-in failed:", error);
      return {
        error: "Your account was created, but automatic sign-in failed. Please sign in.",
        registered: true,
      };
    }
    throw error;
  }

  redirect(formData.get("next") === "account" ? "/account" : "/");
}
