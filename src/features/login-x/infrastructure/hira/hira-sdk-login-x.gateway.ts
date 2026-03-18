import * as HiraCoreSdk from "@hira-core/sdk";
import { Logger } from "../../../../shared/contracts/logger.interface";
import { LoginResult } from "../../domain/entities/login-result";
import { XCredentials } from "../../domain/entities/x-credentials";
import { LoginXGateway } from "../../domain/interfaces/login-x.gateway";

export class HiraSdkLoginXGateway implements LoginXGateway {
  private readonly sdkNamespace: typeof HiraCoreSdk;

  constructor(private readonly logger: Logger) {
    this.sdkNamespace = HiraCoreSdk;
  }

  async login(credentials: XCredentials): Promise<LoginResult> {
    this.logger.info("Running login flow with Hira SDK adapter.");

    try {
      // TODO: Replace this mock flow with a real Hira SDK login integration.
      void this.sdkNamespace;

      return {
        success: true,
        sessionId: `x-session-${Date.now()}`,
        message: `Logged in as ${credentials.username}`,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown login error";

      return {
        success: false,
        message: errorMessage,
      };
    }
  }
}
