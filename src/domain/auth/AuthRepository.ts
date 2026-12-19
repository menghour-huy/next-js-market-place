import type { AuthSession } from "./AuthSession";

export interface AuthRepository {
  login(emailOrUsername: string, password: string): Promise<AuthSession>;
  register(details: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }): Promise<void>;
}