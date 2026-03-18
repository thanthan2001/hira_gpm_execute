import { AppConfig } from "../../../../config/env";
import { Logger } from "../../../../shared/contracts/logger.interface";
import { LoginXUseCase } from "../../application/login-x.usecase";

export async function runLoginXHandler(
  loginXUseCase: LoginXUseCase,
  config: AppConfig,
  logger: Logger,
): Promise<void> {
  const result = await loginXUseCase.execute({
    credentials: {
      username: config.xUsername,
      password: config.xPassword,
      twoFactorCode: config.xTwoFactorCode,
    },
  });

  if (!result.success) {
    logger.error("Automation task login-x ended with failure.", {
      message: result.message,
    });
    process.exitCode = 1;
    return;
  }

  logger.info("Automation task login-x completed.", {
    sessionId: result.sessionId,
  });
}
