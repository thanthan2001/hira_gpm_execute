import { AppConfig } from "../../config/env";
import { Logger } from "../../shared/contracts/logger.interface";
import { LoginXUseCase } from "./application/login-x.usecase";
import { HiraSdkLoginXGateway } from "./infrastructure/hira/hira-sdk-login-x.gateway";
import { runLoginXHandler } from "./interfaces/cli/run-login-x.handler";

export async function runLoginXFeature(config: AppConfig, logger: Logger): Promise<void> {
  const loginXGateway = new HiraSdkLoginXGateway(logger);
  const loginXUseCase = new LoginXUseCase(loginXGateway, logger);

  await runLoginXHandler(loginXUseCase, config, logger);
}
