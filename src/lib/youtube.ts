import axios from "axios";
import { VideoInfo } from "@/types";

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

export async function searchFoodVideos(
  query: string,
  maxResults: number = 20
): Promise<VideoInfo[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("YouTube API key is not configured");

  // Step 1: Search for videos
  const searchRes = await axios.get(`${YOUTUBE_API_BASE}/search`, {
    params: {
      part: "snippet",
      q: query,
      type: "video",
      maxResults,
      order: "viewCount",
      regionCode: "KR",
      relevanceLanguage: "ko",
      key: apiKey,
    },
  });

  const videoIds: string[] = searchRes.data.items.map(
    (item: { id: { videoId: string } }) => item.id.videoId
  );

  if (videoIds.length === 0) return [];

  // Step 2: Get video statistics to filter by view count
  const statsRes = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
    params: {
      part: "statistics,snippet",
      id: videoIds.join(","),
      key: apiKey,
    },
  });

  const videos: VideoInfo[] = statsRes.data.items
    .filter((item: { statistics: { viewCount: string } }) => {
      const views = parseInt(item.statistics.viewCount || "0");
      return views >= 1_000_000;
    })
    .map(
      (item: {
        id: string;
        snippet: {
          title: string;
          description: string;
          thumbnails: { high: { url: string }; medium: { url: string } };
          channelTitle: string;
          publishedAt: string;
        };
        statistics: { viewCount: string };
      }) => ({
        videoId: item.id,
        title: item.snippet.title,
        description: item.snippet.description.slice(0, 500),
        thumbnail:
          item.snippet.thumbnails.high?.url ||
          item.snippet.thumbnails.medium?.url,
        channelTitle: item.snippet.channelTitle,
        viewCount: parseInt(item.statistics.viewCount),
        publishedAt: item.snippet.publishedAt,
        url: `https://www.youtube.com/watch?v=${item.id}`,
      })
    );

  return videos;
}
