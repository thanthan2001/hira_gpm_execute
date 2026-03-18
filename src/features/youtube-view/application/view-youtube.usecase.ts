import { YouTubeGateway } from "../domain/interfaces/youtube.gateway";
import { Logger } from "@shared/contracts/logger.interface";
import { Config } from "../config";
import { sample } from '@shared/utils/random';
import { YOUTUBE_SEARCH_KEYWORDS } from '@shared/constants/youtube-keywords';
import { IScriptContext, BrowserUtils } from '@hira-core/sdk';

export interface ViewYouTubeUseCaseInput {
  minViewDuration: number;
  maxViewDuration: number;
}

export class ViewYouTubeUseCase {
  private browser: BrowserUtils<Config>;
  private context: IScriptContext<Config>;

  constructor(
    private readonly youtubeGateway: YouTubeGateway,
    private readonly logger: Logger,
    context: IScriptContext<Config>,
  ) {
    this.context = context;
    this.browser = new BrowserUtils(context);
  }

  async execute(input: ViewYouTubeUseCaseInput): Promise<void> {
    this.logger.info("Starting YouTube view automation.");

    const randomKeyword = sample(YOUTUBE_SEARCH_KEYWORDS);
    if (!randomKeyword) {
      this.logger.error("No YouTube search keywords available.");
      return;
    }

    const videos = await this.youtubeGateway.searchVideos(randomKeyword);
    if (videos.length === 0) {
      this.logger.warn(`No videos found for keyword: "${randomKeyword}"`);
      return;
    }

    const randomVideo = sample(videos);
    if (!randomVideo) {
        this.logger.error("No random video selected.");
        return;
    }

    const viewDuration = Math.floor(Math.random() * (input.maxViewDuration - input.minViewDuration + 1)) + input.minViewDuration;

    this.logger.info(`Selected video: "${randomVideo.title}" (${randomVideo.url})`);
    this.logger.info(`Viewing for: ${viewDuration} seconds.`);

    await this.youtubeGateway.viewVideo(randomVideo.url, viewDuration);

    this.logger.success("YouTube view automation completed.", {
      videoTitle: randomVideo.title,
      videoUrl: randomVideo.url,
      viewDuration: viewDuration,
    });

    await this.browser.writeOutput('status', 'COMPLETED');
    await this.browser.writeOutput('videoTitle', randomVideo.title);
    await this.browser.writeOutput('videoUrl', randomVideo.url);
  }
}
