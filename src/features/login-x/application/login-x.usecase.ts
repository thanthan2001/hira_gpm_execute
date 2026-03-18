import { Logger } from "../../../shared/contracts/logger.interface";
import { LoginResult } from "../domain/entities/login-result";
import { XCredentials } from "../domain/entities/x-credentials";
import { LoginXGateway } from "../domain/interfaces/login-x.gateway";

export interface LoginXUseCaseInput {
  credentials: XCredentials;
}

export class LoginXUseCase {
  constructor(
    private readonly loginXGateway: LoginXGateway,
    private readonly logger: Logger,
  ) {}

  async execute(input: LoginXUseCaseInput): Promise<LoginResult> {
    this.logger.info("Starting login-x automation use case.", {
      username: input.credentials.username,
    });

    const result = await this.loginXGateway.login(input.credentials);

    if (!result.success) {
      this.logger.error("Login-x automation failed.", { message: result.message });
      return result;
    }

    this.logger.info("Login-x automation succeeded.", {
      sessionId: result.sessionId,
    });

    return result;
  }
}
