import { ViewYouTubeUseCase } from "../../application/view-youtube.usecase";
import { AppConfig } from "@config/env";
import { Logger } from "@shared/contracts/logger.interface";
import { Config } from '../../config';
import { IScriptContext, BrowserUtils } from '@hira-core/sdk';

export async function runYouTubeViewHandler(
  viewYouTubeUseCase: ViewYouTubeUseCase,
  appConfig: AppConfig,
  context: IScriptContext<Config>,
  logger: Logger,
): Promise<void> {
  const browserUtils = new BrowserUtils(context); // Instantiate BrowserUtils directly
  try {
    await viewYouTubeUseCase.execute({
      minViewDuration: context.globalInput.minViewDuration,
      maxViewDuration: context.globalInput.maxViewDuration,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error during YouTube view";
    logger.error("YouTube view automation failed.", { message });
    process.exitCode = 1;
    await browserUtils.writeOutput('status', 'FAILED');
    await browserUtils.writeOutput('videoTitle', message);
  }
}
