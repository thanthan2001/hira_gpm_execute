import { LoginResult } from "../entities/login-result";
import { XCredentials } from "../entities/x-credentials";

export interface LoginXGateway {
  login(credentials: XCredentials): Promise<LoginResult>;
}
