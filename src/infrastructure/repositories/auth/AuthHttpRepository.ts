import type { AuthRepository } from "../../../domain/auth/AuthRepository";
import type { AuthSession } from "../../../domain/auth/AuthSession";
import { mapAuthResponse } from "../../mappers/auth/authMapper";
import { ApiError, postJson } from "../../http/httpClient";

export class AuthHttpRepository implements AuthRepository {
  async login(emailOrUsername: string, password: string): Promise<AuthSession> {
    const path = process.env.API_LOGIN_PATH ?? "/api/auth/login";
    const response = await postJson(path, { emailOrUsername, password });

    return mapAuthResponse(response);
  }

  async register(details: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }): Promise<void> {
    const path = process.env.API_REGISTER_PATH ?? "/api/auth/register";
    const response = await postJson(path, details);

    if (
      typeof response !== "object" || response === null ||
      !("success" in response) || response.success !== true ||
      !("data" in response) || typeof response.data !== "object" ||
      response.data === null || !("userId" in response.data) ||
      typeof response.data.userId !== "string" || !response.data.userId
    ) {
      throw new ApiError("The registration API returned an unexpected response.");
    }
  }
}