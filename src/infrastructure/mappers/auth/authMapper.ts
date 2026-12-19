import type { AuthSession } from "../../../domain/auth/AuthSession";
import type { AuthResponseDto } from "../../dtos/AuthResponseDto";

export class AuthResponseFormatError extends Error {
  constructor() {
    super(
      "The login API returned an unexpected response.",
    );
    this.name = "AuthResponseFormatError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function mapAuthResponse(response: unknown): AuthSession {
  if (!isRecord(response)) {
    throw new AuthResponseFormatError();
  }

  if ("success" in response && (response.success !== true || !isRecord(response.data))) {
    throw new AuthResponseFormatError();
  }

  const data = response.success === true && isRecord(response.data)
    ? response.data
    : response;
  const accessToken = data.accessToken ?? data.token;
  const refreshToken = data.refreshToken;
  const user = isRecord(data.user)
    ? data.user
    : { id: data.userId, name: data.fullName, email: data.email };

  if (
    typeof accessToken !== "string" ||
    accessToken.length === 0 ||
    (refreshToken !== undefined && (typeof refreshToken !== "string" || refreshToken.length === 0)) ||
    (typeof user.id !== "string" && typeof user.id !== "number") ||
    typeof user.name !== "string" ||
    typeof user.email !== "string"
  ) {
    throw new AuthResponseFormatError();
  }

  const dto: AuthResponseDto = {
    accessToken,
    user: {
      id: String(user.id),
      name: user.name,
      email: user.email,
    },
  };

  return {
    accessToken: dto.accessToken,
    ...(typeof refreshToken === "string" ? { refreshToken } : {}),
    user: {
      ...dto.user,
      id: String(dto.user.id),
    },
  };
}