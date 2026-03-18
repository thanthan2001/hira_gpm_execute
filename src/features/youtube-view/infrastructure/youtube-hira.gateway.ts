import { BrowserUtils, IScriptContext } from '@hira-core/sdk'
import { Logger } from "@shared/contracts/logger.interface";
import { Config } from "../config";
import { YouTubeGateway } from "../domain/interfaces/youtube.gateway";
import { YouTubeVideoInfo } from "../domain/entities/youtube-video-info";

export class HiraYouTubeGateway implements YouTubeGateway {
  private browser: BrowserUtils<Config>;
  private context: IScriptContext<Config>;
  private logger: Logger;

  constructor(context: IScriptContext<Config>, logger: Logger) {
    this.context = context;
    this.browser = new BrowserUtils(context);
    this.logger = logger;
  }

  async searchVideos(keyword: string): Promise<YouTubeVideoInfo[]> {
    this.logger.info(`Searching YouTube for: "${keyword}"`);
    const searchUrl = `${this.context.globalInput.youtubeUrl}/results?search_query=${encodeURIComponent(keyword)}`;
    await this.browser.goto(searchUrl);

    // Wait for search results to load
    await this.browser.waitForElement('#contents #video-title', 15000);

    const videoElements = await this.context.page.$$('#contents #video-title');
    const videos: YouTubeVideoInfo[] = [];

    for (const el of videoElements) {
      const { title, href } = await (el as any).evaluate((node: HTMLAnchorElement) => ({
        title: node.innerText.trim(),
        href: node.href
      }));
      if (title && href) {
        videos.push({ title, url: href });
      }
    }
    this.logger.info(`Found ${videos.length} videos for keyword "${keyword}"`);
    return videos;
  }

  async viewVideo(url: string, durationSeconds: number): Promise<void> {
    this.logger.info(`Navigating to video: ${url}`);
    await this.browser.goto(url, { waitUntil: 'networkidle2' });

    const isShorts = url.includes('/shorts/');

    // Wait for the video element to be available
    await this.browser.waitForElement('video', 10000);

    // Ensure the video is playing
    try {
      const isPaused = await this.context.page.evaluate(() => {
        const video = document.querySelector('video');
        return video ? video.paused : true;
      });

      if (isPaused) {
        this.logger.info(`${isShorts ? 'Shorts' : 'Video'} is paused, attempting to start playback...`);
        
        if (isShorts) {
          // Shorts often start muted or need a click on the video container
          await this.context.page.click('video');
        } else {
          // Standard video: Click play button or press 'k'
          const playButton = await this.context.page.$('.ytp-play-button');
          if (playButton) {
            await playButton.click();
          } else {
            await this.context.page.keyboard.press('k');
          }
        }
      }
    } catch (error) {
      this.logger.warn("Could not verify or start video playback, continuing anyway.");
    }

    // Play video and wait for specified duration
    this.logger.info(`Viewing ${isShorts ? 'Shorts' : 'video'} for ${durationSeconds} seconds...`);
    
    // Periodically check for "Skip Ad" button during the viewing duration
    const checkInterval = 2000; // Check every 2 seconds
    const totalMs = durationSeconds * 1000;
    let elapsedMs = 0;

    while (elapsedMs < totalMs) {
      try {
        // Try to find and click the skip ad button (standard and modern selectors)
        await this.context.page.evaluate(() => {
          const skipSelectors = [
            '.ytp-ad-skip-button', 
            '.ytp-ad-skip-button-modern', 
            '.ytp-skip-ad-button',
            '.ytp-ad-skip-button-container'
          ];
          
          for (const selector of skipSelectors) {
            const btn = document.querySelector(selector) as HTMLElement;
            if (btn && btn.offsetParent !== null) { // Check if visible
              btn.click();
              return true;
            }
          }
          return false;
        });
      } catch (e) {
        // Ignore errors during ad skipping check
      }

      await this.browser.sleep(checkInterval);
      elapsedMs += checkInterval;
    }

    this.logger.info(`Finished viewing ${isShorts ? 'Shorts' : 'video'}.`);
  }
}
