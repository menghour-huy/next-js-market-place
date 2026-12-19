
import { AuthHttpRepository } from "@/infrastructure/repositories/auth/AuthHttpRepository";
import { LoginUser } from "@/application/auth/LoginUser";
import { RegisterUser } from "@/application/auth/RegisterUser";

const authRepository = new AuthHttpRepository();

export const container = {
  loginUser: new LoginUser(authRepository),
  registerUser: new RegisterUser(authRepository),
};