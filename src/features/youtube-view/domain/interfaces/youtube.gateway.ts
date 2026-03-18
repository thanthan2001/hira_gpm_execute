import { YouTubeVideoInfo } from "../entities/youtube-video-info";

export interface YouTubeGateway {
  searchVideos(keyword: string): Promise<YouTubeVideoInfo[]>;
  viewVideo(url: string, durationSeconds: number): Promise<void>;
}
