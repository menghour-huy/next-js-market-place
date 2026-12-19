import type { AuthRepository } from "../../domain/auth/AuthRepository";
import type { AuthSession } from "../../domain/auth/AuthSession";

export class LoginValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LoginValidationError";
  }
}

export class LoginUser {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(emailOrUsername: string, password: string): Promise<AuthSession> {
    const identifier = emailOrUsername.trim();

    if (!identifier) {
      throw new LoginValidationError("Enter your email address or username.");
    }

    if (password.length === 0) {
      throw new LoginValidationError("Enter your password.");
    }

    return this.authRepository.login(identifier, password);
  }
}