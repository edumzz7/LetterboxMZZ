export interface Account {
  id: string;
  username: string;
  /** `null` quando a conta ainda não tem e-mail. */
  email: string | null;
}
