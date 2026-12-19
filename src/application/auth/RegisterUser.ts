import type { AuthRepository } from "../../domain/auth/AuthRepository";

export class RegistrationValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistrationValidationError";
  }
}

export class RegisterUser {
  constructor(private readonly authRepository: AuthRepository) {}

  async execute(details: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): Promise<void> {
    const fullName = details.fullName.trim();
    const username = details.username.trim();
    const email = details.email.trim();

    if (!fullName || fullName.length > 200) {
      throw new RegistrationValidationError("Enter your name (up to 200 characters).");
    }
    if (username.length < 3 || username.length > 50) {
      throw new RegistrationValidationError("Your username must be between 3 and 50 characters.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new RegistrationValidationError("Enter a valid email address.");
    }
    if (details.password.length < 8) {
      throw new RegistrationValidationError("Your password must be at least 8 characters.");
    }
    if (details.password !== details.confirmPassword) {
      throw new RegistrationValidationError("Your passwords do not match.");
    }

    await this.authRepository.register({ fullName, username, email, password: details.password });
  }
}
