import apiClient from "../api";
import type { OscarNomineeList } from "./types";

export class OscarService {
  static async getNominees() {
    const { data } = await apiClient.get<OscarNomineeList>("/oscar/nominees");
    return data;
  }

  static async removePrediction(category: string) {
    await apiClient.delete(`/oscar-predictions/${category}`);
  }
}
