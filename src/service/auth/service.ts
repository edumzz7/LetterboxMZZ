import apiClient from "../api";
import type { Account } from "./types";

export class AuthService {
  static async getAccount() {
    const { data } = await apiClient.get<Account>("/auth/me");
    return data;
  }

  static async changeEmail(email: string, currentPassword: string) {
    await apiClient.patch("/auth/email", { email, currentPassword });
  }
}
