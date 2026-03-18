export * from './application/view-youtube.usecase';
export * from './domain/entities/youtube-video-info';
export * from './domain/interfaces/youtube.gateway';
export * from './infrastructure/youtube-hira.gateway';
export * from './interfaces/cli/run-youtube-view.handler';
export * from './config';

import { AntidetectBaseFlow, AntidetectProvider, FlowLogger, IScriptContext, BrowserUtils } from '@hira-core/sdk';
import { Config, config as flowConfig } from './config';
import { ViewYouTubeUseCase } from './application/view-youtube.usecase';
import { HiraYouTubeGateway } from './infrastructure/youtube-hira.gateway';
import { ConsoleLogger } from '../../shared/logger/console.logger';

export class YouTubeViewFlow extends AntidetectBaseFlow<Config> {
  constructor(provider: AntidetectProvider = AntidetectProvider.GPM) {
    super(provider, new FlowLogger('YouTubeViewFlow'), flowConfig);
  }

  async script(context: IScriptContext<Config>): Promise<undefined> {
    // BrowserUtils is automatically available on context.browser in the Hira SDK runtime.
    // No need to instantiate it here unless we need a custom instance.
    const logger = new ConsoleLogger(); // Instantiate a concrete logger
    const youtubeGateway = new HiraYouTubeGateway(context, logger);
    const viewYouTubeUseCase = new ViewYouTubeUseCase(youtubeGateway, logger, context);

    await viewYouTubeUseCase.execute({
        minViewDuration: context.globalInput.minViewDuration,
        maxViewDuration: context.globalInput.maxViewDuration,
    });
    return undefined;
  }
}

export default YouTubeViewFlow;
